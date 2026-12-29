import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import { Select, TextInput } from '../../../ui/form';
import {
  GroupCard,
  SettingRow,
  SettingsToggle,
  TextAction,
} from '../../talentSettings/SettingsBUi.jsx';
import AdminConfirmDialog from '../ui/AdminConfirmDialog.jsx';
import { useAdminData, useAdminToast } from '../useAdminData.js';
import AdminLoadNotice from '../AdminLoadNotice.jsx';
import {
  adminError,
  configHistory,
  humanize,
  listConfig,
  shortDate,
  toggleFlag,
  updateConfig,
} from '../../../../services/admin.api.js';

const log = debug('PlatformConfigTab');

/*
 * PlatformConfigTab — Settings › Platform settings (Figma 7.5.2a-c) on real data: GET /api/admin/config (Super Admin), grouped by category.
 *   Feature flags   switch → reason → POST /config/flags/:key/toggle. The backend sends feature_flag-category toggles for a second approval
 *                   (which it never executes yet), so the dialog says so; operational / integration flags change straight away.
 *   Other settings  "Change" → new value + reason → PATCH /config/:key. Sensitive values stay hidden (the backend masks them).
 *   History         GET /config/:key/history (previous / new value, who, when, reason).
 *   Verification gates (ADR-05)  the on/off settings verification.* (institution accreditation, recruiter KYB) have their own group
 *                   and are saved with PATCH /config/:key (on/off settings that are not feature flags go that way too).
 */

/* Plain names and switch-dialog text for the verification gates (backend utils/verificationGates.js). */
const GATE_COPY = {
  'verification.institution_accreditation_required': {
    title: 'Institution accreditation required',
    on: 'Institutions that are not approved yet will only see the accreditation pages and settings until GTH staff approve their documents. Institutions already approved are not affected.',
    off: 'New institutions will open their portal (students, bulk upload, records, credentials) straight after registering, without documents or staff approval. Use this when agreements are made off the platform. Documents stay optional and staff can still review them; a school you marked "not approved" stays closed.',
  },
  'verification.recruiter_kyb_required': {
    title: 'Recruiter KYB required',
    on: 'Recruiters will be asked for KYB documents, and only organisations whose documents GTH staff approved show as verified. Job posting is not blocked.',
    off: 'Recruiters will no longer be asked for KYB documents. Organisations that were not verified show "Verification not required", never "Verified". Organisations staff already verified keep their badge.',
  },
};
const isGate = (c) => String(c.key).startsWith('verification.');

// Round 2: WP-R2-01 — Privacy and contact (ADR-28; WP-R2-06 adds its messaging.* rows here, ADR-29 / ADR-30).
// Plain names and the meaning of each value; the edit dialog offers these labels.
const PRIVACY_COPY = {
  'privacy.talent_default_visibility': {
    title: 'Default profile visibility',
    options: {
      everyone_adults:
        'Adults: everyone on GTH · under-18s: verified recruiters only (recommended)',
      everyone: 'Everyone on GTH (under-18s still follow the eligibility rules)',
      verified: 'Verified recruiters only',
    },
  },
};
const isPrivacy = (c) => /^(privacy|messaging)\./.test(String(c.key));
// Club settings whose key and values don't read well on their own (backend utils/communitySettings.js).
const COMMUNITY_COPY = {
  'community.under18_club_creation': {
    title: 'Under-18s starting clubs',
    options: {
      never: 'Never: under-18s don’t see “Start a club” and can’t propose or ask for one',
      per_talent: 'Per talent: the existing club rules decide for each under-18',
    },
  },
};
// 24 Dec 2026: sign-in and sign-up codes by email and SMS (backend utils/codeChannels.js).
const AUTH_COPY = {
  'auth.codes_required_from': {
    title: 'Sign-in and sign-up codes',
    options: {
      either:
        'Email or phone: the code goes to both, and either one works (recommended, so a mail or SMS outage never blocks anyone)',
      both: 'Email and phone: each gets its own code and both must be entered (people without a phone use the email code alone)',
    },
  },
};
const optionLabel = (key, value) =>
  PRIVACY_COPY[key]?.options?.[value] ||
  COMMUNITY_COPY[key]?.options?.[value] ||
  AUTH_COPY[key]?.options?.[value] ||
  String(value);

