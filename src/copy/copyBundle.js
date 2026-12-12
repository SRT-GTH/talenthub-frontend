import api from '../services/api.js';
import { debug } from '../utils/debug.js';

const log = debug('copyBundle');

/*
 * copyBundle — the published site copy the public pages and portals show (backend GET /api/copy/bundle, platformCopy.bundle):
 *   { version, blocks: { [copyKey]: { [fieldPath]: text } }, terms: { assistant: { name, short }, ... } }
 * The frontend's own text is the default; `blocks` only holds what staff changed and published. The last bundle is kept in this
 * browser (localStorage) so a page opens with it at once; a fresh one is fetched on each page load and when the tab comes back
 * after a minute (the backend caches it for 60 s too).
 * Staff preview: a page opened with `?copyPreview=<token>` (Site copy → Preview) gets the drafts instead, and never stores them.
 */

// Round 2 (WP-R2-12): check every 30 s (the backend answers `unchanged` from one small query and caches 20 s), so a publish
// reaches open pages within a minute. The request may take its time (stale-while-revalidate: the page shows the last bundle
// meanwhile) and a failed one is retried after 10 s instead of waiting for the next check.
const REFRESH_MS = 30 * 1000;
const RETRY_MS = 10 * 1000;
const BUNDLE_TIMEOUT_MS = 60 * 1000;
const CACHE_KEY = 'gth:copy-bundle';
const subs = new Set();
let inflight = null;
let fetchedAt = 0;
let retryTimer = null;

/** The product names the code ships with (backend utils/platformCopy.js DEFAULT_TERMS), used until a bundle has arrived. */
export const DEFAULT_TERMS = {
  assistant: { name: 'Career Buddy', short: 'Buddy' },
  platform: { name: 'Ghana Talent Hub', short: 'GTH' },
  community: { name: 'Community', plural: 'Communities' },
  circle: { name: 'My circle' },
  skillsLab: { name: 'Skills Lab' },
  journey: { name: 'Profile journey' },
  wallet: { name: 'Wallet' },
};

export const copyPreviewToken = () => {
  try {
    return new URLSearchParams(window.location.search).get('copyPreview');
  } catch {
    return null;
  }
};

/** True on a page opened by Site copy → Preview (the portals then show their sample data, not a signed-in account). */
export const isCopyPreview = () => Boolean(copyPreviewToken());

const readCache = () => {
  if (isCopyPreview()) return null;
  try {
    const c = JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null');
    return c && typeof c === 'object' ? c : null;
  } catch {
    return null;
  }
};

const cached = typeof window !== 'undefined' ? readCache() : null;
let state = {
  loaded: false,
  version: cached?.version ?? null,
  preview: false,
  blocks: cached?.blocks ?? {},
  terms: cached?.terms ?? {},
};

// Bumped whenever what the pages should show changes (a new bundle, or newly bound data files): useCopyVersion re-renders on it.
let renderTick = 0;
export const getCopyTick = () => renderTick;
const notify = () => {
  renderTick += 1;
  subs.forEach((fn) => fn());
};
/** Re-render the pages (newly bound data files show their published text). */
export const refreshCopyViews = () => notify();

export const loadCopyBundle = ({ force = false } = {}) => {
  if (inflight) return inflight;
  if (!force && state.loaded && Date.now() - fetchedAt < REFRESH_MS) return Promise.resolve(state);
  const token = copyPreviewToken();
  // `since`: the backend answers { unchanged } when nothing was published since the bundle this browser holds.
  const params = token
    ? { preview: token }
    : state.version !== null && state.version !== undefined
      ? { since: state.version }
      : {};
  window.clearTimeout(retryTimer);
  inflight = api
    .get('/copy/bundle', { params, timeout: BUNDLE_TIMEOUT_MS })
    .then((res) => {
      const b = res?.data ?? res;
      fetchedAt = Date.now();
      if (b?.unchanged) {
        if (!state.loaded) state = { ...state, loaded: true };
      } else if (b) {
        state = {
          loaded: true,
          version: b.version ?? null,
          preview: Boolean(b.preview),
          blocks: b.blocks ?? {},
          terms: b.terms ?? {},
        };
        if (!state.preview) {
          try {
            window.localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ version: state.version, blocks: state.blocks, terms: state.terms })
            );
          } catch {
            /* storage full or blocked: the page still works */
          }
        }
        log('loaded', {
          version: state.version,
          preview: state.preview,
          blocks: Object.keys(state.blocks).length,
        });
        notify();
      }
      return state;
    })
    .catch((e) => {
      // The page keeps its own (or the last saved) text when the copy service is unreachable; try again soon.
      log('bundle unavailable, keeping the text on screen', e?.message);
      fetchedAt = Date.now();
      if (typeof window !== 'undefined') {
        retryTimer = window.setTimeout(() => loadCopyBundle({ force: true }), RETRY_MS);
      }
      return state;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
};

function onFocus() {
  loadCopyBundle();
}

// While anything listens: check for newly published copy every minute the tab is visible (a preview never changes, so it doesn't poll).
let timer = null;
const tick = () => {
  if (document.visibilityState === 'visible') loadCopyBundle();
};

export const subscribeCopy = (fn) => {
  subs.add(fn);
  if (subs.size === 1 && typeof window !== 'undefined') {
    window.addEventListener('focus', onFocus);
    if (!isCopyPreview()) timer = window.setInterval(tick, REFRESH_MS);
  }
  return () => {
    subs.delete(fn);
    if (subs.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(timer);
      timer = null;
    }
  };
};

export const getCopyState = () => state;

const TOKEN_RE = /\{([a-z][a-zA-Z0-9]*)(?:\.(name|short|plural))?\}/g;

/** Replace {assistant}, {assistant.short}, {community.plural} with the published product names (other {words} stay). */
export const fillTerms = (text, terms = state.terms) => {
  if (typeof text !== 'string' || !text.includes('{')) return text;
  return text.replace(TOKEN_RE, (all, key, form) => {
    const t = terms?.[key] ?? DEFAULT_TERMS[key];
    if (!t) return all;
    if (form === 'short') return t.short || t.name;
    if (form === 'plural') return t.plural || t.name;
    return t.name;
  });
};
