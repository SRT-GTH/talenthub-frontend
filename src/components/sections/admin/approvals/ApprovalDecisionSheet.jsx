import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { classNames } from '../../../../utils/classNames.js';
import { debug } from '../../../../utils/debug.js';
import AgencyDialog from '../../agency/onboarding/AgencyDialog.jsx';
import { Textarea } from '../../../ui/form';
import { useAdminData } from '../useAdminData.js';
import AdminLoadNotice from '../AdminLoadNotice.jsx';
import { adminError } from '../../../../services/admin.api.js';
import {
  approvalPolicy,
  cancelApprovalRequest,
  forgetApprovalCounts,
  getApprovalRequest,
  resolveApprovalRequest,
  retryApprovalRequest,
  selfApproveRequest,
} from '../../../../services/approvals.api.js';
import {
  MODE_TEXT,
  ROLE_WORDS,
  STATE,
  dateTimeOf,
  expiresIn,
  historyWord,
  runsIn,
  staffRole,
  whyNotText,
} from './approvalsModel.js';

const log = debug('ApprovalDecisionSheet');

/*
 * ApprovalDecisionSheet — one approval request (Round 2, ADR-18), opened from the Approvals list, the staff home queue or a link
 * (?approval=<id>). Shows the plain summary, who asked and why, the rule ("Needs a different Super Admin"), when it expires, a link
 * to the item and the history; never the raw payload. Approve / Reject appear only when the server says canApprove; otherwise one
 * line says why. "Confirm it's you" opens by itself before a decision when the last check is older than 15 minutes (api.js).
 * The asker can cancel; when nobody else can approve (lone admin) they may approve their own request with a reason, which then
 * waits before it runs. A Super Admin can run a request again when it couldn't be carried out.
 * Props: approvalId, onClose, onChanged(message) (called after any change, with a toast line).
 */

const NOTE_MIN_REJECT = 10;
const SELF_REASON_MIN = 20;

const CHIP = {
  amber: 'border-[#c8951a] bg-[#faf4e8] text-[#1c2a21]',
  green: 'border-[#c1d4c4] bg-[#ebf1ec] text-[#2d5d33]',
  grey: 'border-[#e1eae2] bg-[#f8f8f4] text-[#595959]',
};
const CHIP_BASE =
  'inline-flex items-center rounded-full border border-solid px-[9px] py-[3px] font-sans text-[12px] leading-[14px] font-semibold';
const BTN =
  'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] border-2 border-solid px-[18px] font-sans text-[14px] leading-[24px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55';
const GREEN = `${BTN} border-[#2a5730] bg-[#387440] text-white shadow-[0_4px_0_#2a5730] focus-visible:outline-[#387440]`;
const RED = `${BTN} border-[#73221a] bg-white text-[#902b20] focus-visible:outline-[#c0392b]`;
const PLAIN =
  'cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#387440] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';

const Fact = ({ label, children }) =>
  children ? (
    <div className="flex flex-col gap-[2px] sm:flex-row sm:gap-[12px]">
      <dt className="shrink-0 font-sans text-[13px] leading-[20px] font-semibold text-[#575755] sm:w-[120px]">
        {label}
      </dt>
      <dd className="m-0 min-w-0 font-sans text-[14px] leading-[20px] break-words text-[#1c2a21]">
        {children}
      </dd>
    </div>
  ) : null;

const who = (p) =>
  p
    ? `${p.isYou ? 'You' : p.name || 'A staff member'}${p.role ? ` · ${staffRole(p.role)}` : ''}`
    : null;

const whenOf = (r) => {
  if (r.status === 'pending') return expiresIn(r.expiresAt);
  if (r.status === 'pending_cooldown') return runsIn(r.cooldownExpiresAt);
  return r.decidedAt ? `Decided ${dateTimeOf(r.decidedAt)}` : null;
};

const ruleOf = (r) =>
  `${MODE_TEXT[r.mode] || MODE_TEXT.dual}: needs ${r.mode === 'dual' ? 'a different person, ' : ''}${
    ROLE_WORDS[r.approverRole] || 'a Senior Admin or above'
  }.`;

