import api from './api.js';
import { classYearLabel } from '../utils/education.js';
import { debug } from '../utils/debug.js';

const log = debug('parent.api');

/*
 * Parent dashboard API (backend services/parentDashboard.service.js + parentWard.service.js).
 *
 *   GET  /parent/me                                     parent, wards (summaries), counts, recent activity
 *   GET  /parent/wards/:wardId                          ward page: summary, kpis, profile groups, flags, activity, optOut
 *   POST /parent/wards/:wardId/flags                    { fieldKey, severity, note }
 *   POST /parent/wards/:wardId/flags/:flagId/approve
 *   POST /parent/wards/:wardId/flags/:flagId/flag-again { severity, note }
 *   POST /parent/wards/:wardId/flags/:flagId/withdraw   { note? }  the parent takes the flag back
 *   POST /parent-ward/opt-out/code                      { wardEntityId, purpose: opt_out | restore } emails a 6-digit code
 *        errors: OPTOUT_DAILY_LIMIT (429, 5 a day) | OPTOUT_ALREADY_ACTIVE (409) | OPTOUT_CODE_LOCKED (429)
 *   POST /parent-ward/opt-out                           { wardEntityId, reason, reasonCategory, code }
 *   POST /parent-ward/reverse-opt-out                   { wardEntityId, reversedReason?, code }
 *        code errors: OPTOUT_CODE_REQUIRED (403) | OPTOUT_CODE_INVALID (422, triesLeft) | OPTOUT_CODE_EXPIRED (410) |
 *        OPTOUT_CODE_LOCKED (429, 15 minutes after 3 wrong codes)
 *   POST /parent-ward/unlink-ward                       { wardEntityId }
 *   POST /parent/link-with-code                         { code (6 chars), relationship }
 *        errors: CODE_INVALID | CODE_EXPIRED | WARD_ALREADY_LINKED | MAX_WARDS_REACHED
 *   POST /parent/link-code                              (talent) -> { code, expiresAt }
 *
 * Every function returns the unwrapped payload and throws on failure; `parentError` turns a failure
 * into the sentence the screens show.
 */
const unwrap = (res) => (res?.data?.data !== undefined ? res.data.data : res?.data);
const enc = encodeURIComponent;

export const parentError = (err, fallback = 'Something went wrong. Try again.') => {
  const body = err?.response?.data;
  if (body?.errors && typeof body.errors === 'object') {
    const first = Object.values(body.errors)[0];
    if (first) return String(first);
  }
  return body?.message || err?.message || fallback;
};

export const parentErrorCode = (err) =>
  err?.response?.data?.type || err?.response?.data?.code || null;

/*
 * Ward summaries as the screens show them: the class year reads "SHS 2" (the API sends the stored code "shs_2"), and
 * wards who share a first name go by their full name, so tabs / buttons / sentences can tell them apart.
 */
const sameFirst = (a, b) =>
  String(a.firstName || '').toLowerCase() === String(b.firstName || '').toLowerCase();
const tidyWard = (w, all = []) =>
  w && typeof w === 'object'
    ? {
        ...w,
        grade: classYearLabel(w.grade),
        firstName: w.name && all.some((o) => o !== w && sameFirst(o, w)) ? w.name : w.firstName,
      }
    : w;

export const fetchParentMe = async () => {
  const data = unwrap(await api.get('/parent/me'));
  log('me', { wards: data?.wards?.length, toReview: data?.counts?.toReview });
  if (!Array.isArray(data?.wards)) return data;
  return { ...data, wards: data.wards.map((w) => tidyWard(w, data.wards)) };
};

export const fetchParentWard = async (wardId) => {
  const data = unwrap(await api.get(`/parent/wards/${enc(wardId)}`));
  log('ward', { wardId, flags: data?.flags?.length, status: data?.ward?.status });
  if (data?.ward?.grade)
    return { ...data, ward: { ...data.ward, grade: classYearLabel(data.ward.grade) } };
  return data;
};

export const flagWardField = async (wardId, { fieldKey, severity, note }) =>
  unwrap(await api.post(`/parent/wards/${enc(wardId)}/flags`, { fieldKey, severity, note }));

export const approveWardFix = async (wardId, flagId) =>
  unwrap(await api.post(`/parent/wards/${enc(wardId)}/flags/${enc(flagId)}/approve`, {}));

export const flagWardFieldAgain = async (wardId, flagId, { severity, note }) =>
  unwrap(
    await api.post(`/parent/wards/${enc(wardId)}/flags/${enc(flagId)}/flag-again`, {
      severity,
      note,
    })
  );

export const withdrawWardFlag = async (wardId, flagId, { note } = {}) =>
  unwrap(
    await api.post(
      `/parent/wards/${enc(wardId)}/flags/${enc(flagId)}/withdraw`,
      note ? { note } : {}
    )
  );

/** US-7.2-03: email the parent the code that confirms a pause (purpose opt_out) or a restore. */
export const requestOptOutCode = async (wardId, purpose = 'opt_out') =>
  unwrap(await api.post('/parent-ward/opt-out/code', { wardEntityId: wardId, purpose }));

export const optOutWard = async (wardId, { reason, reasonCategory, code }) =>
  unwrap(
    await api.post('/parent-ward/opt-out', { wardEntityId: wardId, reason, reasonCategory, code })
  );

export const restoreWard = async (wardId, { reversedReason, code } = {}) =>
  unwrap(
    await api.post('/parent-ward/reverse-opt-out', {
      wardEntityId: wardId,
      code,
      ...(reversedReason ? { reversedReason } : {}),
    })
  );

export const unlinkWard = async (wardId) =>
  unwrap(await api.post('/parent-ward/unlink-ward', { wardEntityId: wardId }));

export const linkWardWithCode = async ({ code, relationship }) =>
  unwrap(await api.post('/parent/link-with-code', { code, relationship }));

/** Talent side (Settings › Parent or guardian): a fresh 6-character code, valid 24 h. */
export const createParentLinkCode = async () => unwrap(await api.post('/parent/link-code', {}));

// Screen relationship labels -> backend values (the backend has no separate "younger sibling" or
// "aunt / uncle": those are "other").
const RELATIONSHIP_CODES = {
  mother: 'mother',
  father: 'father',
  'legal guardian': 'guardian',
  guardian: 'guardian',
  'older sibling': 'older_sibling',
};
export const toParentRelationship = (label) =>
  RELATIONSHIP_CODES[
    String(label || '')
      .trim()
      .toLowerCase()
  ] || 'other';
