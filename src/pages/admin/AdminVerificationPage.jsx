import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AdminFrame from '../../components/sections/admin/AdminFrame.jsx';
import AdminLoadNotice from '../../components/sections/admin/AdminLoadNotice.jsx';
import { useAdminState } from '../../components/sections/admin/adminState.js';
import AdminQueueView from '../../components/sections/admin/queue/AdminQueueView.jsx';
import AdminConfirmDialog from '../../components/sections/admin/ui/AdminConfirmDialog.jsx';
import { useAdminData, useAdminToast } from '../../components/sections/admin/useAdminData.js';
import VerificationReviewView from '../../components/sections/admin/verification/VerificationReviewView.jsx';
import ApprovalDecisionSheet from '../../components/sections/admin/approvals/ApprovalDecisionSheet.jsx';
import { ROLE_WORDS } from '../../components/sections/admin/approvals/approvalsModel.js';
import {
  ASK_TOPICS,
  KYB_APPROVE_REASON_MAX,
  KYB_REJECT_REASON_MIN,
  REJECT_REASONS,
  VERIF_CHIPS,
  VERIF_TABS,
  pendingOf,
  reviewOf,
  rowOf,
} from '../../components/sections/admin/verification/verificationModel.js';
import { approvalPolicy, forgetApprovalCounts } from '../../services/approvals.api.js';
import { Select, Textarea, TextInput } from '../../components/ui/form';
import {
  adminError,
  verifAsk,
  verifDecide,
  verifGet,
  verifQueue,
} from '../../services/admin.api.js';
import { adminAccreditationQueue } from '../../services/institutionPortal.api.js';
import { debug } from '../../utils/debug.js';

const log = debug('AdminVerificationPage');

/*
 * AdminVerificationPage — /admin/verification/* (Figma 7.6) on real data from /api/admin/verification (Senior and Super Admin):
 *   /admin/verification                 queue · ?tab=all|kyb|affiliation · ?chip=waiting|decided (oldest first)
 *   /admin/verification/:id?kind=…      review · ?modal=approve | info (KYB only) | reject
 * Two kinds exist today, both on the recruiter's record: KYB documents, and a request to post under an organisation's name.
 * Approve / reject go through the recruiter-affiliation actions (the recruiter is notified, the audit log records it);
 * "Ask for more info" sends the KYB back to the recruiter with your message. Institution accreditation is reviewed in Settings › Organisations: the subtitle links there with its waiting count. Agency MoUs,
 * data requests and appeals have no submissions yet, so they don't appear.
 * Round 2 (staff console, ADR-18, US-7.6-02): approving a KYB follows the approval rule (GET /admin/approvals/policy, kyb.approve):
 * two people by default, so Approve sends it for a second approval (202) and the page shows "Waiting for a second approver"; another
 * eligible Senior Admin gives the second approval in the approval sheet (?modal=approval). Reject needs 20+ characters written.
 * "Confirm it's you" opens by itself before a decision (api.js).
 */

