import { useEffect, useState } from 'react';
import { fetchMyProfile, isLiveProfile } from '../services/profileStages.api.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { debug } from '../utils/debug.js';

const log = debug('useSavedAvatar');

/*
 * useSavedAvatar — the signed-in talent's saved avatar (profile `avatar`: { avatarId, skinTone, hairStyle, accessories }),
 * or null when signed out (demo), not loaded yet, or none saved. One load per session (auth token), shared by every
 * surface that shows the talent's own avatar (sidebar card, header chip, profile hero); AvatarPage calls
 * rememberSavedAvatar after a save so those surfaces update without a reload.
 */
const sessionToken = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.authToken) || '';
  } catch {
    return '';
  }
};

let cache = { token: null, avatar: null, promise: null };
const listeners = new Set();

const usable = (avatar) => (avatar && avatar.avatarId ? avatar : null);

export const rememberSavedAvatar = (avatar) => {
  cache = { token: sessionToken(), avatar: usable(avatar), promise: Promise.resolve() };
  log('remember', cache.avatar ? cache.avatar.avatarId : 'none');
  listeners.forEach((fn) => fn(cache.avatar));
};

const load = () => {
  const token = sessionToken();
  if (cache.token === token && cache.promise) return cache.promise;
  const promise = fetchMyProfile()
    .then((profile) => {
      if (cache.promise !== promise) return;
      cache.avatar = usable(profile?.avatar);
      log('loaded', cache.avatar ? cache.avatar.avatarId : 'none');
      listeners.forEach((fn) => fn(cache.avatar));
    })
    .catch((err) => {
      log.error('load failed:', err?.response?.status || err?.message);
      if (cache.promise === promise) cache = { token: null, avatar: null, promise: null };
    });
  cache = { token, avatar: null, promise };
  return promise;
};

export const useSavedAvatar = ({ enabled = true } = {}) => {
  const live = enabled && isLiveProfile();
  const [avatar, setAvatar] = useState(() =>
    live && cache.token === sessionToken() ? cache.avatar : null
  );
  useEffect(() => {
    if (!live) {
      setAvatar(null);
      return undefined;
    }
    listeners.add(setAvatar);
    load().then(() => {
      if (listeners.has(setAvatar) && cache.token === sessionToken()) setAvatar(cache.avatar);
    });
    return () => {
      listeners.delete(setAvatar);
    };
  }, [live]);
  return avatar;
};

export default useSavedAvatar;