const ApprovalDecisionSheet = ({ approvalId, onClose, onChanged }) => {
  const req = useAdminData(() => getApprovalRequest(approvalId), [approvalId]);
  const r = req.data;
  const [note, setNote] = useState('');
  const [selfReason, setSelfReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const policy = useAdminData(
    () => (r?.canSelfApprove ? approvalPolicy() : Promise.resolve(null)),
    [r?.canSelfApprove]
  );
  const hours = policy.data?.selfApprovalCooldownHours ?? 4;

  useEffect(() => {
    log('open', { approvalId });
  }, [approvalId]);

  const run = async (kind, fn, done) => {
    if (busy) return;
    setBusy(kind);
    setError('');
    try {
      const res = await fn();
      log(kind, res?.status);
      forgetApprovalCounts();
      onChanged?.(typeof done === 'function' ? done(res) : done);
    } catch (e) {
      setError(adminError(e));
      req.reload();
    } finally {
      setBusy('');
    }
  };

  const approve = () =>
    run(
      'approve',
      () => resolveApprovalRequest(approvalId, 'approve', note.trim() || undefined),
      (res) =>
        res?.status === 'execution_failed'
          ? `Approved, but it couldn’t be carried out: ${res.error || 'see the request'}.`
          : 'Approved and done.'
    );
  const reject = () => {
    if (note.trim().length < NOTE_MIN_REJECT) {
      setError(`Say why you’re rejecting it (at least ${NOTE_MIN_REJECT} characters).`);
      return;
    }
    run(
      'reject',
      () => resolveApprovalRequest(approvalId, 'reject', note.trim()),
      'Rejected. The person who asked is told.'
    );
  };
  const selfApprove = () => {
    if (selfReason.trim().length < SELF_REASON_MIN) {
      setError(`Write a reason of at least ${SELF_REASON_MIN} characters.`);
      return;
    }
    run(
      'self',
      () => selfApproveRequest(approvalId, selfReason.trim()),
      `Approved by you. It runs in ${hours} hour${hours === 1 ? '' : 's'} unless someone cancels it; every Super Admin is emailed.`
    );
  };
  const cancel = () =>
    run(
      'cancel',
      () => cancelApprovalRequest(approvalId, cancelReason.trim() || undefined),
      'Request cancelled.'
    );
  const retry = () =>
    run(
      'retry',
      () => retryApprovalRequest(approvalId),
      (res) =>
        res?.status === 'executed'
          ? 'Done.'
          : `It still couldn’t be carried out: ${res?.error || 'see the request'}.`
    );

  const state = r ? STATE[r.state] || STATE.waiting : null;
  const why = r && !r.canApprove ? whyNotText(r) : null;
  return (
    <AgencyDialog
      label={r?.summary || 'Approval request'}
      onClose={onClose}
      scrimClassName="bg-[#1c2a21]/70"
      panelClassName="w-[min(640px,calc(100vw-32px))]"
    >
      <div className="flex max-h-[calc(100vh-48px)] flex-col gap-[20px] overflow-y-auto rounded-[24px] bg-white px-[clamp(18px,5vw,40px)] py-[clamp(24px,5vw,36px)] shadow-[0_4px_0_rgba(0,0,0,0.1),0_40px_100px_rgba(0,0,0,0.25)]">
        <div className="flex items-start justify-between gap-[12px]">
          <p className="m-0 font-sans text-[13px] leading-[16px] font-bold tracking-[0.4px] text-[#387440] uppercase">
            Approval request
          </p>
          <button type="button" onClick={onClose} className={PLAIN}>
            Close
          </button>
        </div>

        {req.loading || req.error || !r ? (
          <AdminLoadNotice
            loading={req.loading}
            error={req.error || (!req.loading && !r ? 'This request wasn’t found.' : null)}
            status={req.status === 404 ? 0 : req.status}
            onRetry={req.reload}
          />
        ) : (
          <>
            <div className="flex flex-col gap-[8px]">
              <h2 className="m-0 font-sans text-[clamp(20px,4vw,26px)] leading-[1.25] font-semibold text-[#1c2a21]">
                {r.summary}
              </h2>
              <div className="flex flex-wrap items-center gap-[6px]">
                <span className={classNames(CHIP_BASE, CHIP[state.tone])}>{state.label}</span>
                {r.minorInvolved ? (
                  <span className={classNames(CHIP_BASE, CHIP.grey)}>Under 18</span>
                ) : null}
              </div>
            </div>

            <dl className="m-0 flex flex-col gap-[10px]">
              <Fact label="Asked by">
                {who(r.askedBy)}
                {r.askedAt ? ` · ${dateTimeOf(r.askedAt)}` : ''}
              </Fact>
              <Fact label="Their reason">{r.reason ? `“${r.reason}”` : 'No reason given'}</Fact>
              <Fact label="Rule">{ruleOf(r)}</Fact>
              <Fact label="When">{whenOf(r)}</Fact>
              <Fact label="Decided by">{who(r.decidedBy)}</Fact>
              <Fact label="Note">{r.decisionNote ? `“${r.decisionNote}”` : null}</Fact>
              <Fact label="Problem">
                {r.status === 'execution_failed' && r.execution?.error ? r.execution.error : null}
              </Fact>
              <Fact label="The item">
                {r.link ? (
                  <Link to={r.link} className="font-semibold text-[#387440] underline">
                    {r.subject?.label || 'Open it'}
                  </Link>
                ) : (
                  r.subject?.label || null
                )}
              </Fact>
            </dl>

            {r.history?.length ? (
              <section aria-label="History" className="flex flex-col gap-[8px]">
                <h3 className="m-0 font-sans text-[14px] font-semibold text-[#1c2a21]">History</h3>
                <ol className="m-0 flex list-none flex-col gap-[6px] rounded-[14px] bg-[#f8f8f4] p-[12px]">
                  {r.history.map((h, i) => (
                    <li
                      key={`${h.action}-${i}`}
                      className="font-sans text-[13px] leading-[18px] text-[#1c2a21]"
                    >
                      <span className="font-semibold">{historyWord(h.action)}</span>
                      {h.by ? ` · ${h.by}` : ''}
                      {h.at ? (
                        <span className="text-[#737373]">{` · ${dateTimeOf(h.at)}`}</span>
                      ) : null}
                      {h.note ? <span className="block text-[#595959]">“{h.note}”</span> : null}
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {why ? (
              <p
                role="note"
                className="m-0 rounded-[14px] border border-solid border-[#e1eae2] bg-[#f6f9f6] px-[14px] py-[10px] font-sans text-[14px] leading-[20px] text-[#1c2a21]"
              >
                {why}
                {r.whyNot === 'TWO_STEP_SIGN_IN_NEEDED' ? (
                  <>
                    {' '}
                    <Link
                      to="/admin/settings/two-step"
                      className="font-semibold text-[#387440] underline"
                    >
                      Set up 2-step
                    </Link>
                  </>
                ) : null}
              </p>
            ) : null}

            {r.canApprove ? (
              <section aria-label="Your decision" className="flex flex-col gap-[12px]">
                <Textarea
                  label="Note (needed to reject, logged)"
                  value={note}
                  maxLength={1000}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Checked the ticket and called them back."
                />
                <div className="flex flex-wrap gap-[8px]">
                  <button
                    type="button"
                    className={GREEN}
                    disabled={Boolean(busy)}
                    onClick={approve}
                  >
                    {busy === 'approve' ? 'Approving…' : 'Approve'}
                  </button>
                  <button type="button" className={RED} disabled={Boolean(busy)} onClick={reject}>
                    {busy === 'reject' ? 'Rejecting…' : 'Reject'}
                  </button>
                </div>
              </section>
            ) : null}

            {r.canSelfApprove ? (
              <section
                aria-label="Nobody else can approve"
                className="flex flex-col gap-[10px] rounded-[16px] border border-solid border-[#eedeb8] bg-[#faf4e8] p-[14px]"
              >
                <p className="m-0 font-sans text-[14px] leading-[20px] text-[#1c2a21]">
                  {`Nobody else can approve this right now. You may approve it yourself with a reason: it then waits ${hours} hour${
                    hours === 1 ? '' : 's'
                  } before it runs, anyone can cancel it meanwhile, and every Super Admin is emailed.`}
                </p>
                <Textarea
                  label="Why it can’t wait (at least 20 characters, logged)"
                  value={selfReason}
                  maxLength={500}
                  onChange={(e) => setSelfReason(e.target.value)}
                />
                <button
                  type="button"
                  className={classNames(GREEN, 'self-start')}
                  disabled={Boolean(busy)}
                  onClick={selfApprove}
                >
                  {busy === 'self' ? 'Approving…' : `Approve my own request (${hours}-hour wait)`}
                </button>
              </section>
            ) : null}

            {r.canRetry ? (
              <button
                type="button"
                className={classNames(GREEN, 'self-start')}
                disabled={Boolean(busy)}
                onClick={retry}
              >
                {busy === 'retry' ? 'Running…' : 'Run it again'}
              </button>
            ) : null}

            {r.canCancel && cancelling ? (
              <section aria-label="Cancel this request" className="flex flex-col gap-[10px]">
                <Textarea
                  label="Why you’re cancelling (optional, logged)"
                  value={cancelReason}
                  maxLength={500}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-[12px]">
                  <button type="button" className={RED} disabled={Boolean(busy)} onClick={cancel}>
                    {busy === 'cancel' ? 'Cancelling…' : 'Cancel the request'}
                  </button>
                  <button type="button" className={PLAIN} onClick={() => setCancelling(false)}>
                    Keep it
                  </button>
                </div>
              </section>
            ) : null}
            {r.canCancel && !cancelling ? (
              <button
                type="button"
                className={classNames(PLAIN, 'self-start text-[#902b20]')}
                onClick={() => setCancelling(true)}
              >
                {r.askedBy?.isYou ? 'Cancel my request' : 'Cancel this request'}
              </button>
            ) : null}

            {error ? (
              <p role="alert" className="m-0 font-sans text-[14px] leading-[20px] text-[#902b20]">
                {error}
              </p>
            ) : null}
          </>
        )}
      </div>
    </AgencyDialog>
  );
};

export default ApprovalDecisionSheet;
