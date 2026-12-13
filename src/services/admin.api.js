import api from './api.js';
import { debug } from '../utils/debug.js';

const log = debug('admin.api');

/*
 * Platform Admin API (backend: srt-backend api.service.js, /api/admin/*).
 * Role gates live inside each backend action (ctx.meta.user.entityType):
 *   super_admin (SA) > senior_admin (SNA) > support_agent (AG) > content_moderator (CM).
 * Responses are returned as-is (no envelope). List endpoints answer { records, total, limit, offset }.
 * Note: accounts/staff `total` is the page length, not the true count (backend bug).
 * Ids are Mongo ObjectIds; docs carry `_id` or `id`, so use docId().
 */

export const docId = (doc) => String(doc?._id || doc?.id || '');

const body = (res) => res?.data ?? res;
const get = async (url, params) => body(await api.get(url, { params }));
const post = async (url, data) => body(await api.post(url, data));
const patch = async (url, data) => body(await api.patch(url, data));
const del = async (url) => body(await api.delete(url));
const put = async (url, data) => body(await api.put(url, data));

/** Error message from an axios error (backend sends { message, code, type } or { errors }). */
export const adminError = (err, fallback = 'Something went wrong. Try again.') => {
  const d = err?.response?.data;
  if (d?.errors && typeof d.errors === 'object') {
    const first = Object.values(d.errors)[0];
    if (first) return String(first);
  }
  const msg = d?.message || err?.message || fallback;
  log('error', err?.response?.status, d?.type || d?.code, msg);
  return msg;
};
export const adminErrorType = (err) =>
  err?.response?.data?.type || err?.response?.data?.data?.code || null;
export const adminStatus = (err) => err?.response?.status || 0;

const clean = (o) =>
  Object.fromEntries(
    Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );

// ── Staff (SA writes; SA + SNA read) ─────────────────────────────────────────
export const listStaff = (p = {}) => get('/admin/staff', clean({ limit: 50, offset: 0, ...p }));
export const getStaff = (id) => get(`/admin/staff/${id}`);
export const createStaff = (p) => post('/admin/staff', clean(p));
export const updateStaff = (id, p) => patch(`/admin/staff/${id}`, clean(p));
export const deactivateStaff = (id, reason) => post(`/admin/staff/${id}/deactivate`, { reason });
// Round 2: staff console: every staff access change carries a reason (10+). Create, a role that isn't lower and
// reactivate may answer 202 { status: 'pending_approval', pendingApproval } (a second Super Admin approves in Approvals).
export const reactivateStaff = (id, reason) =>
  post(`/admin/staff/${id}/reactivate`, clean({ reason }));

// ── Accounts (SA, SNA, AG) ───────────────────────────────────────────────────
export const searchAccounts = (p = {}) =>
  get('/admin/accounts', clean({ limit: 50, offset: 0, ...p }));
export const viewAccount = (id) => get(`/admin/accounts/${id}`);
// Round 2: staff console: an under-18 account answers a summary ({ summaryOnly, needsReason }); its full record needs a
// case reason (and an optional open support case, SUP-…) and "Confirm it's you". Answers the full record.
export const openMinorRecord = (id, { reason, caseRef }) =>
  post(`/admin/accounts/${id}/open-record`, clean({ reason, caseRef }));
export const accountActivity = (entityId, p = {}) =>
  get(`/audit/entity/${entityId}`, clean({ limit: 20, ...p }));

// ── Lifecycle ────────────────────────────────────────────────────────────────
export const suspendAccount = (id, { reason, suspendUntil = null, silent = false }) =>
  post(`/admin/lifecycle/${id}/suspend`, { reason, suspendUntil, silent });
export const unsuspendAccount = (id, reason) =>
  post(`/admin/lifecycle/${id}/unsuspend`, clean({ reason }));
export const deleteAccount = (id, reason) => post(`/admin/lifecycle/${id}/delete`, { reason });
export const cancelDeleteAccount = (id, reason) =>
  post(`/admin/lifecycle/${id}/cancel-delete`, { reason });
