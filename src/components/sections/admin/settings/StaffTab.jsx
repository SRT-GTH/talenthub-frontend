import { useState } from 'react';
import { Link } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import { Select, Textarea, TextInput } from '../../../ui/form';
import { GroupCard, SettingRow, TextAction } from '../../talentSettings/SettingsBUi.jsx';
import AgencyStatusChip from '../../agency/settings/AgencyStatusChip.jsx';
import { AdminArrowRightIcon, AdminLock14Icon } from '../adminIcons.jsx';
import { AdminChipCheckIcon, AdminStaffUserIcon } from './settingsIcons.jsx';
import { classNames } from '../../../../utils/classNames.js';
import AdminConfirmDialog from '../ui/AdminConfirmDialog.jsx';
import { useAdminData, useAdminToast } from '../useAdminData.js';
import AdminLoadNotice from '../AdminLoadNotice.jsx';
import { ResetTwoStepDialog, TwoStepResetsCard } from './TwoStepResets.jsx';
import {
  adminError,
  createStaff,
  deactivateStaff,
  docId,
  entityLabel,
  listStaff,
  reactivateStaff,
  timeAgo,
  updateStaff,
} from '../../../../services/admin.api.js';
import { approvalPolicy, forgetApprovalCounts } from '../../../../services/approvals.api.js';
import { expiresIn } from '../approvals/approvalsModel.js';

const log = debug('StaffTab');

/*
 * StaffTab — Settings › Staff accounts (Figma 7.5.1a list, 7.5.1b create form, 7.5.1c deactivate, 7.5.1d last Super Admin).
 * Backend (services/admin.api.js): GET /admin/staff (Senior Admin and above), POST /admin/staff (Super Admin: email, name, phoneNumber, role, password?),
 * PATCH /admin/staff/:id { role }, POST /admin/staff/:id/deactivate { reason }, POST /admin/staff/:id/reactivate.
 * 2-step resets (MFA Phase 2, TwoStepResets.jsx): "Reset 2-step" on a row asks for a second Super Admin's approval; the waiting requests list
 * below the staff list is where the second Super Admin approves or rejects.
 * The backend sends no set-up link: a new staff member sets their password with "Forgot password?" on the sign-in page, unless a temporary password
 * is given here. Deactivating the last Super Admin is refused by the backend (LAST_SUPER_ADMIN_GUARD) and shows the 7.5.1d notice.
 * Props: creating (bool), onClose() (closes the create form), session ({ role, entityId, user }).
 * Round 2 (staff console, ADR-18, SS-08, AD18-04): every change asks why (10+ characters, logged). Creating an account, a role
 * that isn't lower and reactivating follow the approval rule (GET /admin/approvals/policy, staff.access_change: a second Super
 * Admin by default): the backend answers 202 and the change waits in Approvals; rows show "Role change waiting: A → B" and new
 * accounts "Waiting for approval". In two-person mode a new account gets no temporary password (it can't wait in a request).
 * Deactivating and a lower role apply at once.
 */

const REASON_MIN = 10;
const sentForApproval = (res) => res?.status === 'pending_approval';
const waitingText = (p) =>
  p.kind === 'reactivate'
    ? 'Reactivation waiting for approval'
    : p.kind === 'role_change'
      ? `Role change waiting: ${entityLabel(p.from)} → ${entityLabel(p.to)}`
      : 'Waiting for approval';
const ReasonField = ({
  value,
  onChange,
  error,
  label = 'Why (at least 10 characters, logged)',
}) => (
  <Textarea
    label={label}
    required
    rows={2}
    value={value}
    maxLength={500}
    onChange={(e) => onChange(e.target.value)}
    error={error || undefined}
  />
);

const STAFF_ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'senior_admin', label: 'Senior Admin' },
  { value: 'support_agent', label: 'Support Agent' },
  { value: 'content_moderator', label: 'Content Moderator' },
];
const PREVIEW = {
  super_admin: 'Everything, including staff, platform settings, deletes and exports',
  senior_admin: 'Accounts, suspensions, moderation, reports, templates and bulk messages',
  support_agent: 'Account look-up (masked contact details), direct messages, suspension requests',
  content_moderator: 'Flag queue, community posts, warnings and escalations',
};

