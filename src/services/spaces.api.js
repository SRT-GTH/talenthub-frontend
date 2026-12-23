import { useEffect, useSyncExternalStore } from 'react';
import api from './api.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { debug } from '../utils/debug.js';
import { homePathFor, isLoggedIn } from './auth.api.js';
import { clearTalentHomeCache } from './talentHome.api.js';

const log = debug('spaces.api');

/*
 * spaces.api — "Switch space" for an account that holds more than one role (Figma "Parent who is also a talent", PD-02 / TC-02).
 *
 * The backend (users service) keeps one entity per role on the account:
 *   GET  /users/me/entities          -> { entities: [{ entityId, entityType, status, isCurrent, isPrimary }], currentEntity }
 *   PUT  /users/me/entities/switch   { entityId } -> { accessToken, currentEntity: { entityId, entityType } }   (a new token, no new refresh token)
 *   POST /users/me/entities          { entityType } adds a role (talent, parent, guardian; recruiter is not self-added), see wiki/parent-spaces.md
 *
 * A space is what the person sees: 'parent' (parent or guardian entity), 'career' (talent entity), 'recruiter'.
 *
 * switchToSpace(space) calls the switch, stores the new token and the stored profile's entityType / entityId the way the sign-in does
 * (STORAGE_KEYS.authToken, userProfile), clears the in-memory caches of the old role, and returns { home } for the caller to open with a
 * full page load (window.location.assign), so every module-level store starts empty for the new role. While it runs `isSwitchingSpace()`
 * is true: SignInGate and the parent shell do not bounce the person because the token and the page briefly disagree.
 * A failure changes nothing (the token is only stored after a good answer) and sets `error`, which <SpaceSwitchToast> shows.
 */

const SPACE_OF_TYPE = {
  parent: 'parent',
  guardian: 'parent',
  talent: 'career',
  recruiter: 'recruiter',
};
export const spaceOfType = (type) => SPACE_OF_TYPE[String(type || '').toLowerCase()] || null;

// Set when a switch lands, read once by the page it opens (the "You're in My career" banner, the parent-side welcome back).
export const SWITCHED_KEY = 'th:space-switched';

const empty = () => ({ status: 'idle', entities: [], currentType: null, error: null });
let state = { load: empty(), switching: false, error: null };
const listeners = new Set();
const emit = (next) => {
  state = next;
  listeners.forEach((l) => l());
};
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getState = () => state;

export const isSwitchingSpace = () => state.switching;

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.userProfile) || 'null');
  } catch {
    return null;
  }
};

const normalise = (raw) => {
  const d = raw?.data && !raw.entities ? raw.data : raw || {};
  const list = Array.isArray(d.entities) ? d.entities : [];
  const entities = list
    .map((e) => ({
      entityId: String(e.entityId || e.id || ''),
      entityType: String(e.entityType || e.type || '').toLowerCase(),
      status: e.status || 'active',
      isCurrent: Boolean(e.isCurrent),
      isPrimary: Boolean(e.isPrimary),
    }))
    .filter((e) => e.entityId && e.entityType && e.status === 'active');
  const current =
    entities.find((e) => e.isCurrent) ||
    entities.find((e) => e.entityId === String(d.currentEntity?.entityId || d.currentEntity || ''));
  return { entities, currentType: current?.entityType || null };
};

const SWITCH_MESSAGES = {
  ENTITY_NOT_FOUND: 'That space is not available on this account. Nothing was changed.',
  NO_ROLE: 'This account does not have that space yet. Nothing was changed.',
};

const switchFailure = (err) => {
  const code = err?.response?.data?.code || err?.code;
  if (SWITCH_MESSAGES[code]) return SWITCH_MESSAGES[code];
  if (!err?.response)
    return 'We could not reach Ghana Talent Hub to switch space. Check your connection and try again. You are still where you were.';
  if (err.response.status === 401 || err.response.status === 403)
    return 'Your session cannot switch space right now. Sign in again and try once more.';
  return 'We could not switch space. You are still where you were, so please try again in a moment.';
};