export const mergeAccounts = (primaryAccountId, secondaryAccountId, reason) =>
  post('/admin/lifecycle/merge', { primaryAccountId, secondaryAccountId, reason });
export const overrideField = (id, { fieldName, newValue, reason, silent = false }) =>
  post(`/admin/lifecycle/${id}/override`, { fieldName, newValue, reason, silent });
export const reverseOverride = (id, overrideIndex, reason) =>
  post(`/admin/lifecycle/${id}/reverse-override`, { overrideIndex, reason });

// ── Approvals ────────────────────────────────────────────────────────────────
// Round 2: R2-A (ADR-18): the approvals calls live in services/approvals.api.js (list by tab, counts, policy, decide, cancel,
// self-approve, retry). The old { decision, reason } resolve and the raw-payload list are gone.

// ── Moderation (SA, SNA, CM) ─────────────────────────────────────────────────
export const flagQueue = (p = {}) =>
  get('/admin/moderation/flags', clean({ limit: 50, offset: 0, ...p }));
export const resolveFlag = (flagId, { action, reason, warnAuthor = false }) =>
  post(`/admin/moderation/flags/${flagId}/resolve`, { action, reason, warnAuthor });
export const escalateFlag = (
  flagId,
  { escalationReason, escalationSeverity = 'normal', escalationNotes }
) =>
  post(
    `/admin/moderation/flags/${flagId}/escalate`,
    clean({ escalationReason, escalationSeverity, escalationNotes })
  );
export const restoreFlag = (flagId, reason) =>
  post(`/admin/moderation/flags/${flagId}/restore`, { reason });
export const proactiveRemove = (p) => post('/admin/moderation/remove', p);
export const postQueue = (p = {}) =>
  get('/admin/moderation/posts', clean({ limit: 50, offset: 0, ...p }));
// Posts held by the pre-publish check (oldest first) and the moderator's decision on one.
export const pendingPosts = (p = {}) =>
  get('/admin/moderation/posts/pending', clean({ limit: 50, offset: 0, ...p }));
// updatedAt: the version the moderator read; the backend answers 409 if the post changed since.
export const reviewPost = (postId, decision, reason, updatedAt) =>
  post(`/admin/moderation/posts/${postId}/review`, clean({ decision, reason, updatedAt }));
export const reclassifyPost = (postId, newTag, reason) =>
  post(`/admin/moderation/posts/${postId}/reclassify`, clean({ newTag, reason }));
export const issueWarning = (p) => post('/admin/moderation/warnings', clean(p));

// ── Club proposals (read: SA, SNA, CM; decide: SA, SNA) ──────────────────────
// { records[{ id, name, about, topic, joinPolicy, ageRating, regions, rules, status, reason, submittedAt, founder: { name } }],
//   total, clubRequests[{ term, asked, lastAt }] }   status: proposed (default) | needs_change | rejected | waiting_moderator | active
export const clubProposals = (p = {}) => get('/admin/communities', clean({ limit: 100, ...p }));
// decision: approve | needs_change | reject (the last two need a reason the founder reads); ageRating only with approve.
export const decideClubProposal = (communityId, decision, reason, ageRating) =>
  post(`/admin/communities/${communityId}/decision`, clean({ decision, reason, ageRating }));

// ── Reports (generate: all staff, scoped by type; realtime: SA, SNA) ─────────
export const generateReport = (reportType, p = {}) =>
  post('/admin/reports/generate', clean({ reportType, ...p }));
export const exportReport = (reportType, p = {}) =>
  post('/admin/reports/export', clean({ reportType, ...p }));
export const reportStatus = (id) => get(`/admin/reports/${id}/status`);
export const realtime = () => get('/admin/reports/realtime');
/** Live ops: people online, regions, activity, sign-ups vs usual, errors, response times, flags, alerts. */
export const liveOpsSnapshot = () => get('/admin/live-ops/snapshot');

// Settings › Overview / Security / Accessibility figures (read only)
export const insightsOverview = () => get('/admin/insights/overview');
export const insightsSecurity = (p = {}) => get('/admin/insights/security', clean(p));
export const insightsAccessibility = () => get('/admin/insights/accessibility');

