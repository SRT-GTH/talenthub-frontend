import axios from 'axios';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { debug } from '../utils/debug.js';
import { perfRequest, perfResponse } from '../utils/perf.js';
import { requestStepUp } from './stepUpBridge.js';
import { isLeavingPage, sessionEnded, sessionEndReasonOf } from './sessionEnd.js';
import {
  RECRUITER_ONBOARDING_BASE,
  recruiterResumePath,
} from '../components/shared/recruiterOnboardingSteps.js';

const log = debug('api');

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';
log('baseURL:', baseURL);

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// Request: attach auth token if present.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.authToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  log('→', config.method?.toUpperCase(), config.url);
  return perfRequest(config); // no-op unless ?perf=1
});

// Response: log, and renew an expired access token once with the stored refresh
// token (POST /auth/refresh-token -> { accessToken }), then retry the request.
// Calls that fail together share one refresh. If the server refuses the refresh
// the session is over: the browser is cleared, the original 401 is passed on and
// one `gth:session-ended` event (services/sessionEnd.js) sends the open page to
// sign in (SignInGate), so no screen is drawn from the ended session. A refresh
// that fails on the network or a server error keeps the session (next call retries).
const NO_REFRESH = [
  '/auth/login',
  '/auth/verify-otp',
  '/auth/resend-otp',
  '/auth/refresh-token',
  '/auth/register',
];
let refreshing = null;

const refreshAccessToken = () => {
  if (!refreshing) {
    const refreshToken = localStorage.getItem(STORAGE_KEYS.refreshToken);
    const started = (
      refreshToken
        ? axios.post(`${baseURL}/auth/refresh-token`, { refreshToken }, { timeout: 15_000 })
        : Promise.reject(new Error('No refresh token'))
    )
      .then(({ data }) => {
        const token = data?.accessToken || data?.data?.accessToken;
        if (!token) throw new Error('No access token in refresh response');
        localStorage.setItem(STORAGE_KEYS.authToken, token);
        log('access token renewed');
        return token;
      })
      .catch((err) => {
        const status = err?.response?.status;
        // Refused by the server (or nothing to renew with): the session is over.
        if (!refreshToken || status === 400 || status === 401 || status === 403) {
          log.error('refresh refused; session over:', status || err?.message);
          localStorage.removeItem(STORAGE_KEYS.authToken);
          localStorage.removeItem(STORAGE_KEYS.refreshToken);
          err.sessionOver = true;
        } else {
          log.error('refresh failed; session kept:', status || err?.message);
        }
        throw err;
      })
      .finally(() => {
        if (refreshing === started) refreshing = null;
      });
    refreshing = started;
  }
  return refreshing;
};

/* The access token a request was sent with ('' for a signed-out call). */
const bearerOf = (config) => {
  const h = config?.headers;
  const value = (typeof h?.get === 'function' ? h.get('Authorization') : null) || h?.Authorization;
  return String(value || '').replace(/^Bearer\s+/i, '');
};

/**
 * The access token for a call made outside axios (Career Buddy's agent uses fetch), renewed first
 * when it expires within a minute. 2026-10-25: the agent now checks this token on every turn.
 * Never throws: with no usable token it returns what is stored (or '') and the call goes ahead.
 */
export const freshAccessToken = async () => {
  const token = localStorage.getItem(STORAGE_KEYS.authToken) || '';
  try {
    const part = token.split('.')[1];
    const { exp } = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    if (
      typeof exp === 'number' &&
      exp * 1000 - Date.now() < 60_000 &&
      localStorage.getItem(STORAGE_KEYS.refreshToken)
    ) {
      return await refreshAccessToken();
    }
  } catch (err) {
    // not a JWT, or the refresh failed: use what is stored (nothing, when the server ended the session)
    if (err?.sessionOver) sessionEnded(sessionEndReasonOf(err), token);
  }
  return localStorage.getItem(STORAGE_KEYS.authToken) || token;
};