/** GET /users/me/entities into the store. Never throws; a failure leaves `status: 'error'` (the switch is then not offered). */
export const loadSpaces = async (force = false) => {
  if (!isLoggedIn()) return;
  if (!force && ['loading', 'ready'].includes(state.load.status)) return;
  emit({ ...state, load: { ...state.load, status: 'loading' } });
  try {
    const { data } = await api.get('/users/me/entities');
    emit({ ...state, load: { status: 'ready', ...normalise(data), error: null } });
  } catch (err) {
    log('entities failed', err?.response?.status);
    emit({ ...state, load: { ...empty(), status: 'error', error: err } });
  }
};

export const resetSpaces = () => emit({ load: empty(), switching: false, error: null });
export const clearSpaceError = () => state.error && emit({ ...state, error: null });

/**
 * Switch to `space` ('parent' | 'career' | 'recruiter'). Resolves { home } (open it with a full load); rejects with an Error whose
 * message is the line to show (it is also put in the store for <SpaceSwitchToast>). Calling it twice at once runs one switch.
 */
export const switchToSpace = async (space) => {
  if (state.switching) return new Promise(() => {});
  if (state.load.status !== 'ready') await loadSpaces(true);
  const target = state.load.entities.find((e) => spaceOfType(e.entityType) === space);
  const fail = (message) => {
    emit({ ...state, switching: false, error: message });
    throw new Error(message);
  };
  if (!target) return fail(SWITCH_MESSAGES.NO_ROLE);
  emit({ ...state, switching: true, error: null });
  let body;
  try {
    ({ data: body } = await api.put('/users/me/entities/switch', { entityId: target.entityId }));
  } catch (err) {
    return fail(switchFailure(err));
  }
  const d = body?.data && !body.accessToken ? body.data : body || {};
  if (!d.accessToken) return fail(switchFailure(null));
  // Only now, with a good answer: the new token, and the stored profile so every reader of it agrees on the role.
  localStorage.setItem(STORAGE_KEYS.authToken, d.accessToken);
  const entityType = String(d.currentEntity?.entityType || target.entityType).toLowerCase();
  const user = { ...(storedUser() || {}), entityType, entityId: target.entityId };
  user.currentEntityId = target.entityId;
  localStorage.setItem(STORAGE_KEYS.userProfile, JSON.stringify(user));
  clearTalentHomeCache();
  try {
    sessionStorage.setItem(SWITCHED_KEY, space);
  } catch {
    // private mode: the banner is only a courtesy
  }
  log('switched to', entityType);
  return { home: homePathFor(user), entityType };
};

/** Open the page `switchToSpace` returned: a full load, so nothing of the old role stays in memory. */
export const openSpaceHome = (home) => window.location.assign(home);

/** One call for the buttons: switch, then open the new home. Errors are already in the store (the toast shows them). */
export const goToSpace = async (space) => {
  try {
    const { home } = await switchToSpace(space);
    openSpaceHome(home);
  } catch {
    // shown by <SpaceSwitchToast>; the person stays where they are
  }
};

/** The space the last switch went TO ('parent' | 'career' | 'recruiter'), or null: the page it opened shows its "You're in …" banner while this is set. */
export const peekSwitchedTo = () => {
  try {
    return sessionStorage.getItem(SWITCHED_KEY) || null;
  } catch {
    return null;
  }
};

export const clearSwitchedTo = () => {
  try {
    sessionStorage.removeItem(SWITCHED_KEY);
  } catch {
    // nothing stored
  }
};

/**
 * What this account holds, for the switch controls. `live` is false for design frames / demos (callers keep their samples).
 * hasBoth = a parent / guardian role AND a talent role; careerAndRecruiter = a talent role AND a recruiter role.
 */
export const useSpaces = ({ live = true } = {}) => {
  const s = useSyncExternalStore(subscribe, getState, getState);
  const on = live && isLoggedIn();
  useEffect(() => {
    if (on && s.load.status === 'idle') loadSpaces();
  }, [on, s.load.status]);
  const types = new Set(s.load.entities.map((e) => spaceOfType(e.entityType)));
  const ready = on && s.load.status === 'ready';
  return {
    ready,
    spaces: ready ? [...types] : [],
    hasParent: ready && types.has('parent'),
    hasCareer: ready && types.has('career'),
    hasRecruiter: ready && types.has('recruiter'),
    hasBoth: ready && types.has('parent') && types.has('career'),
    careerAndRecruiter: ready && types.has('career') && types.has('recruiter'),
    current: s.load.currentType ? spaceOfType(s.load.currentType) : null,
    switching: s.switching,
    error: s.error,
    switchTo: goToSpace,
  };
};