const Queue = ({ data }) => {
  const tab = data.tab ?? 'all';
  const chip = data.params.get('chip') ?? 'waiting';
  const q = useAdminData(() => verifQueue({ kind: tab, state: chip }), [tab, chip]);
  // Institution accreditation has its own review (Settings › Organisations); say how many are waiting so staff find it.
  const inst = useAdminData(() => adminAccreditationQueue(), []);
  const instWaiting = (inst.data?.items ?? []).filter((a) => a.status === 'under-review').length;
  if (q.loading || q.error) {
    return (
      <div className="flex flex-col gap-[16px] pt-[4px]">
        <h1 className="m-0 font-sans text-[34px] leading-[41px] font-semibold text-[#1c2a21]">
          Verification
        </h1>
        <AdminLoadNotice loading={q.loading} error={q.error} status={q.status} onRetry={q.reload} />
      </div>
    );
  }
  const d = q.data;
  const rows = d.rows.map(rowOf);
  const pendingChip = chip === 'pending_second';
  const config = {
    title: 'Verification',
    sticker: `${d.counts.all} waiting`,
    subtitle: (
      <>
        Recruiter KYB documents and requests to post under an organisation’s name. Target: decide
        within 2 working days.{' '}
        <Link
          to="/admin/settings/organisations"
          className="font-semibold text-[#1f4a2b] underline underline-offset-2"
        >
          {instWaiting
            ? `${instWaiting} institution accreditation ${instWaiting === 1 ? 'review is' : 'reviews are'} waiting in Settings › Organisations.`
            : 'Institution accreditation is reviewed in Settings › Organisations.'}
        </Link>
      </>
    ),
    tabs: VERIF_TABS.map((t) => ({ ...t, count: String(d.counts[t.id] ?? 0) })),
    tabTone: 'ink',
    defaultTab: tab,
    chips: VERIF_CHIPS,
    defaultChip: chip,
    defaultView: 'list',
    sort: 'Oldest first',
    action: 'Refresh',
    banner: pendingChip
      ? 'KYBs with a first approval. A different Senior Admin or above gives the second approval.'
      : chip === 'waiting'
        ? d.overdue
          ? `${d.overdue} ${d.overdue === 1 ? 'is' : 'are'} past the 2-working-day target. Oldest first.`
          : 'Nothing is past the 2-working-day target. Oldest first.'
        : 'Decided in the last 90 days.',
    rows,
    empty: rows.length
      ? null
      : {
          title: pendingChip
            ? 'Nothing waiting for a second approval'
            : chip === 'waiting'
              ? 'Nothing waiting'
              : 'Nothing decided yet',
          text: pendingChip
            ? 'When a Senior Admin approves a KYB, it waits here for a second person.'
            : chip === 'waiting'
              ? 'New KYB submissions and affiliation requests show up here.'
              : 'Approved and rejected items from the last 90 days show up here.',
          steps: [
            {
              id: 's1',
              icon: 'user',
              title: 'Recruiter accounts',
              meta: 'Search accounts',
              to: '/admin/accounts',
            },
            {
              id: 's2',
              icon: 'spark',
              title: 'Decided items',
              meta: 'Last 90 days',
              to: '/admin/verification?chip=decided',
            },
            {
              id: 's3',
              icon: 'plus',
              title: 'Audit log',
              meta: 'KYB decisions',
              to: '/admin/audit-log?q=KYB',
            },
          ],
          primary: 'Back to home',
          onPrimary: '/admin',
          secondary: 'Audit log',
          secondaryTo: '/admin/audit-log',
        },
  };
  return <AdminQueueView config={config} data={data} onAction={q.reload} />;
};

const DecisionDialog = ({
  title,
  body,
  primary,
  tone,
  selectLabel,
  options,
  messageLabel,
  placeholder,
  maxLength,
  counterSuffix,
  helperText,
  busy,
  error,
  onSubmit,
  onClose,
}) => {
  const [choice, setChoice] = useState(options?.[0] ?? '');
  const [text, setText] = useState('');
  return (
    <AdminConfirmDialog
      title={title}
      body={body}
      primary={{ label: busy ? 'Saving…' : primary, tone, arrow: tone !== 'red' }}
      secondary="Cancel"
      onPrimary={() => !busy && onSubmit(choice, text.trim())}
      onClose={onClose}
    >
      <div className="flex flex-col gap-[16px]">
        {options ? (
          <Select
            label={selectLabel}
            required
            options={options}
            value={choice}
            onChange={setChoice}
          />
        ) : null}
        {messageLabel ? (
          <Textarea
            label={messageLabel}
            value={text}
            placeholder={placeholder}
            maxLength={maxLength}
            showCounter={Boolean(maxLength)}
            counterSuffix={counterSuffix}
            helperText={helperText}
            onChange={(e) => setText(e.target.value)}
          />
        ) : null}
        {error ? (
          <p role="alert" className="m-0 font-sans text-[14px] text-[#b42318]">
            {error}
          </p>
        ) : null}
      </div>
    </AdminConfirmDialog>
  );
};

/*
 * Round 2 (staff console): the Approve dialog's words follow the KYB approval rule (GET /admin/approvals/policy):
 * dual (default) · single_with_reason · single. Never says approval unlocks posting: posting is never blocked (ADR-05).
 */
