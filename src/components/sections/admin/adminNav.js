/*
 * adminNav.js — the ONE list of Platform Admin destinations (Theme 7, Figma canvas 8520:12), shared by the expanded sidebar (303),
 * the icon rail (80) and the phone / tablet drawer. `icon` is a key of NAV_ICONS in AdminNavItem.jsx. `match` lists the pathname
 * prefixes that mark the item active (longest prefix wins). All five staff roles draw the same items (7.0.2a-e draw nine; Support
 * was added once support queries went live, 2026-10-31 — before that /admin/support was only reachable from the Support home).
 * `roles` (optional) lists the staff roles that can open the area; a signed-in role outside it does not get the item
 * (navForRole / canOpenNav). The lists mirror what refuses everyone else: Moderation = backend moderation.service.js
 * role_group_moderation, Verification = adminVerification.service.js ALLOWED, Live ops = LIVE_ROLES (AdminLiveOpsPage),
 * Settings = the Settings links of the search and profile menu. Approvals has no list: every staff role has "Asked by me".
 */

const SENIOR_UP = ['senior', 'super'];

/** True when `role` can open the nav item (items without `roles` are open to every staff role). */
export const canOpenNav = (item, role) => !item.roles || item.roles.includes(role);

import { billingV2Enabled } from '../../../services/billing.api.js';
import { aiMeteringEnabled } from '../../../services/usage.api.js';

export const ADMIN_BASE = '/admin';

export const PRIMARY_NAV = [
  { id: 'home', label: 'Home', to: ADMIN_BASE, icon: 'home' },
  // Round 2: R2-A approvals (ADR-18). AdminSidebar draws the "needs you" count on it.
  {
    id: 'approvals',
    label: 'Approvals',
    to: `${ADMIN_BASE}/approvals`,
    icon: 'file-check',
    match: [`${ADMIN_BASE}/approvals`],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    to: `${ADMIN_BASE}/accounts`,
    icon: 'users',
    match: [`${ADMIN_BASE}/accounts`],
  },
  {
    id: 'moderation',
    label: 'Moderation',
    to: `${ADMIN_BASE}/moderation`,
    icon: 'warning',
    match: [`${ADMIN_BASE}/moderation`],
    roles: [...SENIOR_UP, 'moderator'],
  },
  {
    id: 'comms',
    label: 'Comms',
    to: `${ADMIN_BASE}/comms`,
    icon: 'message',
    match: [`${ADMIN_BASE}/comms`],
  },
  {
    id: 'support',
    label: 'Support',
    to: `${ADMIN_BASE}/support`,
    icon: 'message',
    match: [`${ADMIN_BASE}/support`],
  },
  {
    id: 'verification',
    label: 'Verification',
    to: `${ADMIN_BASE}/verification`,
    icon: 'user-check',
    match: [`${ADMIN_BASE}/verification`],
    roles: SENIOR_UP,
  },
  {
    id: 'reports',
    label: 'Reports',
    to: `${ADMIN_BASE}/reports`,
    // Figma draws the Home glyph on the Reports item (all frames) — kept as drawn.
    icon: 'home',
    match: [`${ADMIN_BASE}/reports`],
  },
];

export const SECONDARY_NAV = [
  {
    id: 'live-ops',
    label: 'Live ops',
    to: `${ADMIN_BASE}/live-ops`,
    icon: 'speedmeter',
    match: [`${ADMIN_BASE}/live-ops`],
    roles: SENIOR_UP,
  },
  {
    id: 'observability',
    label: 'Observability',
    to: `${ADMIN_BASE}/observability`,
    icon: 'speedmeter',
    match: [`${ADMIN_BASE}/observability`],
  },
  {
    id: 'audit-log',
    label: 'Audit log',
    to: `${ADMIN_BASE}/audit-log`,
    icon: 'file-check',
    match: [`${ADMIN_BASE}/audit-log`],
  },
  {
    id: 'settings',
    label: 'Settings',
    to: `${ADMIN_BASE}/settings`,
    icon: 'settings',
    match: [`${ADMIN_BASE}/settings`, `${ADMIN_BASE}/staff`],
    roles: [...SENIOR_UP, 'editor'],
  },
];