const GROUPS = [
  {
    id: 'verification',
    title: 'Verification gates',
    sub: 'Whether institutions and recruiters must be checked by GTH staff before they get full access or a verified badge. Changes are logged with your reason and take effect within a few seconds.',
    match: isGate,
  },
  {
    id: 'privacy',
    title: 'Privacy and contact',
    sub: 'Who can find talents who never chose, and how recruiters may reach under-18s. A talent’s own choice always wins. Changes are logged with your reason and take effect within a few seconds.',
    match: isPrivacy,
  },
  {
    id: 'feature_flag',
    title: 'Feature flags',
    sub: 'Turn platform features on or off. Changes are logged with your reason.',
  },
  { id: 'operational', title: 'Operations', sub: 'Maintenance mode and session rules.' },
  {
    id: 'threshold',
    title: 'Limits and thresholds',
    sub: 'Numbers the platform uses for approvals, exports, moderation and onboarding.',
  },
  {
    id: 'integration',
    title: 'Integrations',
    sub: 'IDs for connected services. Values are hidden; you can replace them.',
  },
  // Round 2: security settings (ADR-18 and the other Round 2 designs). Loosening one waits for a second Super Admin.
  {
    id: 'security',
    title: 'Security and approvals',
    sub: 'Rules for staff access and approvals. Tightening applies at once; loosening waits for a second Super Admin (see Approvals). The per-action approval rules are in Settings › Approvals and staff access.',
  },
];

// Round 2: R2-A plain names for settings whose key doesn't read well.
const KEY_LABELS = {
  'threshold.self_approval_cooldown_hours': 'Lone admin: wait before a self-approved action runs',
  'approvals.lone_admin_fallback': 'If nobody else can approve',
  // Round 2: staff console
  'staff.unverified_session_access': 'Staff who haven’t set up 2-step',
};
const label = (key) =>
  KEY_LABELS[key] ||
  GATE_COPY[key]?.title ||
  PRIVACY_COPY[key]?.title ||
  COMMUNITY_COPY[key]?.title ||
  AUTH_COPY[key]?.title ||
  humanize(String(key).split('.').slice(1).join(' ') || key);
// Round 2: R2-A: a change that loosens a security setting is sent for a second Super Admin instead of saved.
const savedOrSent = (res, toast, what, live) =>
  res?.status === 'pending_approval'
    ? toast(
        'Sent for approval',
        `${what} changes once a second Super Admin approves it in Approvals.`,
        'info'
      )
    : toast(live[0], live[1]);
const show = (c) =>
  c.isSensitive
    ? 'Hidden'
    : typeof c.value === 'boolean'
      ? c.value
        ? 'On'
        : 'Off'
      : PRIVACY_COPY[c.key]
        ? optionLabel(c.key, c.value)
        : String(c.value ?? '—');
// ADR-28 combination warning: with recruiter KYB off no organisation is verified.
const KYB_OFF_WARNING =
  'Recruiter KYB is off, so no organisation counts as verified. Talents on “Verified recruiters only”, by their choice or by the default above, are hidden from every recruiter.';

