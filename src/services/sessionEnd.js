import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { debug } from '../utils/debug.js';

const log = debug('sessionEnd');

/*
 * Ending a session in this browser (ADR-08 logout, ADR-15 no sample data; WP-R2-02, 30 Nov 2026).
 *
 * clearSessionData()   what every logout and every ended session removes from this browser: the tokens, the stored profile,
 *                      the 2-step hint and the keys that belong to the person (assessment drafts, the home welcome flag,
 *                      Career Buddy chats and notes, interest and personality drafts, …). Device settings (look,
 *                      accessibility, the public copy bundle, demo and dev flags) and the drafts of signed-out sign-up
 *                      flows stay. `{ session: true }` also empties sessionStorage (bulk-upload rows, game results, …).
 * sessionEnded(reason, token)
 *                      the api client calls it when the server ends the session under an open page (the token renewal is
 *                      refused, or the account is suspended or paused by a parent). It clears the browser and fires ONE
 *                      `gth:session-ended` window event ({ detail: { reason } }) per ended token. SignInGate answers it by
 *                      replacing the page with the sign-in page, so no screen is drawn from the ended session (screens used
 *                      to fall back to their Figma sample: "Kofi Agyekum", "Mr. Owura Asante").
 * quietSessionEnd()    a deliberate logout (endSession) is not an "ended under you" event: calls refused while it runs, and
 *                      for a few seconds after, fire nothing (the logout page is shown instead).
 *
 * Reasons: expired · logged_out_elsewhere · paused_by_parent · suspended (backend users.refreshToken sends one in the
 * 401 `data.reason`; ACCOUNT_SUSPENDED carries `data.reason: parent_opt_out` for a parent's pause).
 */
export const SESSION_ENDED_EVENT = 'gth:session-ended';
export const SESSION_END_REASONS = [
  'expired',
  'logged_out_elsewhere',
  'paused_by_parent',
  'suspended',
];

// Keys of the signed-in person (prefix match). Kept on purpose: gth:ui-style*, gth:a11y-prefs, gth:admin-a11y,
// gth:profile-a11y (device settings), gth:copy-bundle (public copy), gth:demo / gth:hide-demo / th:perf (dev), and the
// signed-out sign-up drafts (th:onboarding-*, th:parent-signup, th:parent-invite, th:parent-draft, th:institution-draft).
export const PER_USER_KEY_PREFIXES = [
  'gth:assessment:',
  'th:home-welcomed',
  'th:personality-v2-answers',
  'gth:interests-draft',
  'gth:community-membership',
  'gth:arcade-played',
  'gth:buddy-',
  'gth:profile-slug',
  'th:institution-org',
  'th:institution-bulk',
  'th:admin-pins:',
  'th:mfa-reminder-later',
  'careerBuddy.threads.',
  'careerBuddy.chatMeta.',
  'careerBuddy.personality.',
];

export const isPerUserKey = (key) =>
  typeof key === 'string' && PER_USER_KEY_PREFIXES.some((p) => key.startsWith(p));

/** Removes the session and the person's keys from this browser. Never throws. */
export const clearSessionData = ({ session = false } = {}) => {
  try {
    [
      STORAGE_KEYS.authToken,
      STORAGE_KEYS.refreshToken,
      STORAGE_KEYS.userProfile,
      STORAGE_KEYS.mfaSetup,
    ].forEach((k) => window.localStorage.removeItem(k));
    for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
      const key = window.localStorage.key(i);
      if (isPerUserKey(key)) window.localStorage.removeItem(key);
    }
  } catch {
    // storage unavailable: nothing to clear
  }
  if (session) {
    try {
      window.sessionStorage.clear();
    } catch {
      // storage unavailable: nothing to clear
    }
  }
};

/** The reason a refused call gives for the end of the session (a refresh 401 or an ACCOUNT_SUSPENDED 403). */
export const sessionEndReasonOf = (err) => {
  const body = err?.response?.data || {};
  const reason = body?.data?.reason;
  if (SESSION_END_REASONS.includes(reason)) return reason;
  if (body.type === 'ACCOUNT_SUSPENDED')
    return reason === 'parent_opt_out' ? 'paused_by_parent' : 'suspended';
  return 'expired';
};

const QUIET_MS = 15_000;
let quietUntil = 0;
let endedToken = null;
let leaving = false;

/*
 * SignInGate calls this when it replaces the page after an ended session. From then on the api client leaves refused
 * calls unanswered (the page is being unloaded), so no screen re-renders without a session and flashes its sample.
 */
export const markLeavingPage = () => {
  leaving = true;
};
export const isLeavingPage = () => leaving;

/** endSession(): the logout itself must not be announced as an ended session. */
export const quietSessionEnd = () => {
  quietUntil = Date.now() + QUIET_MS;
};

/** Announce that the server ended this session under the open page (once per token). Returns true when announced. */
export const sessionEnded = (reason, token) => {
  const why = SESSION_END_REASONS.includes(reason) ? reason : 'expired';
  if (Date.now() < quietUntil) {
    log('ended during a logout: not announced', why);
    return false;
  }
  const key = token || '(no token)';
  if (endedToken === key) return false;
  endedToken = key;
  log('session ended:', why);
  clearSessionData();
  try {
    window.dispatchEvent(new CustomEvent(SESSION_ENDED_EVENT, { detail: { reason: why } }));
  } catch {
    // no window (tests): the storage is cleared, nothing to tell
  }
  return true;
};

/* What the sign-in page says after `?state=<reason>` (LoginPage). `help` adds a link to the help page. */
export const SESSION_END_NOTES = {
  expired: {
    title: 'You were signed out',
    body: 'Your session ended. Sign in again to carry on where you left off.',
  },
  logged_out_elsewhere: {
    title: 'You were signed out',
    body: 'Your account was logged out in another tab or on another device. Sign in again to carry on.',
  },
  paused_by_parent: {
    title: 'Account paused by your parent or guardian',
    body: 'Your parent or guardian has paused your account. Ask them to restore it.',
    help: true,
  },
  suspended: {
    title: 'Your account is suspended',
    body: 'You can’t use Ghana Talent Hub for now. Contact support if you think this is a mistake.',
    help: true,
  },
};
