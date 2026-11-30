import { useEffect, useMemo, useState } from 'react';
import { debug } from '../../../../utils/debug.js';
import { TextInput } from '../../../ui/form';
import { GroupCard, TextAction } from '../../talentSettings/SettingsBUi.jsx';
import AdminConfirmDialog from '../ui/AdminConfirmDialog.jsx';
import { useAdminData, useAdminToast } from '../useAdminData.js';
import AdminLoadNotice from '../AdminLoadNotice.jsx';
import {
  adminError,
  configHistory,
  listConfig,
  shortDate,
  updateConfig,
} from '../../../../services/admin.api.js';
import { approvalPolicy } from '../../../../services/approvals.api.js';
import { MODE_TEXT } from '../approvals/approvalsModel.js';

const log = debug('ApprovalsSettingsTab');

/*
 * ApprovalsSettingsTab — Settings › Approvals and staff access (Round 2, ADR-18 §5.1-5.2). Two switches:
 *   approvals.policy               per action: Two people / One person with a written reason / One person, the approver role and
 *                                  how long a request may wait. Rows never go below their floor (support sessions are always two
 *                                  people); fixed rows (2-step resets, security setting changes, the older request types) are shown
 *                                  with a lock and the reason.
 *   approvals.lone_admin_fallback  "If nobody else can approve": approve your own request after a wait, or wait for an approver.
 *   staff.unverified_session_access  (Round 2: staff console) "Staff who haven't set up 2-step": what a staff session without a
 *                                  2-step sign-in may use (default: everything but the sensitive areas, SS-08).
 * Everyone on staff sees the rules (GET /api/admin/approvals/policy); only Super Admins change them (PATCH /api/admin/config/:key,
 * reason required, history kept, CONFIG_VALUE_UPDATED). Loosening either one needs a second Super Admin: the save then answers
 * "pending_approval" and the change appears in Approvals; tightening applies at once.
 */

const MODES = ['dual', 'single_with_reason', 'single']; // strict -> loose
const ROLES = [
  { id: 'senior_admin', label: 'Senior Admin or above' },
  { id: 'super_admin', label: 'Super Admin' },
];
const LONE = [
  {
    id: 'cooldown_self_approval',
    label: 'The person who asked may approve it, then it waits before it runs',
  },
  { id: 'wait_for_approver', label: 'The request waits for someone else and may expire' },
];
// Round 2: staff console (ADR-18 section 5.3, SS-08): staff.unverified_session_access.
const UNVERIFIED = [
  {
    id: 'no_sensitive_areas',
    label:
      'Everything except the sensitive areas: approvals, verification decisions, staff and roles, settings, the audit log, exports and bulk messages, and a minor’s full record (recommended)',
  },
  { id: 'set_up_only', label: 'Nothing but setting up 2-step' },
  {
    id: 'full_until_grace_ends',
    label: 'Everything until their set-up grace period ends (the behaviour before Round 2)',
  },
];
const LOCK_REASON = {
  'mfa.staff_reset':
    'Always a second Super Admin, never self-approved (someone who lost their phone is exactly who an attacker would pretend to be).',
  'config.security_change': 'Loosening a security setting always needs a second Super Admin.',
};
const SELECT =
  'h-[36px] w-full min-w-[150px] cursor-pointer rounded-[8px] border border-solid border-[#d9d9d9] bg-white px-[6px] font-sans text-[13px] text-[#1c2a21] disabled:cursor-not-allowed disabled:bg-[#f8f8f4] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#387440]';

const allowedModes = (a) =>
  MODES.filter(
    (m) => (a.modes || MODES).includes(m) && MODES.indexOf(m) <= MODES.indexOf(a.floor || 'single')
  );
