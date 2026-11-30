import { useState } from 'react';
import { classNames } from '../../../../utils/classNames.js';
import InstitutionDialogActions from './InstitutionDialogActions.jsx';
import InstitutionDialogHeader from './InstitutionDialogHeader.jsx';
import { formatRosterCount } from './rosterFormat.js';
import { Roster20DownloadIcon } from './rosterIcons.jsx';
import { downloadRunReport } from './uploadReport.js';

/*
 * InstitutionUploadDone — the processing summary after "Add N students" (US-1.1.3-01 "upload report"; no Figma frame, built on the review tiles):
 * six tiles (Invited · Linked · Skipped · Not added · Under 18 · Parent notices sent), the follow-ups in plain words (invites not sent, minors without a
 * guardian contact, notices that couldn't be delivered), "Download report" (every row with its outcome) and "Done".
 * While a big file is still processed in the background the header says so and the dialog asks for news every few seconds.
 * Round 2: WP-R2-10 (09 ID04-06/08) — "Invited" counts only invite emails that really went out (the backend waits for each email's
 * outcome); invites that weren't sent are listed by name with the reason and "Send them again" (the existing Students › Remind for
 * those students), and invites still being sent say so while the dialog keeps asking.
 * Props: summary (GET /institution/roster/imports/:id: { status, fileName, counts, processed, rows: [{row, name, rosterId, outcome, detail}] }),
 * onDone, onResend(rosterIds) -> { ok, sent, message }.
 */

const n = formatRosterCount;
const NOT_SENT = /invite not sent/i;
const SHOW_NAMES = 8;