// Verification: recruiter KYB and affiliation requests
export const verifQueue = (p = {}) => get('/admin/verification/queue', clean(p));
export const verifGet = (id, kind) => get(`/admin/verification/${id}`, clean({ kind }));
export const verifDecide = (id, body) => post(`/admin/verification/${id}/decide`, body);
export const verifAsk = (id, body) => post(`/admin/verification/${id}/ask`, body);

// ── Comms ────────────────────────────────────────────────────────────────────
export const listTemplates = (p = {}) =>
  get('/admin/comms/templates', clean({ limit: 100, offset: 0, ...p }));
export const createTemplate = (p) => post('/admin/comms/templates', clean(p));
export const updateTemplate = (id, p) => patch(`/admin/comms/templates/${id}`, clean(p));
export const deleteTemplate = (id) => del(`/admin/comms/templates/${id}`);
export const sendDirect = (p) => post('/admin/comms/send-direct', clean(p));
export const sendBulk = (p) => post('/admin/comms/send-bulk', p);
export const bulkStatus = (jobId) => get(`/admin/comms/bulk/${jobId}/status`);

// ── Platform config (SA) ─────────────────────────────────────────────────────
export const listConfig = (p = {}) => get('/admin/config', clean(p));
export const updateConfig = (key, value, reason) =>
  patch(`/admin/config/${encodeURIComponent(key)}`, { value, reason });
export const toggleFlag = (key, enabled, reason) =>
  post(`/admin/config/flags/${encodeURIComponent(key)}/toggle`, { enabled, reason });
export const configHistory = (key) => get(`/admin/config/${encodeURIComponent(key)}/history`);
// ── Platform values (platformEnum; SA) ───────────────────────────────────────
/** Every enum value in the database (active and inactive) + a summary per list: { domains, values }. */
export const listPlatformValues = () => get('/platform-enums/all');
/** Add a custom global value (registering a deactivated key turns it back on). */
export const registerPlatformValue = (p) =>
  post('/platform-enums/register', clean({ scope: 'global', ...p }));
export const deactivatePlatformValue = (id) =>
  put(`/platform-enums/${encodeURIComponent(id)}/deactivate`, {});
/** Allowlisted settings any signed-in account can read (e.g. onboarding.bulk_roster_template). */
export const getPublicConfig = (key) => get(`/config/public/${encodeURIComponent(key)}`);

// ── Audit (SA raw, SNA masked) ───────────────────────────────────────────────
export const searchAudit = (p = {}) =>
  get('/admin/audit/search', clean({ limit: 50, offset: 0, ...p }));
export const exportAudit = (p = {}) =>
  post('/admin/audit/export', clean({ exportFormat: 'csv', ...p }));

// ── RBAC: roles, permissions, scopes, assignments (/api/rbac; Super Admin) ─────────────────────────
const arr = (d, ...keys) =>
  Array.isArray(d) ? d : (keys.map((k) => d?.[k]).find(Array.isArray) ?? []);
export const rbacRoles = async () => arr(await get('/rbac/roles'), 'roles', 'data', 'rows');
export const rbacCreateRole = (p) => post('/rbac/roles', clean(p));
export const rbacUpdateRole = (id, p) => api.put(`/rbac/roles/${id}`, clean(p)).then(body);
export const rbacDeleteRole = (id, force = false) =>
  api.delete(`/rbac/roles/${id}`, { params: force ? { force: true } : {} }).then(body);
// A role's permissions (optionally one group: { scopeLevel, serviceName, modelName }, or one scope: { scopeId }).
export const rbacRolePermissions = async (roleId, filter = {}) =>
  arr(await get(`/rbac/roles/${roleId}/permissions`, filter), 'permissions', 'data');
// { total, groups: [{ scopeLevel, serviceName, modelName, count }] } — counted on the server (Administrator holds ~12k).
export const rbacRolePermissionSummary = (roleId) =>
  get(`/rbac/roles/${roleId}/permissions`, { summary: true });
export const rbacRoleHolders = async (roleId) =>
  arr(await get(`/rbac/roles/${roleId}/entities`), 'entities', 'data');
