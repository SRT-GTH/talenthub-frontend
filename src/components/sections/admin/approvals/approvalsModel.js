/*
 * approvalsModel.js — view helpers for Platform Admin › Approvals (Round 2, ADR-18) on live data from /api/admin/approvals.
 * Pure functions, no React. Rows follow QueueRow's shape (AdminQueueView); the decision sheet uses the copy below.
 */

export const TABS = [
  { id: 'needs_me', label: 'Needs you', seniorOnly: true },
  { id: 'asked_by_me', label: 'Asked by you' },
  { id: 'open', label: 'All open', superOnly: true },
  { id: 'decided', label: 'Decided' },
  { id: 'decided_alone', label: 'Decided alone', superOnly: true },
];

/** The tabs a role sees (senior = Senior or Super Admin). */
export const tabsFor = (role) =>
  TABS.filter(
    (t) =>
      (!t.seniorOnly || role === 'senior' || role === 'super') && (!t.superOnly || role === 'super')
  );

export const STATE = {
  waiting: { label: 'Waiting', tone: 'amber' },
  cooling_down: { label: 'Cooling down', tone: 'amber' },
  approved: { label: 'Approved', tone: 'green' },
  done: { label: 'Done', tone: 'green' },
  failed: { label: 'Couldn’t be done', tone: 'grey' },
  rejected: { label: 'Rejected', tone: 'grey' },
  expired: { label: 'Expired', tone: 'grey' },
  cancelled: { label: 'Cancelled', tone: 'grey' },
};

export const ROLE_WORDS = {
  senior_admin: 'a Senior Admin or above',
  super_admin: 'a Super Admin',
};

const STAFF_ROLE = {
  super_admin: 'Super Admin',
  senior_admin: 'Senior Admin',
  support_agent: 'Support Agent',
  content_moderator: 'Content Moderator',
  content_editor: 'Content Editor',
};
export const staffRole = (r) => STAFF_ROLE[r] || (r ? String(r).replace(/_/g, ' ') : 'staff');

/** One line that says why the viewer can't decide this request (null when they can). */
export const WHY_NOT = {
  YOU_ASKED: 'You asked for this. A different person must approve it.',
  ABOUT_YOU: 'This is about you, so you can’t decide it.',
  ROLE_TOO_LOW: null, // worded with the request's rule: "Needs a Super Admin."
  TWO_STEP_SIGN_IN_NEEDED: 'Sign in with 2-step verification to decide this.',
  EXPIRED: 'This request has expired. Whoever asked can ask again.',
  COOLING_DOWN:
    'Approved by the person who asked (nobody else could). It runs when the wait is over.',
  NOT_OPEN: 'This request is closed.',
};
export const whyNotText = (row) =>
  row?.whyNot === 'ROLE_TOO_LOW'
    ? `Needs ${ROLE_WORDS[row.approverRole] || 'a Senior Admin or above'}.`
    : WHY_NOT[row?.whyNot] || null;

export const MODE_TEXT = {
  dual: 'Two people',
  single_with_reason: 'One person with a written reason',
  single: 'One person',
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * "Expires in 1 day" / "Expires in 3 hours" / "Expires in 12 minutes" for a future time, "Expired" for a past one.
 * (The old home dialog printed "Expires just now" for a date two days ahead.)
 */
export const expiresIn = (iso, now = Date.now()) => {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const ms = t - now;
  if (ms <= 0) return 'Expired';
  const mins = Math.ceil(ms / 60000);
  if (mins < 60) return `Expires in ${plural(mins, 'minute')}`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `Expires in ${plural(hours, 'hour')}`;
  return `Expires in ${plural(Math.floor(hours / 24), 'day')}`;
};

/** "Runs in 3 hours" for a lone-admin wait. */
export const runsIn = (iso, now = Date.now()) =>
  expiresIn(iso, now).replace('Expires', 'Runs').replace('Expired', 'Running soon');

/** "waited 40 minutes" / "waited 2 days" since it was asked. */
export const waitedFor = (iso, now = Date.now()) => {
  const ms = now - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return '';
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins < 60) return plural(mins, 'minute');
  const hours = Math.round(mins / 60);
  if (hours < 48) return plural(hours, 'hour');
  return plural(Math.round(hours / 24), 'day');
};

/** Short age for the list column: "40m", "6h", "3d". */
export const ageOf = (iso, now = Date.now()) => {
  const ms = now - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return '';
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`;
};

export const dateTimeOf = (iso) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso))
    : '';

const HISTORY_WORDS = {
  requested: 'Asked',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  expired: 'Expired',
  executed: 'Done',
  execution_failed: 'Couldn’t be carried out',
  self_approved: 'Approved by the person who asked (nobody else could)',
  cooldown_over: 'Wait over',
  decided_alone: 'Decided alone, with a reason',
};
export const historyWord = (action) =>
  HISTORY_WORDS[action] || String(action || '').replace(/_/g, ' ');

/** One approval request -> QueueRow's shape. `tab` keeps the list in the link that opens the sheet. */
export const rowOf = (r, tab) => {
  const state = STATE[r.state] || STATE.waiting;
  const open = r.status === 'pending' || r.status === 'pending_cooldown';
  const chips = [{ label: state.label, tone: state.tone }];
  if (r.minorInvolved) chips.push({ label: 'Under 18', tone: 'grey' });
  if (r.mode === 'single_with_reason') chips.push({ label: 'Decided alone', tone: 'grey' });
  const who = r.askedBy?.isYou ? 'you' : r.askedBy?.name || staffRole(r.askedBy?.role);
  const when =
    r.status === 'pending'
      ? expiresIn(r.expiresAt)
      : r.status === 'pending_cooldown'
        ? runsIn(r.cooldownExpiresAt)
        : r.decidedAt
          ? `decided ${dateTimeOf(r.decidedAt)}`
          : '';
  return {
    id: r.id,
    lead: {
      icon:
        r.actionType === 'mfa.staff_reset' || r.actionType === 'config.security_change'
          ? 'shield'
          : 'book',
    },
    title: r.summary || r.label,
    sticker: r.canApprove ? 'Needs you' : null,
    sub: [`Asked by ${who}`, r.askedAt ? `waited ${waitedFor(r.askedAt)}` : null, when]
      .filter(Boolean)
      .join(' · '),
    chips: chips.slice(0, 3),
    pill: { label: r.canApprove ? 'Decide' : open ? 'Open' : 'View', strong: r.canApprove },
    age: r.askedAt ? ageOf(r.askedAt) : '',
    muted: !open && r.state !== 'failed',
    button: null,
    to: `/admin/approvals?tab=${tab}&approval=${encodeURIComponent(r.id)}`,
    sortAt: r.askedAt ? new Date(r.askedAt).getTime() : undefined,
  };
};
