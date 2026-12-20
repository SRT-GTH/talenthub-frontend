import api from './api.js';
import { debug } from '../utils/debug.js';

const log = debug('approvals.api');

/*
 * Approvals (Round 2, ADR-18; backend services/approvals.service.js, /api/admin/approvals, staff only).
 * Requests are created by the action that needs them (a 2-step reset, a security setting change, a suspension asked by
 * a Support Agent, ...); there is no "create" call here. Rows carry no raw payload: summary, subject, reason, rule,
 * history and, for the viewer, canApprove / whyNot / canCancel / canSelfApprove / canRetry.
 *   GET  /admin/approvals?tab=needs_me|asked_by_me|open|decided|decided_alone  -> { tab, rows, total, counts }
 *   GET  /admin/approvals/counts      -> { needsMe, askedByMe, open }
 *   GET  /admin/approvals/policy      -> { actions: { <type>: { label, mode, approverRole, expiryHours, locked, floor, modes } }, loneAdminFallback, ... }
 *   GET  /admin/approvals/:id         -> one row + history + policy
 *   POST /admin/approvals/:id/resolve { decision: approve|reject, note }   (note 10+ characters to reject; "Confirm it's you" first)
 *   POST /admin/approvals/:id/cancel  { reason? }
 *   POST /admin/approvals/:id/self-approve { reason }   (lone admin only)
 *   POST /admin/approvals/:id/retry   (Super Admin, when it couldn't be carried out)
 */

const body = (res) => res?.data ?? res;

export const APPROVAL_TABS = ['needs_me', 'asked_by_me', 'open', 'decided', 'decided_alone'];

export const listApprovalRequests = async ({ tab, actionType, limit = 50, offset = 0 } = {}) => {
  const params = { limit, offset };
  if (tab) params.tab = tab;
  if (actionType) params.actionType = actionType;
  const data = body(await api.get('/admin/approvals', { params }));
  log('list', tab, data?.total);
  return {
    tab: data?.tab ?? tab,
    rows: Array.isArray(data?.rows) ? data.rows : [],
    total: data?.total ?? 0,
    counts: data?.counts ?? { needsMe: 0, askedByMe: 0, open: 0 },
  };
};

export const approvalCounts = async () => body(await api.get('/admin/approvals/counts'));
export const approvalPolicy = async () => body(await api.get('/admin/approvals/policy'));
export const getApprovalRequest = async (id) =>
  body(await api.get(`/admin/approvals/${encodeURIComponent(id)}`));
export const resolveApprovalRequest = async (id, decision, note) =>
  body(
    await api.post(`/admin/approvals/${encodeURIComponent(id)}/resolve`, {
      decision,
      ...(note ? { note } : {}),
    })
  );
export const cancelApprovalRequest = async (id, reason) =>
  body(
    await api.post(`/admin/approvals/${encodeURIComponent(id)}/cancel`, reason ? { reason } : {})
  );
export const selfApproveRequest = async (id, reason) =>
  body(await api.post(`/admin/approvals/${encodeURIComponent(id)}/self-approve`, { reason }));
export const retryApprovalRequest = async (id) =>
  body(await api.post(`/admin/approvals/${encodeURIComponent(id)}/retry`, {}));

/*
 * The "Needs you" number for the nav and the home, cached for 30 s so moving between pages doesn't ask every time.
 * Resolves to null when it can't be read (no badge is drawn then).
 */
let countsCache = { at: 0, value: null, pending: null };
export const cachedApprovalCounts = async ({ fresh = false } = {}) => {
  if (!fresh && countsCache.value && Date.now() - countsCache.at < 30000) return countsCache.value;
  if (countsCache.pending) return countsCache.pending;
  countsCache.pending = approvalCounts()
    .then((v) => {
      countsCache = { at: Date.now(), value: v, pending: null };
      return v;
    })
    .catch((err) => {
      log('counts unavailable', err?.response?.status);
      countsCache = { ...countsCache, pending: null };
      return null;
    });
  return countsCache.pending;
};
export const forgetApprovalCounts = () => {
  countsCache = { at: 0, value: null, pending: null };
};