export const rbacAssignPermission = (roleId, permissionId) =>
  post(`/rbac/roles/${roleId}/permissions`, { permissionId });
export const rbacRemovePermission = (roleId, permissionId) =>
  del(`/rbac/roles/${roleId}/permissions/${permissionId}`);
export const rbacScopes = async (p = {}) =>
  arr(await get('/rbac/scopes', clean(p)), 'scopes', 'data');
export const rbacScopePermissions = async (scopeId) =>
  arr(await get(`/rbac/scopes/${scopeId}/permissions`), 'permissions', 'data');
export const rbacEntityRoles = (entityId) => get(`/rbac/entities/${entityId}/roles`);
export const rbacAssignRole = (entityId, roleId, expiresAt) =>
  post(`/rbac/entities/${entityId}/roles`, clean({ roleId, expiresAt }));
export const rbacRemoveRole = (entityId, roleId, removedBy) =>
  api.delete(`/rbac/entities/${entityId}/roles/${roleId}`, { data: { removedBy } }).then(body);
export const rbacStats = () => get('/rbac/stats');
export const rbacClearRoleCache = (roleId) => post(`/rbac/cache/role/${roleId}`, {});
/** Create an account (entity) type; name is a lowercase code such as career_counsellor. Super Admin. */
export const rbacCreateEntityType = (p) => post('/rbac/entity-types', clean(p));
export const rbacEntityTypes = async () =>
  arr(
    await get('/rbac/entity-types/with-default-roles').catch(() => get('/rbac/entity-types')),
    'entityTypes',
    'data',
    'types'
  );
export const rbacSetDefaultRole = (entityTypeId, roleId) =>
  post(`/rbac/entity-types/${entityTypeId}/default-role`, { roleId });

// ── Role groups (platform enums; Super / Senior Admin) ──────────────────────────────────────────────
export const enumList = async (domain) =>
  arr(await get('/platform-enums', { domain }), 'records', 'data', 'values');
export const enumRegister = (p) =>
  post('/platform-enums/register', clean({ scope: 'global', ...p }));
export const enumDeactivate = (id) => api.put(`/platform-enums/${id}/deactivate`, {}).then(body);
/** Edit label / description / order / settings (metadata merges one level). Built-in values can be edited too. */
export const enumUpdate = (id, p) => patch(`/platform-enums/${id}`, p);

// ── Organisations (/api/organizations) ─────────────────────────────────────────────────────────────────
export const orgList = async () => arr(await get('/organizations'), 'organizations', 'data');
/** Staff list: every organisation in any status. Filters: type, status, platformTenantId, q. Returns { rows, total }. */
export const orgAdminList = (p = {}) =>
  get('/organizations/admin/all', clean({ limit: 200, ...p }));
/** Create an organisation. A platform tenant (type platform_tenant, e.g. NTH) is Super Admin only. */
export const orgCreate = (p) => post('/organizations/create', clean(p));
export const orgTypes = async () =>
  arr(await get('/organization-types'), 'types', 'data', 'organizationTypes', 'records');
export const orgGet = (uid) => get(`/organizations/${encodeURIComponent(uid)}`);
export const orgUpdate = (p) => api.put('/organizations/update', clean(p)).then(body);
export const orgAddAdmin = (organizationId, entityId) =>
  post('/organizations/add-admin', { organizationId, entityId });
export const orgRemoveAdmin = (organizationId, entityId) =>
  api.delete('/organizations/remove-admin', { data: { organizationId, entityId } }).then(body);
/** An institution's student data mode (ADR-14): {platform, override, mode, source, setAt, setByName, reason, history}. Super / Senior Admin. */
export const institutionDataMode = (orgId) => get(`/admin/institution-data/${orgId}`);
/** mode: aggregate | identifiable | platform (follow the platform default). The reason is logged. */
export const setInstitutionDataMode = (orgId, mode, reason) =>
  put(`/admin/institution-data/${orgId}`, { mode, reason });
export const orgMembers = async (entityId) =>
  arr(await get(`/links/entity/${entityId}`), 'links', 'data', 'records');