const PlatformConfigTab = () => {
  const cfg = useAdminData(() => listConfig(), []);
  const [toastEl, toast] = useAdminToast();
  const [dialog, setDialog] = useState(null); // { kind: 'toggle' | 'edit' | 'history', c }
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const hist = useAdminData(
    () => (dialog?.kind === 'history' ? configHistory(dialog.c.key) : Promise.resolve(null)),
    [dialog?.kind, dialog?.c?.key]
  );
  const configs = cfg.data?.configs ?? [];
  const { hash } = useLocation();
  const loaded = Boolean(cfg.data);

  // Nav links such as Feature flags / Integrations point at a group (#feature_flag, #integration): scroll to it once drawn.
  useEffect(() => {
    if (!loaded || !hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, loaded]);

  const open = (kind, c) => {
    setError('');
    setReason('');
    setValue(kind === 'edit' ? (c.isSensitive ? '' : String(c.value ?? '')) : '');
    setDialog({ kind, c });
  };
  const close = () => setDialog(null);
  const run = async () => {
    if (busy) return;
    if (reason.trim().length < 3) {
      setError('Give a reason (it’s logged).');
      return;
    }
    const c = dialog.c;
    log(dialog.kind, c.key);
    setBusy(true);
    setError('');
    try {
      if (dialog.kind === 'toggle' && !c.isFeatureFlag) {
        // An on/off setting that is not a feature flag (e.g. a verification gate): a plain, audited value change.
        const res = await updateConfig(c.key, !c.value, reason.trim());
        savedOrSent(res, toast, label(c.key), [
          `${label(c.key)} ${!c.value ? 'on' : 'off'}`,
          'The change is live.',
        ]);
      } else if (dialog.kind === 'toggle') {
        const res = await toggleFlag(c.key, !c.value, reason.trim());
        if (res?.status === 'pending_approval')
          toast(
            'Sent for approval',
            `${label(c.key)} changes once a second Super Admin approves.`,
            'info'
          );
        else toast(`${label(c.key)} ${!c.value ? 'on' : 'off'}`, 'The change is live.');
      } else {
        let v = value;
        if (c.valueType === 'number') v = Number(value);
        if (c.valueType === 'boolean') v = value === 'true';
        if (c.valueType === 'number' && !Number.isFinite(v)) throw new Error('Enter a number.');
        const res = await updateConfig(c.key, v, reason.trim());
        savedOrSent(res, toast, label(c.key), ['Setting saved', `${label(c.key)} updated.`]);
      }
      close();
      cfg.reload();
    } catch (e) {
      setError(e?.response ? adminError(e) : e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AdminLoadNotice
        loading={cfg.loading}
        error={cfg.error}
        status={cfg.status}
        onRetry={cfg.reload}
      >
        {GROUPS.map((g) => {
          // JSON settings (like the onboarding template) have their own editors.
          const items = configs.filter((c) =>
            g.match
              ? g.match(c)
              : c.valueType !== 'json' &&
                !GROUPS.some((x) => x.match && x.match(c)) &&
                (c.category === g.id ||
                  (g.id === 'operational' && !GROUPS.some((x) => x.id === c.category)))
          );
          if (!items.length) return null;
          return (
            <GroupCard
              key={g.id}
              id={g.id}
              className="scroll-mt-[88px]"
              title={g.title}
              description={g.sub}
              gap="gap-0"
              danger={g.id === 'integration'}
            >
              {g.id === 'privacy' &&
              configs.some(
                (c) => c.key === 'verification.recruiter_kyb_required' && c.value === false
              ) ? (
                <p
                  role="note"
                  className="m-0 rounded-[12px] bg-[#faf4e8] px-[14px] py-[10px] font-sans text-[13px] leading-[18px] text-[#463409]"
                >
                  {KYB_OFF_WARNING}
                </p>
              ) : null}
              {items.map((c) => (
                <SettingRow
                  key={c.key}
                  title={label(c.key)}
                  description={`${c.description || c.key} · ${show(c)}${c.lastModifiedAt ? ` · changed ${shortDate(c.lastModifiedAt)}` : ''}`}
                  top
                  control={
                    <div className="flex items-center gap-[14px]">
                      <TextAction tone="green" onClick={() => open('history', c)}>
                        History
                      </TextAction>
                      {c.isFeatureFlag || c.valueType === 'boolean' ? (
                        <SettingsToggle
                          checked={Boolean(c.value)}
                          onChange={() => open('toggle', c)}
                          label={label(c.key)}
                        />
                      ) : (
                        <TextAction tone="green" onClick={() => open('edit', c)}>
                          Change
                        </TextAction>
                      )}
                    </div>
                  }
                />
              ))}
            </GroupCard>
          );
        })}
      </AdminLoadNotice>

      {dialog?.kind === 'toggle' ? (
        <AdminConfirmDialog
          title={`Turn ${label(dialog.c.key)} ${dialog.c.value ? 'off' : 'on'}?`}
          body={
            GATE_COPY[dialog.c.key]
              ? GATE_COPY[dialog.c.key][dialog.c.value ? 'off' : 'on']
              : dialog.c.isFeatureFlag && dialog.c.category === 'feature_flag'
                ? 'Feature flag changes need a second Super Admin to approve them before they take effect.'
                : 'This takes effect straight away for everyone.'
          }
          primary={{
            label: busy ? 'Saving…' : dialog.c.value ? 'Turn off' : 'Turn on',
            tone: dialog.c.value ? 'red' : 'green',
          }}
          secondary="Cancel"
          onPrimary={run}
          onClose={close}
        >
          <TextInput
            label="Reason (logged)"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={error || undefined}
          />
        </AdminConfirmDialog>
      ) : null}
      {dialog?.kind === 'edit' ? (
        <AdminConfirmDialog
          title={`Change ${label(dialog.c.key)}`}
          body={`${dialog.c.description || dialog.c.key}. Current value: ${show(dialog.c)}.`}
          primary={{ label: busy ? 'Saving…' : 'Save', arrow: true }}
          secondary="Cancel"
          onPrimary={run}
          onClose={close}
        >
          <div className="flex flex-col gap-[12px]">
            {dialog.c.valueType === 'boolean' ? (
              <Select
                label="New value"
                required
                options={['true', 'false']}
                value={value}
                onChange={setValue}
              />
            ) : Array.isArray(dialog.c.allowedValues) && dialog.c.allowedValues.length ? (
              // keys seeded with allowedValues (e.g. institution.student_data_mode) take only those values
              <Select
                label="New value"
                required
                options={dialog.c.allowedValues.map((v) => ({
                  value: String(v),
                  label: optionLabel(dialog.c.key, v),
                }))}
                value={value}
                onChange={setValue}
              />
            ) : (
              <TextInput
                label="New value"
                required
                type={dialog.c.valueType === 'number' ? 'number' : 'text'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            )}
            <TextInput
              label="Reason (logged)"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              error={error || undefined}
            />
          </div>
        </AdminConfirmDialog>
      ) : null}
      {dialog?.kind === 'history' ? (
        <AdminConfirmDialog
          title={`${label(dialog.c.key)} history`}
          body={hist.loading ? 'Loading…' : `${hist.data?.totalChanges ?? 0} changes.`}
          primary={{ label: 'Close' }}
          secondary="Done"
          onPrimary={close}
          onClose={close}
        >
          <ul className="m-0 flex max-h-[300px] list-none flex-col gap-[10px] overflow-auto p-0">
            {(hist.data?.history ?? []).map((h, i) => (
              <li
                key={i}
                className="rounded-[12px] bg-[#f8f8f4] p-[10px] font-sans text-[13px] leading-[18px] text-[#1c2a21]"
              >
                <strong>
                  {dialog.c.isSensitive
                    ? 'Changed'
                    : `${String(h.previousValue)} → ${String(h.newValue)}`}
                </strong>
                <span className="block text-[#737373]">
                  {shortDate(h.modifiedAt)} · {String(h.modifiedBy || '').slice(-8)} · {h.reason}
                </span>
              </li>
            ))}
            {hist.error ? <li className="text-[13px] text-[#902b20]">{hist.error}</li> : null}
          </ul>
        </AdminConfirmDialog>
      ) : null}
      {toastEl}
    </>
  );
};

export default PlatformConfigTab;
