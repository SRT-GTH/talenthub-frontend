import { useEffect } from 'react';
import AdminFrame from '../../components/sections/admin/AdminFrame.jsx';
import AdminLoadNotice from '../../components/sections/admin/AdminLoadNotice.jsx';
import { useAdminState } from '../../components/sections/admin/adminState.js';
import { useAdminSession } from '../../components/sections/admin/useAdminSession.js';
import AdminQueueView from '../../components/sections/admin/queue/AdminQueueView.jsx';
import { useAdminData, useAdminToast } from '../../components/sections/admin/useAdminData.js';
import ApprovalDecisionSheet from '../../components/sections/admin/approvals/ApprovalDecisionSheet.jsx';
import { rowOf, tabsFor } from '../../components/sections/admin/approvals/approvalsModel.js';
import { listApprovalRequests } from '../../services/approvals.api.js';
import { debug } from '../../utils/debug.js';

const log = debug('AdminApprovalsPage');

/*
 * AdminApprovalsPage — Platform Admin › Approvals (Round 2, ADR-18) on live data from /api/admin/approvals:
 *   ?tab=needs_me      only what you may decide (Senior and Super Admin). A request about you never shows up here (AD24-03).
 *   ?tab=asked_by_me   your own requests (every staff role)
 *   ?tab=open          every open request (Super Admin)
 *   ?tab=decided       the last 90 days (yours, or all for a Super Admin)
 *   ?tab=decided_alone single-with-reason and lone-admin self-approvals (Super Admin)
 *   ?approval=<id>     the decision sheet over the list (ApprovalDecisionSheet)
 * Requests are created by the action that needs them (a 2-step reset, a security setting change, …); nothing is created here.
 */

const EMPTY = {
  needs_me: [
    'Nothing needs your approval',
    'Requests other staff send for a second person show up here.',
  ],
  asked_by_me: [
    'You haven’t asked for anything',
    'Requests you send for a second approval show up here.',
  ],
  open: ['No open requests', 'Waiting requests from every staff member show up here.'],
  decided: ['Nothing decided yet', 'Requests decided in the last 90 days show up here.'],
  decided_alone: [
    'Nobody decided alone',
    'Actions taken by one person with a written reason, and lone-admin self-approvals, show up here.',
  ],
};

const AdminApprovalsPage = () => {
  const data = useAdminState();
  const { role } = useAdminSession();
  const tabs = tabsFor(role);
  const tab = tabs.some((t) => t.id === data.tab) ? data.tab : tabs[0].id;
  const list = useAdminData(() => listApprovalRequests({ tab }), [tab]);
  const [toastEl, toast] = useAdminToast();
  const approvalId = data.params.get('approval');

  useEffect(() => {
    log('mount', { tab, approvalId, role });
  }, [tab, approvalId, role]);

  const closeSheet = () => data.update({ approval: null });
  const changed = (message) => {
    toast('Saved', message);
    closeSheet();
    list.reload();
  };
  const sheet = approvalId ? (
    <ApprovalDecisionSheet approvalId={approvalId} onClose={closeSheet} onChanged={changed} />
  ) : null;

  if (list.loading || list.error || !list.data) {
    return (
      <AdminFrame data={data} title="Approvals">
        <div className="flex flex-col gap-[16px] pt-[4px]">
          <h1 className="m-0 font-sans text-[34px] leading-[41px] font-semibold text-[#1c2a21]">
            Approvals
          </h1>
          <AdminLoadNotice
            loading={list.loading}
            error={list.error}
            status={list.status}
            onRetry={list.reload}
          />
        </div>
        {sheet}
        {toastEl}
      </AdminFrame>
    );
  }

  const d = list.data;
  const counts = d.counts || {};
  const senior = role === 'senior' || role === 'super';
  const countFor = (id) =>
    ({ needs_me: counts.needsMe, asked_by_me: counts.askedByMe, open: counts.open })[id] ??
    (id === tab ? d.total : '–');
  const rows = d.rows.map((r) => rowOf(r, tab));
  const [emptyTitle, emptyText] = EMPTY[tab] || EMPTY.needs_me;
  const config = {
    title: 'Approvals',
    sticker: senior ? `${counts.needsMe ?? 0} need you` : `${counts.askedByMe ?? 0} waiting`,
    subtitle:
      'High-risk staff actions that need a second person. You never see a request about yourself, and only people who may decide a request can approve it.',
    tabs: tabs.map((t) => ({ id: t.id, label: t.label, count: String(countFor(t.id) ?? 0) })),
    tabTone: 'ink',
    defaultTab: tab,
    chips: [{ id: 'all', label: `All ${d.total}` }],
    defaultChip: 'all',
    defaultView: 'list',
    sort: 'Newest first',
    action: list.refreshing ? 'Refreshing…' : 'Refresh',
    pinKey: 'approvals',
    banner:
      tab === 'needs_me'
        ? 'Check the reason and the item before you approve. You may be asked to confirm it’s you.'
        : 'Newest first. Open a request to see who asked, why, and what happened.',
    rows,
    empty: rows.length
      ? null
      : {
          title: emptyTitle,
          text: emptyText,
          steps: [
            {
              id: 's1',
              icon: 'user',
              title: 'Staff accounts',
              meta: '2-step resets start here',
              to: '/admin/settings/staff',
            },
            {
              id: 's2',
              icon: 'spark',
              title: 'Approval rules',
              meta: 'Settings › Approvals and staff access',
              to: '/admin/settings/approvals',
            },
            {
              id: 's3',
              icon: 'plus',
              title: 'Asked by you',
              meta: 'Your own requests',
              to: '/admin/approvals?tab=asked_by_me',
            },
          ],
          primary: 'Back to home',
          onPrimary: '/admin',
          secondary: 'Audit log',
          secondaryTo: '/admin/audit-log',
        },
  };

  return (
    <AdminFrame data={data} title="Approvals">
      <AdminQueueView config={config} data={data} onAction={() => list.reload()} />
      {sheet}
      {toastEl}
    </AdminFrame>
  );
};

export default AdminApprovalsPage;