// ── System notification templates (/api/templates) and notification-type mappings (/api/notifications) ─────────
export const sysTplList = (p = {}) => get('/templates', clean({ limit: 200, ...p }));
export const sysTplGet = (id) => get(`/templates/${id}`);
/** Editable: description, subject, body, htmlBody, variables, isActive, notificationTypes, priority. Staff edits need a reason. */
export const sysTplUpdate = (id, p) => api.put(`/templates/${id}`, p).then(body);
export const sysTplPreview = (id, sampleVariables) =>
  post(`/templates/${id}/preview`, clean({ sampleVariables }));
/** Sends to the signed-in staff member's own address only (enforced by the server). */
// A real send (SMTP plus embedded images) can take well over the default 15 s request timeout.
export const sysTplTestSend = (id, variables = {}) =>
  api.post(`/templates/${id}/test-send`, { variables }, { timeout: 60000 }).then(body);
export const sysTplStats = () => get('/templates/stats/overview');
export const notifTypes = () => get('/notifications/notification-types');
export const notifCoverage = () => get('/notifications/template-coverage');
export const notifMappings = () => get('/notifications/template-mappings');
export const notifRefreshMappings = () => post('/notifications/refresh-mappings', {});

// ── Reference data (/api/admin/catalog; Senior / Super Admin, every change needs a reason) ─────────────
export const catCategories = () => get('/admin/catalog/categories');
export const catCurrencies = () => get('/admin/catalog/currencies');
export const catCreateCurrency = (p) => post('/admin/catalog/currencies', clean(p));
export const catSetCurrencyRate = (code, p) =>
  api.put(`/admin/catalog/currencies/${code}/rate`, p).then(body);
export const catSetCurrencyActive = (code, isActive, reason) =>
  api.put(`/admin/catalog/currencies/${code}/active`, { isActive, reason }).then(body);
/** Automatic exchange rates: { enabled, schedule, provider, providerLabel, keyConfigured, attribution, runs }. */
export const catFxStatus = () => get('/admin/catalog/currencies/auto-update');
/** { dryRun, reason } → the run: { status, applied, held, skipped, missing, unchanged, error }. */
export const catFxSync = (p) => post('/admin/catalog/currencies/auto-update/run', clean(p));
export const catCreateCategory = (p) => post('/admin/catalog/categories', clean(p));
export const catUpdateCategory = (id, p) =>
  api.put(`/admin/catalog/categories/${id}`, p).then(body);
export const catSetCategoryActive = (id, isActive, reason) =>
  api.put(`/admin/catalog/categories/${id}/active`, { isActive, reason }).then(body);
export const catReorderCategories = (ids, reason) =>
  post('/admin/catalog/categories/reorder', clean({ ids, reason }));
export const catDeleteCategory = (id, reason) =>
  api.delete(`/admin/catalog/categories/${id}`, { data: { reason } }).then(body);
// Assessment templates: questions and answer keys are view-only here.
export const catAssessmentTemplates = () => get('/admin/catalog/assessment-templates');
export const catAssessmentTemplate = (id) => get(`/admin/catalog/assessment-templates/${id}`);
export const catUpdateAssessmentTemplate = (id, p) =>
  api.put(`/admin/catalog/assessment-templates/${id}`, p).then(body);
export const catSetAssessmentTemplateActive = (id, isActive, reason) =>
  api.put(`/admin/catalog/assessment-templates/${id}/active`, { isActive, reason }).then(body);

// Opportunity templates (defaults recruiters start a posting from).
export const catOppTemplates = () => get('/admin/catalog/opportunity-templates');
export const catSaveOppTemplate = (id, p) =>
  id
    ? api.put(`/admin/catalog/opportunity-templates/${id}`, p).then(body)
    : post('/admin/catalog/opportunity-templates', p);
export const catSetOppTemplateActive = (id, isActive, reason) =>
  api.put(`/admin/catalog/opportunity-templates/${id}/active`, { isActive, reason }).then(body);