api.interceptors.response.use(
  (response) => {
    log('←', response.status, response.config.url);
    perfResponse(response);
    return response;
  },
  async (error) => {
    const { config, response } = error;
    const url = config?.url || '';
    const canRefresh =
      response?.status === 401 &&
      config &&
      !config._retried &&
      !NO_REFRESH.some((p) => url.includes(p)) &&
      Boolean(localStorage.getItem(STORAGE_KEYS.refreshToken));
    perfResponse(error, true, { retrying: canRefresh });
    if (canRefresh) {
      try {
        const token = await refreshAccessToken();
        config._retried = true;
        config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
        return api(config);
      } catch (refreshErr) {
        // fall through with the original 401
        perfResponse(error, true, { counted: true });
        if (refreshErr?.sessionOver) sessionEnded(sessionEndReasonOf(refreshErr), bearerOf(config));
      }
    } else if (
      response?.status === 401 &&
      bearerOf(config) &&
      !NO_REFRESH.some((p) => url.includes(p))
    ) {
      // A signed-in call refused with nothing left to renew it with (another call already ended the session, or the
      // renewed token was refused too).
      sessionEnded('expired', bearerOf(config));
    }
    // Suspended (or paused by a parent) while signed in: the session is over too.
    if (
      response?.status === 403 &&
      response?.data?.type === 'ACCOUNT_SUSPENDED' &&
      bearerOf(config) &&
      !NO_REFRESH.some((p) => url.includes(p))
    ) {
      sessionEnded(sessionEndReasonOf(error), bearerOf(config));
    }
    // The session ended and the page is being replaced by the sign-in page: leave the call unanswered, so the screen
    // doesn't re-render without a session (it would draw its signed-out sample until the page unloads).
    if (isLeavingPage()) return new Promise(() => {});
    // "Confirm it's you" (backend MFA Phase 3): a sensitive request needs a recent proof on this session. The sheet
    // (StepUpSheet) asks for it over the current page; once confirmed the same request is sent again, once.
    if (
      response?.status === 403 &&
      response?.data?.type === 'STEP_UP_REQUIRED' &&
      config &&
      !config._stepUp
    ) {
      const ok = await requestStepUp(response.data.data || {});
      if (ok) {
        config._stepUp = true;
        log('step-up done: retrying', url);
        return api(config);
      }
      // Cancelled: pages that show the server's message get plain words instead of "Forbidden".
      response.data.message =
        'Confirm it’s you to continue: try again and enter your code or password.';
    }
    // 2-step gate (backend MFA Phase 2): this account must use 2-step verification, its grace period is over and this
    // sign-in didn't use it. Only the 2-step page works now, so go there (once; the page itself only calls /security/mfa*).
    if (response?.status === 403 && response?.data?.type === 'MFA_ENROLMENT_REQUIRED') {
      const here = window.location.pathname;
      if (!here.startsWith('/security/2-step')) {
        const q = new URLSearchParams({ required: '1', next: `${here}${window.location.search}` });
        log('2-step required: going to the set-up page');
        window.location.assign(`/security/2-step?${q}`);
      }
    }
    // A recruiter who has not finished onboarding (Terms not accepted) is refused talent search, talent profiles and
    // invites (403 ONBOARDING_INCOMPLETE). That is not an error to show: take them to the step they stopped at. The
    // call stays unanswered while the page changes, like a session that ended.
    if (
      response?.status === 403 &&
      response?.data?.type === 'ONBOARDING_INCOMPLETE' &&
      url.includes('/search/talents') &&
      !window.location.pathname.startsWith(RECRUITER_ONBOARDING_BASE)
    ) {
      let onboarding = null;
      try {
        const res = await api.get('/recruiter/onboarding');
        onboarding = res?.data?.onboarding || res?.data?.data?.onboarding || null;
      } catch (err) {
        log('onboarding state not read, resuming at review', err?.response?.status);
      }
      const to = recruiterResumePath(onboarding);
      log('recruiter onboarding incomplete: resuming at', to);
      window.location.assign(to);
      return new Promise(() => {});
    }
    // Round 2 (staff console, SS-08): a staff session that didn't sign in with 2-step can't use this area. Pages show
    // the server's plain words (and the "Set up 2-step" card, AdminLoadNotice) instead of "Forbidden".
    if (response?.status === 403 && response?.data?.type === 'TWO_STEP_REQUIRED_FOR_AREA') {
      response.data.message =
        response.data.data?.message || 'Set up 2-step verification to use this.';
    }
    log.error('×', response?.status, url, error.message);
    return Promise.reject(error);
  }
);

export default api;
