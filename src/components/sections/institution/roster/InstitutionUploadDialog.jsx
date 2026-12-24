import { useCallback, useEffect, useRef, useState } from 'react';
import { institutionImportStatus } from '../../../../services/institutionPortal.api.js';
import { debug } from '../../../../utils/debug.js';
import InstitutionDialogShell from './InstitutionDialogShell.jsx';
import InstitutionUploadChecking from './InstitutionUploadChecking.jsx';
import InstitutionUploadDone from './InstitutionUploadDone.jsx';
import InstitutionUploadErrors from './InstitutionUploadErrors.jsx';
import InstitutionUploadPick from './InstitutionUploadPick.jsx';
import InstitutionUploadReview from './InstitutionUploadReview.jsx';
import {
  FIELDS,
  FIX_LIMIT,
  MAX_FILE_BYTES,
  detectMapping,
  patchFor,
  readTable,
  rowsFromTable,
} from './csvImport.js';
import { formatRosterCount } from './rosterFormat.js';
import { rosterActions } from './rosterStore.js';
import { loadUploadRules } from './rosterTemplate.js';
import { downloadFailedRows } from './uploadReport.js';

const log = debug('InstitutionUploadDialog');

/*
 * InstitutionUploadDialog — the class-list upload of the roster (Figma 11.2.2c pick, 11.2.2g checking, 11.2.2h review, 11.2.2d errors, plus the
 * processing summary), one dialog whose body changes with the URL (`?modal=upload` + `state=checking|review|errors`, written with replace so Back
 * leaves the flow). Works for every education level the platform config lists (ADR-11), email OR phone (ADR-12), opt-out for minors (ADR-13).
 *   pick      choose the level (and the year group of rows that leave it empty), download its template, drop a CSV / .xlsx (at most
 *             5 MB), match the columns → "Check file"
 *   checking  POST /api/institution/students/import {commit: false}: every row checked on the server; the four check rows tick while it runs
 *   review    ≤ 5 rows to fix: tiles that add up to the file + every problem of each row → "Add N students"
 *   errors    more than 5 rows to fix: "Fix N rows first" → "Add N students" (skip the rest)
 *   summary   POST …/import {commit: true}: the server checks again, adds the ready rows and processes them (invites by email or SMS, link
 *             requests, parent opt-out notices); big files finish in the background (GET /institution/roster/imports/:id, polled). Invite
 *             emails go out in the background too: while some are still being sent (counts.invitePending) the summary keeps asking.
 * A review / errors / checking URL without a checked file goes back to the pick step.
 * Props: stage ('pick' | 'checking' | 'review' | 'errors'), onStage(stage), onClose.
 */