export const catDeleteOppTemplate = (id, reason) =>
  api.delete(`/admin/catalog/opportunity-templates/${id}`, { data: { reason } }).then(body);

// Data sources: O*NET occupations, Ghana scrapers, exchange-rate and location summaries.
export const catDataSources = () => get('/admin/catalog/data-sources');
/** Latest O*NET version vs the last import: { latestVersion, importedVersion, wouldImport, error }. */
export const catOnetCheck = () => post('/admin/catalog/data-sources/onet/check', {});
/** Starts an O*NET import in the background: { force, reason } → { started }. */
export const catOnetRun = (p) => post('/admin/catalog/data-sources/onet/run', clean(p));
/** Reads a Ghana source without saving: { ok, preview: rows[0..4], summary: { totalRows, degraded, ... } }. */
// A preview fetches live pages from the source (robots.txt plus a list page), which can outlast the default 15 s.
export const catScrapeCheck = (key) =>
  api.post(`/admin/catalog/data-sources/scrape/${key}/check`, {}, { timeout: 60000 }).then(body);
/** Reads a Ghana source in the background and saves the rows: { reason } → { started }. */
export const catScrapeRun = (key, reason) =>
  post(`/admin/catalog/data-sources/scrape/${key}/run`, { reason });

// Locations: list, CSV import (preview first), edit.
export const catLocations = (params) => get('/admin/catalog/locations', clean(params || {}));
export const catCoordsStatus = () => get('/admin/catalog/locations/coordinates');
export const catCoordsRun = (body) => post('/admin/catalog/locations/coordinates/run', body);
export const catPreviewLocationImport = (rows) =>
  post('/admin/catalog/locations/import/preview', { rows });
export const catImportLocations = (rows, reason) =>
  post('/admin/catalog/locations/import', { rows, reason });
export const catUpdateLocation = (id, p) => api.put(`/admin/catalog/locations/${id}`, p).then(body);

// ── Observability (Senior / Super Admin; Grafana Cloud read through the server) ─────────────────────
export const obsStatus = () => get('/admin/observability/status');
export const obsSnapshot = () => get('/admin/observability/snapshot');
/** Environments with metrics in the last 7 days: { default, environments }. */
export const obsEnvironments = () => get('/admin/observability/environments');
/** `period` is { range } or { from, to } (ISO). */
export const obsSeries = (names, period = { range: '6h' }) =>
  get('/admin/observability/series', clean({ names: names.join(','), ...period }));
export const obsTop = (name, period = { range: '6h' }) =>
  get(`/admin/observability/top/${name}`, clean(period));
export const obsTraces = (kind = 'errors', limit = 20, period = { range: '24h' }) =>
  get('/admin/observability/traces', clean({ kind, limit, ...period }));
export const obsLogs = (limit = 30) => get('/admin/observability/logs', { limit });

// ── Formatting helpers shared by the screens ─────────────────────────────────
export const personName = (u) => {
  if (!u) return '';
  const full = [u.firstName, u.lastName].filter(Boolean).join(' ').trim();
  return full || u.metadata?.displayName || u.username || u.email || 'Unnamed account';
};
export const initialsOf = (name) =>
  String(name || '?')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('') || '?';

export const timeAgo = (iso) => {
  if (!iso) return '';
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return '';
  const m = Math.round(ms / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
export const shortDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
export const humanize = (s) =>
  String(s || '')
    .replace(/^[A-Z0-9_.]+$/, (all) => all.toLowerCase())
    .replace(/[_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());

/** "a talent", "an admin": the word with its article. */
export const withArticle = (word) => `${/^[aeiou]/i.test(String(word)) ? 'an' : 'a'} ${word}`;

export const ENTITY_LABEL = {
  talent: 'Talent',
  recruiter: 'Recruiter',
  institution: 'Institution',
  parent: 'Parent',
  agency: 'Agency',
  partner: 'Partner',
  super_admin: 'Super Admin',
  senior_admin: 'Senior Admin',
  support_agent: 'Support Agent',
  content_moderator: 'Content Moderator',
};
export const entityLabel = (t) => ENTITY_LABEL[t] || humanize(t) || 'Account';
