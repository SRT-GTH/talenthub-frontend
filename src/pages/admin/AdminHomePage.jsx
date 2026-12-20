import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AgencyButton from '../../components/sections/agency/AgencyButton.jsx';
import AgencyPageHero from '../../components/sections/agency/AgencyPageHero.jsx';
import AgencyQuickActions from '../../components/sections/agency/home/AgencyQuickActions.jsx';
import AdminFrame from '../../components/sections/admin/AdminFrame.jsx';
import { useAdminState } from '../../components/sections/admin/adminState.js';
import { useAdminSession } from '../../components/sections/admin/useAdminSession.js';
import { HOME } from '../../components/sections/admin/data/adminHomeData.js';
import AdminPaginationBar from '../../components/sections/admin/home/AdminPaginationBar.jsx';
import AdminNextStepCard from '../../components/sections/admin/home/AdminNextStepCard.jsx';
import AdminSnapshotCard from '../../components/sections/admin/home/AdminSnapshotCard.jsx';
import AdminStatsCard from '../../components/sections/admin/home/AdminStatsCard.jsx';
import AdminWorkTable from '../../components/sections/admin/home/AdminWorkTable.jsx';
import { useAdminData, useAdminToast } from '../../components/sections/admin/useAdminData.js';
import ApprovalDecisionSheet from '../../components/sections/admin/approvals/ApprovalDecisionSheet.jsx';
import { expiresIn, staffRole } from '../../components/sections/admin/approvals/approvalsModel.js';
import {
  docId,
  flagQueue,
  humanize,
  listStaff,
  realtime,
  verifQueue,
} from '../../services/admin.api.js';
import { listApprovalRequests } from '../../services/approvals.api.js';
import { debug } from '../../utils/debug.js';

const log = debug('AdminHomePage');

/*
 * AdminHomePage — /admin (Figma 7.0.2a-e, one structure for every role) on real data:
 *   hero          greeting with the staff member's name + a one-line summary of their queue
 *   quick actions the role's four design shortcuts with live counts (open flags, pending approvals, active accounts, staff)
 *   snapshot      GET /admin/reports/realtime (Senior and Super Admin) — other roles see their flag numbers
 *   stats / next  counts from the same calls; the next step is the oldest item in the queue
 *   work queue    approvals you may decide (Senior and Super Admin: GET /admin/approvals?tab=needs_me) and your own waiting requests
 *                 ("Asked by you"), + open flags (moderation roles). An approval row opens the decision sheet (?approval=<id>,
 *                 Round 2 ADR-18): plain summary, reason, rule, expiry and history; Approve / Reject only when you may decide it.
 * The design's team-health cards and SLA percentages have no backend yet and aren't drawn.
 */

const INK = { '#ebf1ec': '#2d5d33', '#eaeffb': '#244a9f', '#f5f3ff': '#6d28d9' };
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
const waitFor = (iso) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  return h < 48 ? `${h}h ${mins % 60}m` : `${Math.floor(h / 24)}d`;
};

const ROW_STYLE = {
  approval: {
    chipbg: '#f5f3ff',
    chipink: '#6d28d9',
    pillfill: '#f5f3ff',
    pillstroke: '#e4dcff',
    pillink: '#6d28d9',
  },
  flag: {
    chipbg: '#c1e9c9',
    chipink: '#32683a',
    pillfill: '#f8f8f4',
    pillstroke: '#e8e8e4',
    pillink: '#737373',
  },
};