const InstitutionUploadDialog = ({ stage, onStage, onClose }) => {
  const [rules, setRules] = useState(null);
  const [level, setLevel] = useState('');
  const [grade, setGrade] = useState('');
  const [file, setFile] = useState(null);
  const [table, setTable] = useState([]);
  const [mapping, setMapping] = useState({});
  const [invite, setInvite] = useState(true);
  const [rows, setRows] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState(null);
  const job = useRef(0);
  const polls = useRef(0);

  useEffect(() => {
    let live = true;
    loadUploadRules().then((r) => {
      if (!live || !r) return;
      setRules(r);
      setLevel((l) => l || r.suggestedLevel || '');
    });
    return () => {
      live = false;
    };
  }, []);

  // the year group of rows that leave it empty: the picked level's first one (Level 100, JHS 1 …) until the school picks another
  useEffect(() => {
    const l = (rules?.levels ?? []).find((x) => x.key === level);
    setGrade(l?.grades?.[0]?.key || '');
  }, [level, rules]);

  // a flow step opened without a checked file starts again at the pick step
  useEffect(() => {
    if (done) return;
    if (stage !== 'pick' && stage !== 'checking' && !result) onStage(null);
    if (stage === 'checking' && progress === null) onStage(null);
  }, [stage, result, progress, onStage, done]);

  // a big upload is processed in the background, and invite emails go out after the rows are added: ask for the summary every few
  // seconds until it is done and no invite is still being sent (at most ~3 minutes for the invites)
  useEffect(() => {
    if (!done || !done.id) return undefined;
    const sending = done.status === 'done' && (done.counts?.invitePending || 0) > 0;
    if (done.status !== 'processing' && !(sending && polls.current < 60)) return undefined;
    const t = window.setTimeout(async () => {
      if (sending) polls.current += 1;
      try {
        setDone(await institutionImportStatus(done.id));
      } catch (err) {
        log('status failed', err?.response?.status);
        setDone((d) => ({ ...d }));
      }
    }, 3000);
    return () => window.clearTimeout(t);
  }, [done]);

  const headers = (table[0] ?? []).map((h) => String(h ?? '').trim()).filter(Boolean);
  const template = rules?.templates?.[level || 'default'] || rules?.templates?.default;
  const requiredKeys = [
    ...(mapping.name ? [] : ['firstName', 'lastName']),
    'dob',
    ...(level ? [] : ['level']),
    ...(level && grade ? [] : ['grade']),
    ...(mapping.email || mapping.phone ? [] : ['email', 'phone']),
  ];
  const missing = requiredKeys.filter((k) => !mapping[k]);

  const onFile = useCallback(
    async (f) => {
      if (f.size > MAX_FILE_BYTES) {
        setFile(null);
        setTable([]);
        setMapping({});
        setProblem(
          `${f.name} is ${(f.size / (1024 * 1024)).toFixed(1)} MB. Upload a file of 5 MB or less: split a big class list into two files.`
        );
        return;
      }
      setFile(f);
      setProblem('');
      try {
        const t = await readTable(f);
        setTable(t);
        const hs = (t[0] ?? []).map((h) => String(h ?? '').trim()).filter(Boolean);
        setMapping(detectMapping(hs, template?.columns ?? []));
      } catch (e) {
        log('read failed', e);
        setTable([]);
        setMapping({});
        setProblem(e?.message || 'We couldn’t read this file.');
      }
    },
    [template]
  );

  const runCheck = async (list) => {
    const mine = ++job.current;
    setProblem('');
    setRows(list);
    setProgress(0.05);
    onStage('checking');
    const tick = window.setInterval(
      () => setProgress((p) => (p === null ? p : Math.min(0.9, p + 0.08))),
      200
    );
    const out = await rosterActions.importRows(list, false, invite, {
      defaultLevel: level || undefined,
      defaultGrade: (level && grade) || undefined,
      fileName: file.name,
    });
    window.clearInterval(tick);
    if (mine !== job.current) return;
    if (!out.ok) {
      setProgress(null);
      setProblem(out.message);
      onStage(null);
      return;
    }
    const r = {
      ...out.result,
      fileName: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      fileRows: out.result.rows,
      fixes: (out.result.fixes || []).map((f) => ({ ...f, action: 'Fix in file' })),
      skipped: out.result.skipped || [],
      warnings: out.result.warnings || [],
    };
    log('checked', { rows: r.fileRows, ready: r.ready, failing: r.failing });
    setResult(r);
    setProgress(1);
    window.setTimeout(() => onStage(r.failing > FIX_LIMIT ? 'errors' : 'review'), 400);
  };

  const check = async () => {
    if (!file) {
      setProblem('Choose a CSV or Excel file first.');
      return;
    }
    if (missing.length) {
      const names = missing
        .map((k) => FIELDS.find((f) => f.key === k)?.label || k)
        .join(', ')
        .replace('Email, Phone', 'Email or Phone');
      setProblem(
        `We couldn’t find these columns in your file: ${names}. Match them above, or start from the template.`
      );
      return;
    }
    const list = rowsFromTable(table, mapping);
    if (!list.length) {
      setProblem('This file has no student rows under its header.');
      return;
    }
    const max = rules?.maxRows ?? 10000;
    if (list.length > max) {
      setProblem(
        `This file has ${formatRosterCount(list.length)} rows. Upload at most ${formatRosterCount(max)} students per file.`
      );
      return;
    }
    await runCheck(list);
  };

  const withEdits = (edits = {}) =>
    rows.map((r) =>
      Object.entries(edits[r._row] || {}).reduce(
        (row, [key, value]) => ({ ...row, ...patchFor(key, value, mapping) }),
        r
      )
    );

  // "Fix these rows here": the edited cells replace the file's values, then the whole list is checked again (nothing is added yet).
  const recheck = async (edits) => {
    if (!rows || busy) return;
    const list = withEdits(edits);
    log('recheck with edits', Object.keys(edits).length);
    setResult(null);
    await runCheck(list);
  };

  // the failed rows as a class list again (values typed in the dialog included): correct the file, then upload it
  const saveFailed = (edits) => {
    const picked = (rules?.levels ?? []).find((l) => l.key === level) || null;
    log('download failed rows', result.fixes.length);
    downloadFailedRows({
      fileName: file.name,
      table,
      mapping,
      rows: withEdits(edits),
      fixes: result.fixes,
      columns: template?.columns ?? [],
      level: picked,
      gradeLabel: picked?.grades?.find((g) => g.key === grade)?.label || '',
    });
  };

  const back = () => {
    job.current += 1;
    setProgress(null);
    setResult(null);
    onStage(null);
  };

  const add = async () => {
    if (!rows || busy) return;
    setBusy(true);
    polls.current = 0;
    const out = await rosterActions.importRows(rows, true, invite, {
      defaultLevel: level || undefined,
      defaultGrade: (level && grade) || undefined,
      fileName: file?.name,
    });
    setBusy(false);
    if (!out.ok) {
      setProblem(out.message);
      return;
    }
    const r = out.result;
    log('imported', r.imported, r.status);
    setDone(
      r.result || { id: r.importId, status: r.status, counts: { added: r.imported }, rows: [] }
    );
  };

  const finish = () => {
    const c = done?.counts || {};
    const n = (x) => formatRosterCount(x || 0);
    rosterActions.toast(
      `${n(c.added)} student${c.added === 1 ? ' was' : 's were'} added to your roster.${c.created ? ` ${n(c.created)} got an invite.` : ''}${c.inviteFailed ? ` ${n(c.inviteFailed)} invite${c.inviteFailed === 1 ? ' wasn’t' : 's weren’t'} sent: use Remind to send ${c.inviteFailed === 1 ? 'it' : 'them'} again.` : ''}${c.requested ? ` ${n(c.requested)} already on GTH were asked to confirm your school.` : ''}${c.parentNoticesSent ? ` ${n(c.parentNoticesSent)} parents got the opt-out notice.` : ''}`
    );
    if (done?.status !== 'processing') rosterActions.load();
    onClose();
  };

  // Round 2: WP-R2-10 — the existing Remind, for the invites of this upload that weren't sent
  const resend = async (ids) => {
    const out = await rosterActions.remind(ids);
    if (!out.ok) return { ok: false, message: out.message };
    return { ok: true, sent: out.result?.sent ?? 0 };
  };

  const shown = result || {
    fileName: file?.name || '',
    fileRows: rows?.length || 0,
    ready: 0,
    duplicates: 0,
    elsewhere: 0,
    failing: 0,
    fixes: [],
    skipped: [],
    warnings: [],
  };
  const label = done
    ? 'Upload summary'
    : stage === 'checking'
      ? `Checking ${shown.fileName}`
      : stage === 'review'
        ? `Ready to add ${shown.ready} students`
        : stage === 'errors'
          ? `Fix ${shown.failing} rows first`
          : 'Upload a class list';

  return (
    <InstitutionDialogShell label={label} onClose={done ? finish : onClose}>
      {done ? (
        <InstitutionUploadDone summary={done} onDone={finish} onResend={resend} />
      ) : stage === 'checking' ? (
        <InstitutionUploadChecking
          name={shown.fileName}
          rows={rows?.length || 0}
          size={file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : ''}
          progress={progress ?? 0}
          result={result || {}}
          onCancel={back}
          onBackground={back}
        />
      ) : stage === 'review' && result ? (
        <InstitutionUploadReview
          result={shown}
          onBack={back}
          onAdd={add}
          onFix={back}
          onFailedRows={saveFailed}
          columns={template?.columns}
          busy={busy}
          error={problem}
        />
      ) : stage === 'errors' && result ? (
        <InstitutionUploadErrors
          result={shown}
          rows={rows}
          onRecheck={recheck}
          onFailedRows={saveFailed}
          columns={template?.columns}
          onReupload={back}
          onCancel={onClose}
          onAdd={add}
          busy={busy}
          error={problem}
        />
      ) : (
        <InstitutionUploadPick
          rules={rules}
          level={level}
          onLevel={setLevel}
          grade={grade}
          onGrade={setGrade}
          file={file}
          onFile={onFile}
          headers={headers}
          mapping={mapping}
          onMapping={setMapping}
          required={requiredKeys}
          invite={invite}
          onInvite={setInvite}
          onCheck={check}
          error={problem}
        />
      )}
    </InstitutionDialogShell>
  );
};

export default InstitutionUploadDialog;
