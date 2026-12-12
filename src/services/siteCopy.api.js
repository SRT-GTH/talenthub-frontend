import api from './api.js';

/*
 * Site copy / Product names API (backend: srt-backend services/platformCopy.service.js, routes /api/admin/copy/*).
 * Permissions are checked by the backend per action (copy.read / copy.edit / copy.publish / copy.publishTerms) from the staff
 * account's entityType; every list answer carries `permissions` for the signed-in staff member.
 * Keys are backend copy keys (`public.home.howItWorks`), not the screen ids (`public.home.how-it-works`): see live/copyFormat.js.
 */
const body = (res) => res?.data ?? res;
const k = (key) => encodeURIComponent(key);

// ── Sections (copy blocks) ───────────────────────────────────────────────────
// Round 2 (WP-R2-12): the all-sections list may take longer than the default 15 s on a slow link; it is not cut off.
const LIST_TIMEOUT_MS = 60_000;

export const listCopyBlocks = async (params = {}) =>
  body(await api.get('/admin/copy/blocks', { params, timeout: LIST_TIMEOUT_MS }));
export const getCopyBlock = async (key) => body(await api.get(`/admin/copy/blocks/${k(key)}`));
/** fields: { [path]: value | null } (null = back to the original). */
export const saveCopyDraft = async (key, fields, baseVersion) =>
  body(
    await api.put(`/admin/copy/blocks/${k(key)}/draft`, {
      fields,
      ...(baseVersion !== undefined ? { baseVersion } : {}),
    })
  );
export const discardCopyDraft = async (key) =>
  body(await api.post(`/admin/copy/blocks/${k(key)}/discard`, {}));
export const publishCopyBlock = async (key, reason) =>
  body(await api.post(`/admin/copy/blocks/${k(key)}/publish`, { reason }));
export const copyBlockHistory = async (key) =>
  body(await api.get(`/admin/copy/blocks/${k(key)}/history`));
/** version 0 = the original text from the design (backend audits it COPY_RESTORED). */
export const restoreCopyBlock = async (key, version, reason) =>
  body(await api.post(`/admin/copy/blocks/${k(key)}/restore`, { version, reason }));

// ── Product names (terms) ────────────────────────────────────────────────────
export const listCopyTerms = async () => body(await api.get('/admin/copy/terms'));
export const saveTermDraft = async (key, forms) =>
  body(await api.put(`/admin/copy/terms/${k(key)}/draft`, { forms }));
export const discardTermDrafts = async () => body(await api.post('/admin/copy/terms/discard', {}));
/** Publishes EVERY saved name draft at once (backend rule). */
export const publishTerms = async (reason) =>
  body(await api.post('/admin/copy/terms/publish', { reason }));

// ── Preview and manifest ─────────────────────────────────────────────────────
export const copyPreviewToken = async () => body(await api.post('/admin/copy/preview-token', {}));
/** Super admin / release pipeline only: upsert the editable sections the frontend knows about. */
export const syncCopyManifest = async (blocks, { retireMissing = false } = {}) =>
  body(await api.post('/admin/copy/manifest', { blocks, retireMissing }));

// Round 2: WP-R2-12 ── Media library (backend platformMedia.service.js, /api/admin/media) ─────────────────────
// Files go as base64 (data: URL) in JSON; images up to 8 MB, PDFs up to 10 MB. Uploads get a longer timeout.
const UPLOAD_TIMEOUT_MS = 120_000;
/** { assets: [...], total, permissions }. params: { q, type: 'image'|'document', filter: 'all'|'unused'|'needsAlt'|'needsConsent'|'archived' } */
export const listMedia = async (params = {}) =>
  body(await api.get('/admin/media', { params, timeout: LIST_TIMEOUT_MS }));
export const getMedia = async (id) => body(await api.get(`/admin/media/${k(id)}`));
/** { data (data: URL or base64), title, altText, decorative, peopleShown, consentConfirmed } */
export const uploadMedia = async (payload) =>
  body(await api.post('/admin/media', payload, { timeout: UPLOAD_TIMEOUT_MS }));
export const updateMedia = async (id, patch) =>
  body(await api.patch(`/admin/media/${k(id)}`, patch));
export const replaceMedia = async (id, data) =>
  body(await api.post(`/admin/media/${k(id)}/replace`, { data }, { timeout: UPLOAD_TIMEOUT_MS }));
export const archiveMedia = async (id) => body(await api.post(`/admin/media/${k(id)}/archive`, {}));
