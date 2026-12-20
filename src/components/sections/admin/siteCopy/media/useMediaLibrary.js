import { useCallback, useEffect, useRef, useState } from 'react';
import { debug } from '../../../../../utils/debug.js';
import { adminError } from '../../../../../services/admin.api.js';
import {
  archiveMedia,
  listMedia,
  replaceMedia,
  updateMedia,
  uploadMedia,
} from '../../../../../services/siteCopy.api.js';
import { toSectionId } from '../live/copyFormat.js';
import { PORTALS } from '../browse/siteCopyBrowseData.js';

const log = debug('useMediaLibrary');

/*
 * useMediaLibrary (Round 2, WP-R2-12): the Media library on the real backend (srt-backend platformMedia.service.js,
 * /api/admin/media). It lists the library, uploads (POST, the file as a data: URL), edits title / alt text / ticks (PATCH),
 * replaces and archives, and maps each asset to the screen's shape (mediaLibraryData.js):
 *   { id, title, alt, kind, format, src, width, height, bytes, pages, people, consent, decorative, usedIn, archived, addedAt, history }
 * Returns { status: 'loading' | 'ready' | 'error', assets, error, permissions, reload, upload, patch, replace, archive }.
 * Writes throw the backend's message (adminError) so the screen can show it.
 */

const FORMAT = {
  jpeg: 'JPG',
  jpg: 'JPG',
  png: 'PNG',
  gif: 'GIF',
  webp: 'WEBP',
  avif: 'AVIF',
  pdf: 'PDF',
};
const portalLabel = (id) => PORTALS.find((p) => p.id === id)?.label ?? id;

export const fromApiAsset = (a) => {
  const replaced = a.replaced ?? [];
  return {
    id: a.id,
    title: a.title || 'Untitled file',
    alt: a.altText ?? '',
    kind: a.type === 'document' ? 'document' : 'image',
    format: FORMAT[String(a.format ?? '').toLowerCase()] ?? String(a.format ?? '').toUpperCase(),
    src: a.type === 'document' ? null : (a.thumb ?? a.preview ?? null),
    preview: a.preview ?? null,
    width: a.width ?? 0,
    height: a.height ?? 0,
    bytes: a.bytes ?? 0,
    pages: null,
    people: Boolean(a.peopleShown),
    consent: Boolean(a.consentConfirmed),
    decorative: Boolean(a.decorative),
    usedIn: (a.usedIn ?? []).map((u) => ({
      sectionId: toSectionId(u.key),
      label: [portalLabel(u.portal), u.page, u.label].filter(Boolean).join(' › '),
      state: u.state,
    })),
    archived: a.status === 'archived',
    addedAt: a.createdAt ?? null,
    addedBy: '',
    // newest first: each replacement, then the upload
    history: [
      ...replaced.map((r, i) => ({ v: i + 2, kind: 'replaced', by: '', at: r.at })).reverse(),
      { v: 1, kind: 'uploaded', by: '', at: a.createdAt },
    ],
  };
};

/** Screen patch ({ title, alt, decorative, people, consent }) -> API patch. */
const toApiPatch = (patch) => {
  const out = {};
  if (patch.title !== undefined) out.title = patch.title;
  if (patch.alt !== undefined) out.altText = patch.alt;
  if (patch.decorative !== undefined) out.decorative = patch.decorative;
  if (patch.people !== undefined) out.peopleShown = patch.people;
  if (patch.consent !== undefined) out.consentConfirmed = patch.consent;
  return out;
};

/** A write that throws the backend's message. */
const run = async (what, fn) => {
  try {
    return await fn();
  } catch (e) {
    log('failed', what, e?.message);
    throw new Error(adminError(e, `Couldn’t ${what}. Try again.`));
  }
};

export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsDataURL(file);
  });

export const useMediaLibrary = ({ live }) => {
  const [state, setState] = useState({
    status: live ? 'loading' : 'ready',
    assets: [],
    error: null,
    permissions: [],
  });
  const alive = useRef(true);
  // Set on every mount: React StrictMode (dev) runs mount, cleanup, mount again, and a ref left false after that
  // cleanup made every response look like it arrived after unmount, so the screen stayed on "Loading…".
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, status: s.assets.length ? 'ready' : 'loading', error: null }));
    try {
      const res = await listMedia({ limit: 500 });
      if (!alive.current) return;
      log('loaded', res?.total);
      setState({
        status: 'ready',
        assets: (res?.assets ?? []).map(fromApiAsset),
        error: null,
        permissions: res?.permissions ?? [],
      });
    } catch (e) {
      if (!alive.current) return;
      log('load failed', e?.message);
      setState((s) => ({
        ...s,
        status: 'error',
        error: adminError(e, 'Couldn’t load the media library. Try again.'),
      }));
    }
  }, []);

  useEffect(() => {
    if (live) reload();
  }, [live, reload]);

  const put = useCallback(
    (asset) =>
      setState((s) => {
        const has = s.assets.some((x) => x.id === asset.id);
        return {
          ...s,
          assets: has ? s.assets.map((x) => (x.id === asset.id ? asset : x)) : [asset, ...s.assets],
        };
      }),
    []
  );

  /** item: an upload queue item (with its File); values: the describe dialog's { title, alt, decorative, people, consent }. */
  const upload = useCallback(
    (item, values) =>
      run('save the file', async () => {
        const data = await fileToDataUrl(item.file);
        const a = await uploadMedia({
          data,
          title: values.title,
          altText: values.alt || undefined,
          decorative: values.decorative,
          peopleShown: values.people,
          consentConfirmed: values.consent,
        });
        const asset = fromApiAsset(a);
        put(asset);
        return asset;
      }),
    [put]
  );

  const patch = useCallback(
    (id, screenPatch) =>
      run('save the change', async () => {
        const a = await updateMedia(id, toApiPatch(screenPatch));
        const asset = fromApiAsset(a);
        put(asset);
        return asset;
      }),
    [put]
  );

  const replace = useCallback(
    (id, file) =>
      run('replace the file', async () => {
        const a = await replaceMedia(id, await fileToDataUrl(file));
        const asset = fromApiAsset(a);
        put(asset);
        return asset;
      }),
    [put]
  );

  const archive = useCallback(
    (id) =>
      run('archive the file', async () => {
        await archiveMedia(id);
        setState((s) => ({ ...s, assets: s.assets.filter((x) => x.id !== id) }));
      }),
    []
  );

  return { ...state, reload, upload, patch, replace, archive };
};