const InstitutionUploadDone = ({ summary, onDone, onResend }) => {
  const c = summary.counts || {};
  const processing = summary.status === 'processing';
  const failed = summary.status === 'failed';
  const [resend, setResend] = useState({ busy: false, text: '', ok: true });
  const notSent = (summary.rows || []).filter((r) => NOT_SENT.test(r.outcome || ''));
  const resendIds = notSent.map((r) => r.rosterId).filter(Boolean);
  const reason = notSent.find((r) => r.detail)?.detail || '';
  const sendAgain = async () => {
    if (!onResend || !resendIds.length || resend.busy) return;
    setResend({ busy: true, text: '', ok: true });
    const out = await onResend(resendIds);
    setResend(
      out.ok
        ? {
            busy: false,
            ok: true,
            text: `Sending again to ${n(out.sent)} student${out.sent === 1 ? '' : 's'}. If an invite still can’t go out, the student shows “invite not sent” on Students.`,
          }
        : { busy: false, ok: false, text: `Couldn’t send them again: ${out.message}` }
    );
  };
  const tiles = [
    { id: 'created', label: 'Invited', value: c.created, tone: 'bg-[#ebf1ec] text-[#387440]' },
    {
      id: 'linked',
      label: 'Linked or asked to confirm',
      value: (c.linked || 0) + (c.requested || 0),
      tone: 'bg-[#ebf1ec] text-[#387440]',
    },
    {
      id: 'skipped',
      label: 'Skipped (duplicates, other schools)',
      value: c.skipped,
      tone: 'bg-[#faf4e8] text-[#967014]',
    },
    {
      id: 'failed',
      label: 'Not added (need a fix)',
      value: c.failed,
      tone: 'bg-[#f9ebea] text-[#c0392b]',
    },
    { id: 'minors', label: 'Under 18', value: c.minors, tone: 'bg-[#f8f8f4] text-[#1c2a21]' },
    {
      id: 'notices',
      label: 'Parent notices sent',
      value: c.parentNoticesSent,
      tone: 'bg-[#f8f8f4] text-[#1c2a21]',
    },
  ];
  const follow = [
    c.notInvited
      ? `${n(c.notInvited)} added without an invite (you chose not to send invites). Send them from Students › Remind.`
      : null,
    c.invitePending
      ? `${n(c.invitePending)} invite${c.invitePending === 1 ? ' is' : 's are'} still being sent. This summary updates when ${c.invitePending === 1 ? 'it’s' : 'they’re'} done.`
      : null,
    c.minorsFlagged
      ? `${n(c.minorsFlagged)} under-18s have no parent or guardian contact. They are active and flagged: add a contact, then send the guardian notice from Students.`
      : null,
    c.parentNoticesFailed
      ? `${n(c.parentNoticesFailed)} parent notices couldn’t be delivered yet (see the report). Send them again from Students › Guardian notices.`
      : null,
  ].filter(Boolean);
  return (
    <>
      <InstitutionDialogHeader
        chip="Upload a class list"
        title={
          processing
            ? 'Adding your students…'
            : failed
              ? 'The upload stopped'
              : [`${n(c.added)} students `, 'added']
        }
        text={
          processing
            ? `${summary.fileName || 'Your file'}: ${n(summary.processed)} of ${n(c.added)} done. You can close this; the rest carries on and shows on your roster.`
            : failed
              ? `Something went wrong after ${n(summary.processed)} of ${n(c.added)} students. The students already added stay on your roster; use Students › Remind for their invites.`
              : `${summary.fileName || 'Your file'} is done. Download the report for every row and what happened to it.`
        }
      />
      <ul className="m-0 grid list-none grid-cols-2 gap-[12px] p-0 md:grid-cols-3">
        {tiles.map((t) => (
          <li
            key={t.id}
            className={classNames(
              'flex flex-col gap-[4px] rounded-[14px] px-[16px] py-[14px]',
              t.tone
            )}
          >
            <span className="font-sans text-[26px] leading-[31px] font-semibold">{n(t.value)}</span>
            <span className="font-sans text-[12px] leading-[14px] font-medium text-[#575755]">
              {t.label}
            </span>
          </li>
        ))}
      </ul>
      {c.inviteFailed ? (
        <section
          aria-labelledby="upload-invites-not-sent"
          className="flex flex-col gap-[8px] rounded-[14px] border border-solid border-[#ebc2bd] bg-[#f9ebea] px-[16px] py-[12px] font-sans text-[13px] leading-[18px] text-[#1c2a21]"
        >
          <h3
            id="upload-invites-not-sent"
            className="m-0 font-sans text-[14px] leading-[18px] font-semibold text-[#902b20]"
          >
            {n(c.inviteFailed)} invite{c.inviteFailed === 1 ? ' wasn’t' : 's weren’t'} sent
          </h3>
          <p className="m-0">
            {c.inviteFailed === 1 ? 'This student was' : 'These students were'} added, but the
            invite email didn’t go out{reason ? ` (${reason})` : ''}.
          </p>
          {notSent.length ? (
            <ul className="m-0 flex list-disc flex-col gap-[2px] pl-[20px]">
              {notSent.slice(0, SHOW_NAMES).map((r) => (
                <li key={r.rosterId || r.row}>
                  {r.name} · row {r.row}
                </li>
              ))}
              {notSent.length > SHOW_NAMES ? (
                <li>and {n(notSent.length - SHOW_NAMES)} more (all of them are in the report)</li>
              ) : null}
            </ul>
          ) : null}
          {onResend && resendIds.length ? (
            <div className="flex flex-wrap items-center gap-[12px]">
              <button
                type="button"
                onClick={sendAgain}
                disabled={resend.busy}
                className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-solid border-[#387440] bg-white px-[14px] font-sans text-[13px] leading-[16px] font-semibold text-[#387440] disabled:cursor-default disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
              >
                {resend.busy ? 'Sending…' : 'Send them again'}
              </button>
              <p
                role="status"
                className={classNames(
                  'm-0 empty:hidden',
                  resend.ok ? 'text-[#1c2a21]' : 'text-danger'
                )}
              >
                {resend.text}
              </p>
            </div>
          ) : (
            <p className="m-0">Send them again later from Students › Remind.</p>
          )}
        </section>
      ) : null}
      {follow.length ? (
        <ul className="m-0 flex list-disc flex-col gap-[4px] pl-[20px] font-sans text-[13px] leading-[18px] text-[#1c2a21]">
          {follow.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      ) : null}
      <InstitutionDialogActions
        left={
          (summary.rows || []).length ? (
            <button
              type="button"
              onClick={() => downloadRunReport(summary)}
              className="inline-flex min-h-[24px] cursor-pointer items-center gap-[6px] border-0 bg-transparent p-0 font-sans text-[14px] leading-[17px] font-semibold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
            >
              <Roster20DownloadIcon className="size-[16px]" />
              Download report
            </button>
          ) : null
        }
        primaryLabel="Done"
        onPrimary={onDone}
        arrow={false}
      />
    </>
  );
};

export default InstitutionUploadDone;