const kybApproveCopy = (rule, who) => {
  const mode = rule?.mode || 'dual';
  if (mode === 'single') {
    return {
      body: `${who}’s organisation gets the Verified badge. They’re told in the app.`,
      label: 'Reason (optional, logged)',
      min: 0,
    };
  }
  if (mode === 'single_with_reason') {
    return {
      body: `${who}’s organisation gets the Verified badge at once. Your reason is logged and the approval is listed under “Decided alone”.`,
      label: 'Reason (at least 20 characters, logged)',
      min: 20,
    };
  }
  return {
    body: `A second approver (${ROLE_WORDS[rule?.approverRole] || ROLE_WORDS.senior_admin}, not you) must confirm before ${who} shows as verified. Until then ${who} sees “In review”.`,
    label: 'Reason (optional, shown to the second approver)',
    min: 0,
  };
};

const Review = ({ data, id, kind }) => {
  const navigate = useNavigate();
  const q = useAdminData(() => verifGet(id, kind), [id, kind]);
  const pol = useAdminData(
    () => (kind === 'affiliation' ? Promise.resolve(null) : approvalPolicy().catch(() => null)),
    [kind]
  );
  const [toastEl, toast] = useAdminToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const modal = data.modal;
  const close = () => {
    setError('');
    data.update({ modal: null });
  };
  const d = q.data;

  // done: a toast title, or (result) => [title, body].
  const run = async (fn, done) => {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      const [title, body] = typeof done === 'function' ? done(res) : [done];
      toast(title, body);
      data.update({ modal: null });
      forgetApprovalCounts();
      // The audit entry is written just after the decision: give it a moment so History shows it.
      await new Promise((r) => setTimeout(r, 1200));
      q.reload();
    } catch (e) {
      setError(e?.response ? adminError(e) : e.message);
    } finally {
      setBusy(false);
    }
  };

  if (q.loading || q.error || !d) {
    return (
      <div className="flex flex-col gap-[16px] pt-[4px]">
        <button
          type="button"
          onClick={() => navigate('/admin/verification')}
          className="w-fit cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#387440] underline"
        >
          ← Verification queue
        </button>
        <AdminLoadNotice loading={q.loading} error={q.error} status={q.status} onRetry={q.reload} />
      </div>
    );
  }

  const isKyb = d.kind === 'kyb';
  const who = d.recruiter.name || 'the recruiter';
  const pending = pendingOf(d);
  // While a KYB approval waits, every button opens the approval sheet (give the second approval, reject it, cancel it).
  const decide = (id2) =>
    data.update({ modal: pending ? 'approval' : id2 === 'primary' ? 'approve' : id2 });
  const rule = pol.data?.actions?.['kyb.approve'];
  const approveCopy = isKyb ? kybApproveCopy(rule, who) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => navigate('/admin/verification')}
        className="mb-[8px] w-fit cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#387440] underline"
      >
        ← Verification queue
      </button>
      <VerificationReviewView review={reviewOf(d)} onDecide={decide} />
      {toastEl}
      {modal === 'approval' && pending ? (
        <ApprovalDecisionSheet
          approvalId={pending.approvalId}
          onClose={close}
          onChanged={(message) => {
            toast(message);
            close();
            q.reload();
          }}
        />
      ) : null}
      {modal === 'approve' && !d.decision && !pending ? (
        <DecisionDialog
          title={
            isKyb ? `Approve ${d.company.name || 'this business'}?` : `Approve ${who}’s request?`
          }
          body={
            isKyb
              ? approveCopy.body
              : `${who} can post jobs under ${d.affiliation.orgName || 'the organisation'}’s name. They’re told in the app.`
          }
          primary="Approve"
          tone="green"
          messageLabel={isKyb ? approveCopy.label : 'Note (optional)'}
          placeholder={
            isKyb
              ? 'e.g. Registration number matches the Registrar General'
              : 'Shown to the recruiter'
          }
          maxLength={isKyb ? KYB_APPROVE_REASON_MAX : undefined}
          busy={busy}
          error={error}
          onSubmit={(_, note) => {
            if (isKyb && note.length > KYB_APPROVE_REASON_MAX) {
              return setError(`Keep the reason to ${KYB_APPROVE_REASON_MAX} characters or fewer.`);
            }
            if (isKyb && approveCopy.min && note.length < approveCopy.min) {
              return setError(`Write a reason of at least ${approveCopy.min} characters.`);
            }
            return run(
              () => verifDecide(d.id, { kind: d.kind, decision: 'approve', reason: note }),
              (res) =>
                res?.state === 'pending_second'
                  ? [
                      'Sent for a second approval',
                      `A different ${ROLE_WORDS[res.pendingApproval?.approverRole] ? ROLE_WORDS[res.pendingApproval.approverRole].replace(/^an? /, '') : 'Senior Admin or above'} must approve it. ${who} still sees “In review”.`,
                    ]
                  : ['Approved', `${who} is told in the app.`]
            );
          }}
          onClose={close}
        />
      ) : null}
      {modal === 'info' && isKyb && !d.decision && !pending ? (
        <DecisionDialog
          title="Ask for more information?"
          body={`The KYB goes back to ${who} to upload again; the documents already sent stay. They see exactly what you write.`}
          primary="Send request"
          tone="green"
          selectLabel="What’s needed"
          options={ASK_TOPICS}
          messageLabel="Message to the recruiter"
          placeholder="e.g. Please upload a clearer copy of your TIN certificate (PDF)."
          busy={busy}
          error={error}
          onSubmit={(topic, message) =>
            message.length < 10
              ? setError('Write a message of at least 10 characters.')
              : run(() => verifAsk(d.id, { topic, message }), 'Request sent')
          }
          onClose={close}
        />
      ) : null}
      {modal === 'reject' && !d.decision && !pending ? (
        <DecisionDialog
          title={isKyb ? 'Reject this KYB?' : 'Reject this request?'}
          body={`${who} sees your reason. The decision is logged under your name.`}
          primary="Reject"
          tone="red"
          selectLabel="Reason"
          options={REJECT_REASONS[d.kind]}
          messageLabel={
            isKyb ? 'Reason for the recruiter (at least 20 characters)' : 'Note to the recruiter'
          }
          placeholder="Say what they can do next"
          maxLength={isKyb ? 1000 : undefined}
          counterSuffix={isKyb ? ` · minimum ${KYB_REJECT_REASON_MIN}` : undefined}
          busy={busy}
          error={error}
          onSubmit={(reason, note) => {
            if (isKyb) {
              // US-7.6-02: what staff write must be 20+ characters; the picked reason goes in front of it.
              if (note.length < KYB_REJECT_REASON_MIN) {
                return setError(
                  `Rejection reason required, min ${KYB_REJECT_REASON_MIN} characters.`
                );
              }
              return run(
                () =>
                  verifDecide(d.id, {
                    kind: d.kind,
                    decision: 'reject',
                    reason: note,
                    reasonCode: reason,
                  }),
                'Rejected'
              );
            }
            const full = [reason === 'Other' ? null : reason, note].filter(Boolean).join(': ');
            if (full.length < 10) return setError('Give a reason of at least 10 characters.');
            return run(
              () => verifDecide(d.id, { kind: d.kind, decision: 'reject', reason: full }),
              'Rejected'
            );
          }}
          onClose={close}
        />
      ) : null}
    </>
  );
};

const AdminVerificationPage = () => {
  const data = useAdminState();
  const { pathname, search } = useLocation();
  const id = pathname.replace(/^\/admin\/verification\/?/, '').split('/')[0];
  const kind = new URLSearchParams(search).get('kind') || undefined;

  useEffect(() => {
    log('mount', { id, kind, modal: data.modal });
  }, [id, kind, data.modal]);

  return (
    <AdminFrame data={data} title="Verification">
      {id ? <Review data={data} id={id} kind={kind} /> : <Queue data={data} />}
    </AdminFrame>
  );
};

export default AdminVerificationPage;