const staffName = (s) =>
  s.metadata?.displayName || [s.firstName, s.lastName].filter(Boolean).join(' ') || s.email;
const isSelf = (s, session) => {
  const me = session?.user || {};
  return docId(s) === String(me._id || me.id || '') || (me.email && s.email === me.email);
};

const Pill = ({ children, selected, onClick }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={classNames(
      'inline-flex cursor-pointer items-center rounded-full border border-solid px-[14px] py-[8px] font-sans text-[14px] leading-[17px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]',
      selected
        ? 'border-[#1c2a21] bg-[#1c2a21] text-white'
        : 'border-[#1c2a21]/60 bg-white text-[#1c2a21]'
    )}
  >
    {children}
  </button>
);

const CreateForm = ({ onDone, onCancel, twoPeople }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    role: 'support_agent',
    password: '',
    reason: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const ready =
    form.name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phoneNumber.trim().length >= 9 &&
    form.reason.trim().length >= REASON_MIN &&
    !busy;

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError('');
    try {
      const res = await createStaff({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phoneNumber: form.phoneNumber.trim(),
        role: form.role,
        password: twoPeople ? undefined : form.password || undefined,
        reason: form.reason.trim(),
      });
      log('created', docId(res), res?.status);
      onDone(res, Boolean(form.password) && !twoPeople);
    } catch (err) {
      setError(adminError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <GroupCard title="Create a staff account">
      <p className="m-0 font-sans text-[14px] leading-[21px] text-[#595959]">
        {twoPeople
          ? 'A second Super Admin must approve a new staff account before it exists. They sign in at /admin with 2-step sign-in and set a password with “Forgot password?” once it’s approved.'
          : 'They sign in at /admin with 2-step sign-in. Leave the password empty and they set one with “Forgot password?”.'}
      </p>
      <form className="flex w-full flex-col gap-[8px]" onSubmit={submit}>
        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
          <TextInput label="Full name" required value={form.name} onChange={set('name')} />
          <TextInput
            label="Work email"
            required
            type="email"
            value={form.email}
            onChange={set('email')}
          />
          <TextInput
            label="Phone number"
            required
            placeholder="+233…"
            value={form.phoneNumber}
            onChange={set('phoneNumber')}
          />
          {twoPeople ? null : (
            <TextInput
              label="Temporary password"
              optional
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
            />
          )}
        </div>
        <ReasonField
          value={form.reason}
          onChange={(v) => setForm((f) => ({ ...f, reason: v }))}
          error={error}
        />
        <div className="flex flex-wrap gap-[8px] pt-[8px]" role="group" aria-label="Role">
          {STAFF_ROLES.map((r) => (
            <Pill
              key={r.value}
              selected={form.role === r.value}
              onClick={() => setForm((f) => ({ ...f, role: r.value }))}
            >
              {r.label}
            </Pill>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-[12px] pt-[12px]">
          <button
            type="submit"
            disabled={!ready}
            className="inline-flex h-[56px] cursor-pointer items-center gap-[8px] rounded-[14px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[34px] font-sans text-[16px] leading-[24px] font-bold text-white shadow-[0_4px_0_#2a5730] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {busy ? 'Creating…' : 'Create account'}
            <AdminArrowRightIcon className="size-[20px]" />
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer border-0 bg-transparent font-sans text-[14px] font-semibold text-[#1c2a21] underline"
          >
            Cancel
          </button>
          <span className="font-sans text-[13px] leading-[16px] text-[#595959]">
            Can do: {PREVIEW[form.role]}
          </span>
        </div>
      </form>
    </GroupCard>
  );
};

const StaffTab = ({ creating, onClose, session }) => {
  const staff = useAdminData(() => listStaff({ limit: 200 }), []);
  // Round 2: the approval rule for staff access changes (two people by default) words the dialogs.
  const policy = useAdminData(() => approvalPolicy().catch(() => null), []);
  const [toastEl, toast] = useAdminToast();
  const [dialog, setDialog] = useState(null); // { kind: 'role' | 'deactivate' | 'reactivate' | 'last-super' | 'two-step', row }
  const [resetsKey, setResetsKey] = useState(0);
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const records = staff.data?.records ?? [];
  const pendingCreates = staff.data?.pendingCreates ?? [];
  const supers = records.filter((r) => r.entityType === 'super_admin' && r.status === 'active');
  const canEdit = session?.role === 'super';
  const rule = policy.data?.actions?.['staff.access_change'];
  const twoPeople = (rule?.mode ?? 'dual') === 'dual';

  const open = (kind, row) => {
    setError('');
    setReason('');
    setValue(kind === 'role' ? row.entityType : kind === 'deactivate' ? 'Left GTH' : '');
    setDialog({ kind, row });
  };
  const run = async (fn, title, body) => {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      if (sentForApproval(res)) {
        forgetApprovalCounts();
        toast(
          'Sent for approval',
          `A second Super Admin must approve it in Approvals. ${expiresIn(res.pendingApproval?.expiresAt)}.`,
          'info'
        );
      } else {
        toast(title, body);
      }
      setDialog(null);
      staff.reload();
    } catch (err) {
      const type = err?.response?.data?.type || err?.response?.data?.data?.code;
      if (type === 'LAST_SUPER_ADMIN_GUARD') setDialog({ kind: 'last-super', row: dialog?.row });
      else setError(adminError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p className="m-0 flex items-center gap-[12px] rounded-[16px] bg-[#faf4e8] p-[16px] font-sans text-[14px] leading-[20px] font-medium text-[#463409]">
        Only Super Admins create, change or deactivate staff. Every change is logged under your
        name.
      </p>
      {creating && canEdit ? (
        <CreateForm
          twoPeople={twoPeople}
          onCancel={onClose}
          onDone={(res, withPassword) => {
            if (sentForApproval(res)) {
              forgetApprovalCounts();
              toast(
                'Sent for approval',
                'A second Super Admin must approve the new account in Approvals before it exists.',
                'info'
              );
            } else {
              toast(
                'Staff account created',
                withPassword
                  ? `${res?.email} can sign in with the temporary password.`
                  : `${res?.email} sets a password with “Forgot password?”.`
              );
            }
            onClose();
            staff.reload();
          }}
        />
      ) : null}
      {pendingCreates.length ? (
        <GroupCard
          title={`New accounts waiting for approval · ${pendingCreates.length}`}
          gap="gap-0"
        >
          {pendingCreates.map((p, i) => (
            <div
              key={p.approvalId}
              className={classNames(
                'flex w-full flex-wrap items-center gap-[12px] py-[12px]',
                i > 0 && 'border-t border-[rgba(28,42,33,0.08)]'
              )}
            >
              <div className="flex min-w-[220px] flex-1 flex-col gap-[2px]">
                <p className="m-0 flex flex-wrap items-center gap-[8px] font-sans text-[15px] leading-[18px] font-semibold text-[#1c2a21]">
                  {p.name || p.email} · {entityLabel(p.role)}
                  <AgencyStatusChip tone="invited">Waiting for approval</AgencyStatusChip>
                </p>
                <p className="m-0 font-sans text-[13px] leading-[16px] text-[#595959]">
                  {p.email}
                  {p.status === 'pending' && p.expiresAt ? ` · ${expiresIn(p.expiresAt)}` : ''}
                </p>
              </div>
              <Link
                to={`/admin/approvals?approval=${encodeURIComponent(p.approvalId)}`}
                className="font-sans text-[14px] leading-[17px] font-semibold text-[#387440] underline"
              >
                Open request
              </Link>
            </div>
          ))}
        </GroupCard>
      ) : null}
      <GroupCard title={`Staff · ${records.length}`} gap="gap-0">
        <AdminLoadNotice
          loading={staff.loading}
          error={staff.error}
          status={staff.status}
          onRetry={staff.reload}
        >
          {records.map((r, i) => {
            const active = r.status === 'active';
            const self = isSelf(r, session);
            const last = r.staffMetadata?.lastStaffLoginAt || r.lastLogin;
            return (
              <div
                key={docId(r)}
                className={classNames(
                  'flex w-full flex-wrap items-center gap-[14px] py-[14px]',
                  i > 0 && 'border-t border-[rgba(28,42,33,0.08)]'
                )}
              >
                <span
                  aria-hidden="true"
                  className="grid size-[44px] shrink-0 place-items-center rounded-[13px] bg-[#ffd86b]"
                >
                  <AdminStaffUserIcon className="size-[21px] text-[#1c2a21]" />
                </span>
                <div className="flex min-w-[220px] flex-1 flex-col gap-[2px]">
                  <p className="m-0 flex flex-wrap items-center gap-[8px] font-sans text-[15px] leading-[18px] font-semibold text-[#1c2a21]">
                    {staffName(r)} · {entityLabel(r.entityType)}
                    <AgencyStatusChip
                      tone={active ? 'active' : 'invited'}
                      icon={active ? <AdminChipCheckIcon className="size-[14px]" /> : null}
                    >
                      {active ? 'Active' : r.status === 'inactive' ? 'Deactivated' : r.status}
                    </AgencyStatusChip>
                  </p>
                  <p className="m-0 font-sans text-[13px] leading-[16px] text-[#595959]">
                    {r.email}
                    {self ? ' · you' : ''} ·{' '}
                    {last ? `last sign-in ${timeAgo(last)}` : 'never signed in'}
                  </p>
                  {r.pendingAccessChange ? (
                    <p className="m-0 flex flex-wrap items-center gap-[8px] font-sans text-[13px] leading-[16px]">
                      <AgencyStatusChip tone="note">
                        {waitingText(r.pendingAccessChange)}
                      </AgencyStatusChip>
                      <Link
                        to={`/admin/approvals?approval=${encodeURIComponent(r.pendingAccessChange.approvalId)}`}
                        className="font-semibold text-[#387440] underline"
                      >
                        Open request
                      </Link>
                    </p>
                  ) : null}
                </div>
                {self ? (
                  <span className="font-sans text-[14px] leading-[17px] font-semibold text-[#387440] underline">
                    You
                  </span>
                ) : canEdit ? (
                  <div className="flex items-center gap-[14px]">
                    {active ? (
                      <>
                        <TextAction tone="green" onClick={() => open('role', r)}>
                          Change role
                        </TextAction>
                        <TextAction tone="green" onClick={() => open('deactivate', r)}>
                          Deactivate
                        </TextAction>
                        <TextAction tone="green" onClick={() => open('two-step', r)}>
                          Reset 2-step
                        </TextAction>
                      </>
                    ) : (
                      <TextAction tone="green" onClick={() => open('reactivate', r)}>
                        Reactivate
                      </TextAction>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-[6px] font-sans text-[13px] text-[#737373]">
                    <AdminLock14Icon className="size-[14px]" /> Super Admin only
                  </span>
                )}
              </div>
            );
          })}
        </AdminLoadNotice>
      </GroupCard>
      {canEdit ? <TwoStepResetsCard reloadKey={resetsKey} onToast={toast} /> : null}
      <GroupCard title="Super Admins" gap="gap-0">
        <SettingRow
          title={`${supers.length} active Super Admin${supers.length === 1 ? '' : 's'}`}
          description="The last active Super Admin can’t be deactivated. Keep at least two so approvals that need a second Super Admin can be resolved."
          top={false}
          control={null}
        />
      </GroupCard>

      {dialog?.kind === 'role' ? (
        <AdminConfirmDialog
          title={`Change ${staffName(dialog.row)}’s role`}
          body={
            twoPeople
              ? 'A role with more access waits for a second Super Admin’s approval; a lower role applies at once. The new role applies from their next request and their old permissions are removed. They’re emailed.'
              : 'The new role applies from their next request. Their old permissions are removed. They’re emailed.'
          }
          primary={{ label: busy ? 'Saving…' : 'Save role', arrow: true }}
          secondary="Cancel"
          onPrimary={() => {
            if (busy || value === dialog.row.entityType) return;
            if (reason.trim().length < REASON_MIN) {
              setError(`Say why (at least ${REASON_MIN} characters).`);
              return;
            }
            run(
              () => updateStaff(docId(dialog.row), { role: value, reason: reason.trim() }),
              'Role changed',
              `${staffName(dialog.row)} is now ${entityLabel(value)}.`
            );
          }}
          onClose={() => setDialog(null)}
        >
          <div className="flex flex-col gap-[12px]">
            <Select label="Role" required options={STAFF_ROLES} value={value} onChange={setValue} />
            <ReasonField value={reason} onChange={setReason} error={error} />
          </div>
        </AdminConfirmDialog>
      ) : null}
      {dialog?.kind === 'deactivate' ? (
        <AdminConfirmDialog
          title={`Deactivate ${staffName(dialog.row)}?`}
          body="They’re signed out everywhere and can’t sign in. You can reactivate them later."
          primary={{ label: busy ? 'Deactivating…' : 'Deactivate', tone: 'red' }}
          secondary="Cancel"
          onPrimary={() => {
            if (busy) return;
            const full = [value, reason.trim()].filter(Boolean).join(': ');
            if (full.length < REASON_MIN || !reason.trim()) {
              setError('Add a few words about why (the reason needs at least 10 characters).');
              return;
            }
            run(
              () => deactivateStaff(docId(dialog.row), full),
              'Staff deactivated',
              `${staffName(dialog.row)} can no longer sign in.`
            );
          }}
          onClose={() => setDialog(null)}
        >
          <div className="flex flex-col gap-[12px]">
            <Select
              label="Reason"
              required
              options={['Left GTH', 'Role change', 'Extended leave', 'Security concern']}
              value={value}
              onChange={setValue}
            />
            <ReasonField
              label="Details (logged)"
              value={reason}
              onChange={setReason}
              error={error}
            />
          </div>
        </AdminConfirmDialog>
      ) : null}
      {dialog?.kind === 'reactivate' ? (
        <AdminConfirmDialog
          title={`Reactivate ${staffName(dialog.row)}?`}
          body={
            twoPeople
              ? 'They can sign in again with their existing role once a second Super Admin approves it in Approvals.'
              : 'They can sign in again with their existing role.'
          }
          primary={{ label: busy ? 'Reactivating…' : 'Reactivate', arrow: true }}
          secondary="Cancel"
          onPrimary={() => {
            if (busy) return;
            if (reason.trim().length < REASON_MIN) {
              setError(`Say why (at least ${REASON_MIN} characters).`);
              return;
            }
            run(
              () => reactivateStaff(docId(dialog.row), reason.trim()),
              'Staff reactivated',
              `${staffName(dialog.row)} can sign in again.`
            );
          }}
          onClose={() => setDialog(null)}
        >
          <ReasonField value={reason} onChange={setReason} error={error} />
        </AdminConfirmDialog>
      ) : null}
      {dialog?.kind === 'two-step' ? (
        <ResetTwoStepDialog
          person={docId(dialog.row)}
          name={staffName(dialog.row)}
          onClose={() => setDialog(null)}
          onDone={() => {
            toast(
              'Reset requested',
              `A second Super Admin must approve resetting ${staffName(dialog.row)}’s 2-step verification.`
            );
            setDialog(null);
            setResetsKey((k) => k + 1);
          }}
        />
      ) : null}
      {dialog?.kind === 'last-super' ? (
        <AdminConfirmDialog
          title="You can’t deactivate the last Super Admin"
          body="Make another staff member a Super Admin first, then try again."
          primary={{ label: 'OK', arrow: false }}
          secondary="Close"
          onPrimary={() => setDialog(null)}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {toastEl}
    </>
  );
};

export default StaffTab;
