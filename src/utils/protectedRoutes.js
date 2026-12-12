/*
 * Protected pages (ADR-15): the pages that only make sense for a signed-in account. A signed-out visitor is sent to sign in
 * (components/shared/SignInGate.jsx) instead of seeing the Figma sample person or organisation.
 *
 * Talent, recruiter and parent pages all sign in at /login (the parent page /onboarding/parent-login is not wired to the API
 * yet), with `?next=` so the login page brings them back here; utils/authNext.js resolveNext only follows it inside the
 * account's own area.
 *
 * Not listed (public, or with their own session handling): the landing site, /login and the password pages, sign-up flows
 * (/onboarding/*, /get-started), /logged-out, /security/2-step, invite and consent links, /institutions/:slug,
 * /school-links, and the /admin, /agency, /institution and /data portals.
 *
 * Pure (no browser APIs), so it can be checked with plain node.
 */
export const PROTECTED_PREFIXES = [
  '/home',
  '/profile',
  '/learning',
  '/settings',
  '/my-assessment',
  '/skills-lab',
  '/streak',
  '/job-postings',
  '/opportunity-guidance',
  '/notifications',
  '/wallet',
  '/community',
  '/messages',
  '/career-content',
  '/recruiter',
  '/parent',
];

const under = (pathname, prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export const isProtectedPath = (pathname = '') =>
  PROTECTED_PREFIXES.some((p) => under(pathname, p));

const stateOf = (search = '') => {
  const m = /[?&]state=([^&]*)/.exec(search || '');
  return m ? decodeURIComponent(m[1]) : null;
};

/*
 * The logged-out screens of the recruiter and parent Settings (`?state=logged-out`) are drawn without the portal chrome
 * and are shown right after the session ended, so they are not sent to sign in (PD12-08). They show no data (the first
 * name is kept in memory only, ADR-08).
 */
const SIGNED_OUT_RESULTS = ['/recruiter/settings', '/parent/settings'];
export const isSignedOutResultPage = (pathname = '', search = '') =>
  SIGNED_OUT_RESULTS.includes(pathname) && stateOf(search) === 'logged-out';

/** Where a signed-out visitor of `pathname` signs in, or null for a public page. */
export const signInPathFor = (pathname = '', search = '') =>
  isProtectedPath(pathname) && !isSignedOutResultPage(pathname, search)
    ? `/login?next=${encodeURIComponent(`${pathname}${search}`)}`
    : null;

/**
 * True when a signed-in account of `entityType` is on a portal that belongs to another account type, so it would only see
 * that portal's sample data: the recruiter pages are for recruiter accounts, the parent pages for parents and guardians
 * (PD01-03: a talent on /parent saw the parent shell with sample ward names). Unknown types are let through.
 */
export const portalAccountMismatch = (pathname = '', entityType = '') => {
  const type = String(entityType || '').toLowerCase();
  if (!type) return false;
  if (under(pathname, '/recruiter')) return type !== 'recruiter';
  if (under(pathname, '/parent')) return type !== 'parent' && type !== 'guardian';
  return false;
};

/*
 * Talent-only pages (WP-R2-02, TD01-17/18): the talent dashboard and everything only a talent has. A signed-in recruiter,
 * parent, agency or staff account is sent to its own home with a short "for talents only" notice (SignInGate) instead of
 * the talent shell and "We couldn't load your home". Shared pages (/job-postings, /messages, /notifications, /community)
 * are not listed, and the Career Buddy pages under /profile/filling serve every role (`?role=recruiter|parent`, the
 * recruiter's Hiring Assistant). The backend refuses the talent reads too (profiles.getJourney / getMyProfile: 403
 * TALENT_ONLY).
 */
export const TALENT_ONLY_PREFIXES = [
  '/home',
  '/profile',
  '/learning',
  '/settings',
  '/my-assessment',
  '/skills-lab',
  '/streak',
  '/opportunity-guidance',
  '/wallet',
  '/career-content',
];
const TALENT_ONLY_EXCEPT = ['/profile/filling/career-buddy', '/profile/filling/recruiter-buddy'];

const OWN_HOME = {
  recruiter: '/recruiter/home',
  parent: '/parent',
  guardian: '/parent',
  government_institution: '/agency',
  government: '/agency',
  super_admin: '/admin',
  senior_admin: '/admin',
  support_agent: '/admin',
  content_moderator: '/admin',
  content_editor: '/admin',
};

/** The home of a non-talent account type, or null (talents and unknown types). */
export const ownHomeFor = (entityType = '') =>
  OWN_HOME[String(entityType || '').toLowerCase()] || null;

/** The page a signed-in non-talent is sent to from a talent-only page, or null when the page is fine for them. */
export const talentOnlyRefusal = (pathname = '', entityType = '') => {
  const home = ownHomeFor(entityType);
  if (!home) return null;
  if (!TALENT_ONLY_PREFIXES.some((p) => under(pathname, p))) return null;
  if (TALENT_ONLY_EXCEPT.some((p) => under(pathname, p))) return null;
  return home;
};

/*
 * Where an open page goes when the server ended its session (services/sessionEnd.js `gth:session-ended`): the sign-in page
 * with `?next=` (back here after signing in) and `?state=<reason>` (the line the sign-in page shows). Staff go to the plain
 * staff sign-in (/admin/sign-in; its `?state=expired` means an expired set-up link, so it is not used). Public pages and
 * sign-up flows stay where they are (null).
 */
const SIGN_IN_AT_LOGIN = ['/institution', '/agency'];
export const sessionEndedPathFor = (pathname = '', search = '', reason = 'expired') => {
  const here = encodeURIComponent(`${pathname}${search}`);
  if (under(pathname, '/admin')) {
    return under(pathname, '/admin/sign-in') ? null : `/admin/sign-in?next=${here}`;
  }
  if (isProtectedPath(pathname) || SIGN_IN_AT_LOGIN.some((p) => under(pathname, p))) {
    return `/login?next=${here}&state=${encodeURIComponent(reason || 'expired')}`;
  }
  return null;
};