const AdminHomePage = () => {
  const data = useAdminState();
  const { role, staff, user } = useAdminSession();
  const navigate = useNavigate();
  const [toastEl, toast] = useAdminToast();
  const design = HOME[role] ?? HOME.senior;
  const senior = role === 'senior' || role === 'super';
  const moderates = role === 'moderator' || senior;

  const live = useAdminData(() => (senior ? realtime() : Promise.resolve(null)), [senior]);
  // Round 2 (ADR-18): only what you may decide, plus your own waiting requests. A request about you never comes back.
  const approvals = useAdminData(async () => {
    const [needs, mine] = await Promise.all([
      senior ? listApprovalRequests({ tab: 'needs_me' }) : Promise.resolve({ rows: [] }),
      listApprovalRequests({ tab: 'asked_by_me' }).catch(() => ({ rows: [] })),
    ]);
    const open = (r) => r.status === 'pending' || r.status === 'pending_cooldown';
    return { needs: needs.rows, mine: mine.rows.filter(open) };
  }, [senior]);
  const flags = useAdminData(
    () => (moderates ? flagQueue({ status: 'open', limit: 50 }) : Promise.resolve(null)),
    [moderates]
  );
  const staffList = useAdminData(
    () => (senior ? listStaff({ limit: 200 }) : Promise.resolve(null)),
    [senior]
  );
  const verif = useAdminData(
    () => (senior ? verifQueue({ kind: 'all', state: 'waiting' }) : Promise.resolve(null)),
    [senior]
  );
  const verifMeta = verif.data
    ? `${verif.data.counts.all} waiting`
    : verif.error
      ? 'Couldn’t load'
      : '…';

  const pending = useMemo(() => approvals.data?.needs ?? [], [approvals.data]);
  const mineWaiting = useMemo(() => approvals.data?.mine ?? [], [approvals.data]);
  const openFlags = useMemo(() => flags.data?.records ?? [], [flags.data]);
  const flagTotal = flags.data?.total ?? openFlags.length;
  const m = live.data?.metrics ?? {};
  // AD01-05: a failed KPI request shows an error and Try again, never zeros.
  const liveFailed = senior && Boolean(live.error) && !live.loading;
  const activeMeta = liveFailed
    ? 'Couldn’t load'
    : live.loading
      ? '…'
      : `${Number(m.totalActiveUsers ?? 0).toLocaleString('en-GB')} active`;
  const firstName =
    user?.firstName ||
    staff?.firstName ||
    (user?.metadata?.displayName || '').split(' ')[0] ||
    'there';

  useEffect(() => {
    log('mount', { role, approvals: pending.length, flags: openFlags.length });
  }, [role, pending.length, openFlags.length]);

  const rows = useMemo(() => {
    const approvalRow = (p, mine) => ({
      ...ROW_STYLE.approval,
      id: `ap-${p.id}`,
      kind: 'approval',
      item: p,
      initials: 'AP',
      title: p.summary || p.label,
      sub: mine
        ? `Asked by you · ${p.status === 'pending_cooldown' ? 'cooling down' : expiresIn(p.expiresAt).toLowerCase()}`
        : `Asked by ${p.askedBy?.name || staffRole(p.askedBy?.role)} · ${expiresIn(p.expiresAt).toLowerCase()}`,
      status: mine ? 'Asked by you' : 'Needs you',
      prio: mine ? 'Normal' : 'High',
      prioink: '#6d28d9',
      barw: mine ? 0.5 : 0.9,
      barfill: '#6d28d9',
      wait: waitFor(p.askedAt),
      created: p.askedAt,
    });
    const a = [
      ...pending.map((p) => approvalRow(p, false)),
      ...mineWaiting.map((p) => approvalRow(p, true)),
    ];
    const f = openFlags.map((fl) => ({
      ...ROW_STYLE.flag,
      id: `fl-${docId(fl)}`,
      kind: 'flag',
      item: fl,
      initials: 'FL',
      title: `Flag · ${humanize(fl.flagReason)}`,
      sub: `${humanize(fl.resourceType)} · reported by a ${humanize(fl.flaggedByType || 'user').toLowerCase()}`,
      status: fl.status === 'escalated' ? 'Escalated' : 'Open',
      prio: fl.escalationLevel ? 'High' : 'Normal',
      prioink: '#1f4a2b',
      barw: fl.escalationLevel ? 0.88 : 0.5,
      barfill: '#00522b',
      wait: waitFor(fl.createdAt),
      created: fl.createdAt,
    }));
    return [...a, ...f].sort((x, y) => new Date(x.created) - new Date(y.created));
  }, [pending, mineWaiting, openFlags]);

  const PAGE_SIZE = 8;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const [page, setPage] = useState(1);
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const openRow = (row) =>
    row.kind === 'approval'
      ? data.update({ approval: row.item.id })
      : navigate(`/admin/moderation/flags/${docId(row.item)}`);
  // Only actions with a real flow: approvals open their decision dialog; Content Moderators can escalate a flag.
  const actionsFor = (row) => [
    { label: 'Open', onSelect: openRow },
    ...(row.kind === 'flag' && role === 'moderator' && row.item.status !== 'escalated'
      ? [
          {
            label: 'Escalate',
            danger: true,
            onSelect: (r) => navigate(`/admin/moderation/flags/${docId(r.item)}?modal=escalate`),
          },
        ]
      : []),
  ];

  const loadingAny = approvals.loading || flags.loading;
  const summary = loadingAny
    ? 'Loading your queue…'
    : rows.length
      ? `Your queue has ${rows.length} item${rows.length === 1 ? '' : 's'}${senior ? `: ${pending.length} approval${pending.length === 1 ? '' : 's'}` : ''}${moderates ? `${senior ? ' and' : ':'} ${flagTotal} open flag${flagTotal === 1 ? '' : 's'}` : ''}.`
      : 'Your queue is clear.';

  const metaFor = (i) => {
    const counts = {
      senior: [`${flagTotal} open`, activeMeta, verifMeta, `${pending.length} need you`],
      super: [
        `${pending.length} need you`,
        `${staffList.data?.records?.length ?? '–'} staff`,
        verifMeta,
        'Every action',
      ],
      support: ['Search by email', 'From an account page', 'Your reports', 'Not connected yet'],
      moderator: [`${flagTotal} open`, 'Reported posts', 'Removed content', 'From a flag'],
      dpo: ['Not connected yet', 'Exports', 'Exports', 'Every action'],
    };
    return (counts[role] ?? counts.senior)[i];
  };
  const TARGETS = {
    senior: ['/admin/moderation', '/admin/accounts', '/admin/verification', '/admin/approvals'],
    support: ['/admin/accounts', '/admin/accounts', '/admin/reports', '/admin/support'],
    moderator: [
      '/admin/moderation',
      '/admin/moderation/posts',
      '/admin/moderation/removed',
      '/admin/moderation',
    ],
    super: ['/admin/approvals', '/admin/settings/staff', '/admin/verification', '/admin/audit-log'],
    dpo: ['/admin/verification', '/admin/reports', '/admin/reports', '/admin/audit-log'],
  };
  const actions = design.actions.map((a, i) => ({
    ...a,
    meta: metaFor(i),
    ink: INK[a.tint],
    to: (TARGETS[role] ?? TARGETS.senior)[i],
  }));

  const snapshot = senior
    ? {
        eyebrow: 'LIVE OPS',
        headline: live.loading
          ? 'Loading…'
          : liveFailed
            ? 'Couldn’t load the live numbers'
            : `${Number(m.totalActiveUsers ?? 0).toLocaleString('en-GB')} active accounts · ${m.openModerationFlags ?? 0} flags open`,
        line: liveFailed
          ? 'Something went wrong on our side. Try again in a moment.'
          : live.loading
            ? ' '
            : `${m.newRegistrationsLastHour ?? 0} sign-ups in the last hour · ${m.recentEventCount ?? 0} events in the last hour`,
        action: 'Open live ops',
      }
    : {
        eyebrow: moderates ? 'MODERATION' : 'ACCOUNTS',
        headline: moderates ? `${flagTotal} flags waiting` : 'Look up an account',
        line: moderates
          ? 'Newest first. Decisions are logged under your name.'
          : 'Search by email or username. Contact details stay masked for your role.',
        action: moderates ? 'Open the flag queue' : 'Search accounts',
      };
  const stats = {
    range: 'Now',
    items: [
      { label: 'Open flags', value: moderates ? String(flagTotal) : '–', ink: '#1f4a2b' },
      { label: 'Approvals', value: senior ? String(pending.length) : '–', ink: '#32683a' },
      {
        label: 'Sign-ups (1h)',
        value: senior
          ? liveFailed || live.loading
            ? '–'
            : String(m.newRegistrationsLastHour ?? 0)
          : '–',
        ink: '#32683a',
      },
    ],
  };
  const oldest = rows[0];
  const next = oldest
    ? { eyebrow: 'Next step', title: oldest.title, body: `Waiting ${oldest.wait}. ${oldest.sub}.` }
    : {
        eyebrow: 'Next step',
        title: 'Nothing waiting',
        body: 'New flags and approvals show up here as they arrive.',
      };

  /* approval decision sheet (Round 2, ADR-18) */
  const openApproval = data.params.get('approval');
  const closeApproval = () => data.update({ approval: null, modal: null });

  return (
    <AdminFrame data={data} title="Home">
      <AgencyPageHero
        title={`${greeting()}, ${firstName}`}
        subtitle={summary}
        actions={
          <AgencyButton onClick={() => navigate('/admin/settings/roles')}>
            My permissions
          </AgencyButton>
        }
      />
      <AgencyQuickActions actions={actions} />
      <AdminSnapshotCard
        snapshot={snapshot}
        to={senior ? '/admin/live-ops' : moderates ? '/admin/moderation' : '/admin/accounts'}
        onRetry={liveFailed ? () => live.reload() : undefined}
      />
      <div className="grid gap-[24px] xl:grid-cols-[minmax(0,878fr)_minmax(0,427fr)]">
        <AdminStatsCard stats={stats} />
        <AdminNextStepCard next={next} />
      </div>
      <div className="flex flex-col gap-[8px]">
        {rows.length ? (
          <AdminWorkTable
            rows={pageRows}
            label="Your work queue"
            onOpen={openRow}
            actionsFor={actionsFor}
          />
        ) : null}
        <AdminPaginationBar
          summary={
            loadingAny
              ? 'Loading…'
              : rows.length
                ? `Showing ${(current - 1) * PAGE_SIZE + 1} to ${(current - 1) * PAGE_SIZE + pageRows.length} of ${rows.length} item${rows.length === 1 ? '' : 's'} in your queue`
                : 'Nothing in your queue'
          }
          page={current}
          pages={pages}
          onPage={setPage}
        />
      </div>

      {openApproval ? (
        <ApprovalDecisionSheet
          approvalId={openApproval}
          onClose={closeApproval}
          onChanged={(message) => {
            toast('Saved', message);
            closeApproval();
            approvals.reload();
          }}
        />
      ) : null}
      {toastEl}
    </AdminFrame>
  );
};

export default AdminHomePage;