const rowsOf = (policy) =>
  Object.fromEntries(
    Object.entries(policy?.actions || {})
      .filter(([, a]) => !a.locked)
      .map(([type, a]) => [
        type,
        { mode: a.mode, approverRole: a.approverRole, expiryHours: a.expiryHours },
      ])
  );
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const ApprovalsSettingsTab = ({ session }) => {
  const isSuper = session?.role === 'super';
  const pol = useAdminData(() => approvalPolicy(), []);
  const cfg = useAdminData(() => (isSuper ? listConfig() : Promise.resolve(null)), [isSuper]);
  const [toastEl, toast] = useAdminToast();
  const [draft, setDraft] = useState(null);
  const [lone, setLone] = useState(null);
  const [unverified, setUnverified] = useState(null);
  const [dialog, setDialog] = useState(null); // 'save' | 'history'
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const hist = useAdminData(
    () => (dialog === 'history' ? configHistory('approvals.policy') : Promise.resolve(null)),
    [dialog]
  );
  const policyRow = (cfg.data?.configs ?? []).find((c) => c.key === 'approvals.policy');
  const loneRow = (cfg.data?.configs ?? []).find((c) => c.key === 'approvals.lone_admin_fallback');
  const saved = useMemo(() => rowsOf(pol.data), [pol.data]);

  useEffect(() => {
    if (pol.data && !draft) {
      setDraft(rowsOf(pol.data));
      setLone(pol.data.loneAdminFallback);
      setUnverified(pol.data.unverifiedSessionAccess);
    }
  }, [pol.data, draft]);

  if (pol.loading || pol.error || !draft) {
    return (
      <AdminLoadNotice
        loading={pol.loading || (!pol.error && !draft)}
        error={pol.error}
        status={pol.status}
        onRetry={pol.reload}
      />
    );
  }

  const actions = pol.data.actions || {};
  const policyDirty = !same(saved, draft);
  const loneDirty =
    lone !== pol.data.loneAdminFallback || unverified !== pol.data.unverifiedSessionAccess;
  const problems = Object.entries(draft)
    .filter(
      ([, r]) =>
        !(Number.isInteger(Number(r.expiryHours)) && r.expiryHours >= 1 && r.expiryHours <= 168)
    )
    .map(
      ([type]) => `${actions[type]?.label || type}: hours must be a whole number from 1 to 168.`
    );
  const set = (type, patch) => setDraft((d) => ({ ...d, [type]: { ...d[type], ...patch } }));

  const save = async () => {
    if (busy) return;
    if (reason.trim().length < 10) {
      setError('Give a reason of at least 10 characters (it’s logged).');
      return;
    }
    setBusy(true);
    setError('');
    const pending = [];
    try {
      if (policyDirty) {
        const value = {
          version: pol.data.version || 1,
          actions: Object.fromEntries(
            Object.entries(draft).map(([t, r]) => [t, { ...r, expiryHours: Number(r.expiryHours) }])
          ),
        };
        const res = await updateConfig('approvals.policy', value, reason.trim());
        if (res?.status === 'pending_approval') pending.push('the approval rules');
      }
      if (lone !== pol.data.loneAdminFallback) {
        const res = await updateConfig('approvals.lone_admin_fallback', lone, reason.trim());
        if (res?.status === 'pending_approval') pending.push('“If nobody else can approve”');
      }
      if (unverified !== pol.data.unverifiedSessionAccess) {
        const res = await updateConfig(
          'staff.unverified_session_access',
          unverified,
          reason.trim()
        );
        if (res?.status === 'pending_approval') pending.push('“Staff who haven’t set up 2-step”');
      }
      log('saved', { policyDirty, loneDirty, pending: pending.length });
      if (pending.length) {
        toast(
          'Sent for a second Super Admin',
          `This loosens ${pending.join(' and ')}, so it applies once another Super Admin approves it in Approvals.`,
          'info'
        );
      } else {
        toast(
          'Approval rules saved',
          'New requests follow them straight away. Requests already waiting keep their rule.'
        );
      }
      setDialog(null);
      setReason('');
      setDraft(null);
      pol.reload();
      cfg.reload();
    } catch (e) {
      setError(adminError(e));
    } finally {
      setBusy(false);
    }
  };

  const changed = policyRow?.lastModifiedAt || loneRow?.lastModifiedAt;
  return (
    <>
      <GroupCard
        className="min-w-0"
        title="How each action is approved"
        description={`${
          isSuper
            ? 'Loosening a rule needs a second Super Admin; tightening applies at once.'
            : 'Only Super Admins change these rules.'
        } A request keeps the rule it was asked under.${
          changed ? ` Last changed ${shortDate(changed)}.` : ''
        }`}
      >
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse font-sans text-[13px]">
            <caption className="sr-only">Approval rule per action</caption>
            <thead>
              <tr className="text-left text-[#575755]">
                <th scope="col" className="py-[8px] pr-[10px] font-semibold">
                  Action
                </th>
                <th scope="col" className="px-[4px] py-[8px] font-semibold">
                  Who decides
                </th>
                <th scope="col" className="px-[4px] py-[8px] font-semibold">
                  Approver
                </th>
                <th scope="col" className="px-[4px] py-[8px] font-semibold">
                  Hours it may wait
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(actions).map(([type, a]) => {
                const row = draft[type];
                const locked = a.locked || !row;
                return (
                  <tr
                    key={type}
                    className="border-0 border-t border-solid border-[#eeeeea] align-top"
                  >
                    <th
                      scope="row"
                      className="py-[8px] pr-[10px] text-left font-medium text-[#1c2a21]"
                    >
                      {a.label}
                      {a.planned ? (
                        <span className="block text-[12px] font-normal text-[#737373]">
                          Applies once this feature ships.
                        </span>
                      ) : null}
                      {locked ? (
                        <span className="block text-[12px] font-normal text-[#737373]">
                          {`Fixed. ${LOCK_REASON[type] || 'Kept as it was in this release.'}`}
                        </span>
                      ) : null}
                    </th>
                    <td className="px-[4px] py-[8px]">
                      {locked || !isSuper ? (
                        <span>{MODE_TEXT[a.mode]}</span>
                      ) : (
                        <select
                          aria-label={`${a.label}: who decides`}
                          className={SELECT}
                          value={row.mode}
                          onChange={(e) => set(type, { mode: e.target.value })}
                        >
                          {allowedModes(a).map((m) => (
                            <option key={m} value={m}>
                              {MODE_TEXT[m]}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-[4px] py-[8px]">
                      {locked || !isSuper ? (
                        <span>
                          {ROLES.find((r) => r.id === a.approverRole)?.label || a.approverRole}
                        </span>
                      ) : (
                        <select
                          aria-label={`${a.label}: approver`}
                          className={SELECT}
                          value={row.approverRole}
                          onChange={(e) => set(type, { approverRole: e.target.value })}
                        >
                          {ROLES.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-[4px] py-[8px]">
                      {locked || !isSuper ? (
                        <span>{a.expiryHours}</span>
                      ) : (
                        <input
                          type="number"
                          min={1}
                          max={168}
                          aria-label={`${a.label}: hours it may wait`}
                          className={`${SELECT} min-w-[90px]`}
                          value={row.expiryHours}
                          onChange={(e) =>
                            set(type, {
                              expiryHours: e.target.value === '' ? '' : Number(e.target.value),
                            })
                          }
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GroupCard>

      <GroupCard
        className="min-w-0"
        title="If nobody else can approve"
        description="When no other eligible person exists for a request that needs two people (for example the only Super Admin with 2-step). 2-step resets are never approved by the person who asked."
      >
        {isSuper ? (
          <fieldset className="m-0 flex flex-col gap-[8px] border-0 p-0">
            <legend className="sr-only">If nobody else can approve</legend>
            {LONE.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-start gap-[10px] font-sans text-[14px] leading-[20px] text-[#1c2a21]"
              >
                <input
                  type="radio"
                  name="lone-admin"
                  value={o.id}
                  checked={lone === o.id}
                  onChange={() => setLone(o.id)}
                  className="mt-[3px] accent-[#387440]"
                />
                <span>
                  {o.label}
                  {o.id === 'cooldown_self_approval'
                    ? ` (${pol.data.selfApprovalCooldownHours ?? 4} hours; anyone can cancel it meanwhile, and every Super Admin is emailed).`
                    : '.'}
                </span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p className="m-0 font-sans text-[14px] leading-[20px] text-[#1c2a21]">
            {LONE.find((o) => o.id === pol.data.loneAdminFallback)?.label ||
              pol.data.loneAdminFallback}
            .
          </p>
        )}
      </GroupCard>

      <GroupCard
        className="min-w-0"
        title="Staff who haven’t set up 2-step"
        description="What a staff session that didn’t sign in with 2-step verification may use (new staff in their set-up grace period, or an account with no method yet). It only applies while 2-step is required."
      >
        {isSuper ? (
          <fieldset className="m-0 flex flex-col gap-[8px] border-0 p-0">
            <legend className="sr-only">Staff who haven’t set up 2-step</legend>
            {UNVERIFIED.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-start gap-[10px] font-sans text-[14px] leading-[20px] text-[#1c2a21]"
              >
                <input
                  type="radio"
                  name="unverified-session"
                  value={o.id}
                  checked={unverified === o.id}
                  onChange={() => setUnverified(o.id)}
                  className="mt-[3px] accent-[#387440]"
                />
                <span>{o.label}.</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p className="m-0 font-sans text-[14px] leading-[20px] text-[#1c2a21]">
            {UNVERIFIED.find((o) => o.id === pol.data.unverifiedSessionAccess)?.label ||
              pol.data.unverifiedSessionAccess}
            .
          </p>
        )}
      </GroupCard>

      {isSuper ? (
        <>
          {problems.length ? (
            <ul className="m-0 list-disc pl-[20px] font-sans text-[13.5px] leading-[20px] text-[#902b20]">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
          <div className="flex flex-wrap items-center gap-[12px]">
            <button
              type="button"
              disabled={!(policyDirty || loneDirty) || problems.length > 0}
              onClick={() => {
                setError('');
                setDialog('save');
              }}
              className="inline-flex h-[48px] cursor-pointer items-center rounded-[10px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[20px] font-sans text-[15px] font-bold text-white shadow-[0_4px_0_#2a5730] disabled:cursor-not-allowed disabled:opacity-55"
            >
              Save rules
            </button>
            {policyDirty || loneDirty ? (
              <button
                type="button"
                onClick={() => {
                  setDraft(rowsOf(pol.data));
                  setLone(pol.data.loneAdminFallback);
                  setUnverified(pol.data.unverifiedSessionAccess);
                }}
                className="cursor-pointer border-0 bg-transparent font-sans text-[14px] font-semibold text-[#902b20] underline"
              >
                Discard changes
              </button>
            ) : (
              <span className="font-sans text-[13px] text-[#737373]">No unsaved changes.</span>
            )}
            <TextAction tone="green" onClick={() => setDialog('history')}>
              History
            </TextAction>
          </div>
        </>
      ) : null}

      {dialog === 'save' ? (
        <AdminConfirmDialog
          title="Save the approval rules?"
          body="New requests follow them straight away; requests already waiting keep their rule. If this loosens a rule, it waits for a second Super Admin and shows up in Approvals."
          primary={{ label: busy ? 'Saving…' : 'Save', arrow: true }}
          secondary="Cancel"
          onPrimary={save}
          onClose={() => setDialog(null)}
        >
          <TextInput
            label="Reason (at least 10 characters, logged)"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={error || undefined}
          />
        </AdminConfirmDialog>
      ) : null}
      {dialog === 'history' ? (
        <AdminConfirmDialog
          title="Approval rules history"
          body={
            hist.loading
              ? 'Loading…'
              : hist.error
                ? hist.error
                : `${hist.data?.totalChanges ?? 0} changes.`
          }
          primary={{ label: 'Close' }}
          secondary="Done"
          onPrimary={() => setDialog(null)}
          onClose={() => setDialog(null)}
        >
          <ul className="m-0 flex max-h-[320px] list-none flex-col gap-[10px] overflow-auto p-0">
            {(hist.data?.history ?? []).map((h, i) => (
              <li
                key={i}
                className="rounded-[12px] bg-[#f8f8f4] p-[10px] font-sans text-[13px] leading-[18px]"
              >
                <strong>
                  v{h.previousValue?.version ?? '?'} → v{h.newValue?.version ?? '?'}
                  {h.approvalId ? ' · approved by a second Super Admin' : ''}
                </strong>
                <span className="block text-[#737373]">
                  {shortDate(h.modifiedAt)} · {h.reason}
                </span>
              </li>
            ))}
          </ul>
        </AdminConfirmDialog>
      ) : null}
      {toastEl}
    </>
  );
};

export default ApprovalsSettingsTab;