/*
 * Site copy block (Platform Admin 7.8, Figma 7.8.0a / 7.8.6f): three items that follow Reports for the admin roles, and make up the
 * Content Editor's own nav together with Home. Which of them a role sees comes from copyAccess.js (siteCopy/).
 */
export const COPY_NAV = [
  {
    id: 'site-copy',
    label: 'Site copy',
    to: `${ADMIN_BASE}/site-copy`,
    icon: 'copy-edit',
    match: [`${ADMIN_BASE}/site-copy`],
  },
  {
    id: 'product-names',
    label: 'Product names',
    to: `${ADMIN_BASE}/product-names`,
    icon: 'copy-label',
    match: [`${ADMIN_BASE}/product-names`],
  },
  {
    id: 'media',
    label: 'Media library',
    to: `${ADMIN_BASE}/media`,
    icon: 'copy-file',
    match: [`${ADMIN_BASE}/media`],
  },
];

/*
 * Money and AI cost (Super Admin only, each behind its build flag): customer billing (VITE_BILLING_V2) and the AI metering
 * report (VITE_AI_METERING). They sit before Live ops in the secondary group.
 */
export const SUPER_NAV = [
  {
    id: 'billing',
    label: 'Billing',
    to: `${ADMIN_BASE}/billing`,
    icon: 'file-check',
    match: [`${ADMIN_BASE}/billing`],
    flag: 'billing',
  },
  {
    id: 'ai-usage',
    label: 'AI usage',
    to: `${ADMIN_BASE}/ai-usage`,
    icon: 'speedmeter',
    match: [`${ADMIN_BASE}/ai-usage`],
    flag: 'ai',
  },
];

const defaultFlags = () => ({ billing: billingV2Enabled(), ai: aiMeteringEnabled() });

/**
 * The two nav groups of a session: { primary, secondary }. Everybody gets the items their role can open (canOpenNav); the Site copy items are added per
 * role (copyNavIds); the Content Editor sees Home + Site copy items | Settings only (7.8.0a).
 */
export const navForRole = (role, copyIds = [], flags = defaultFlags()) => {
  const copy = COPY_NAV.filter((i) => copyIds.includes(i.id));
  if (role === 'editor') {
    return {
      primary: [PRIMARY_NAV[0], ...copy],
      secondary: SECONDARY_NAV.filter((i) => i.id === 'settings'),
    };
  }
  const extra = role === 'super' ? SUPER_NAV.filter((i) => flags[i.flag]) : [];
  const open = (i) => canOpenNav(i, role);
  return {
    primary: [...PRIMARY_NAV.filter(open), ...copy],
    secondary: [...extra, ...SECONDARY_NAV.filter(open)],
  };
};

const under = (path, base) => path === base || path.startsWith(`${base}/`);

/*
 * Which page background a screen has in Figma: the list, record and settings frames are a flat #f8f8f4 with the grid, while the homes, flag
 * detail, merge, reports, comms, the live dashboard and a support conversation are white with the soft glows.
 */
export const backdropFor = (pathname, role) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === ADMIN_BASE) return role === 'editor' ? 'plain' : 'default';
  if (path === `${ADMIN_BASE}/comms/message`) return 'plain';
  if (path === `${ADMIN_BASE}/live-ops`) return SENIOR_UP.includes(role) ? 'default' : 'plain';
  const glow =
    path === `${ADMIN_BASE}/accounts/merge` ||
    path.startsWith(`${ADMIN_BASE}/moderation/flags/`) ||
    path.startsWith(`${ADMIN_BASE}/support/`) ||
    ['reports', 'comms', 'observability'].some((p) => under(path, `${ADMIN_BASE}/${p}`));
  return glow ? 'default' : 'plain';
};

/** The nav item id that is active for a pathname (longest matching prefix; Home on /admin). */
export const activeNavId = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === ADMIN_BASE) return 'home';
  let best = null;
  let bestLen = 0;
  for (const item of [...PRIMARY_NAV, ...COPY_NAV, ...SUPER_NAV, ...SECONDARY_NAV]) {
    for (const prefix of item.match ?? []) {
      if ((path === prefix || path.startsWith(`${prefix}/`)) && prefix.length > bestLen) {
        best = item.id;
        bestLen = prefix.length;
      }
    }
  }
  return best;
};
