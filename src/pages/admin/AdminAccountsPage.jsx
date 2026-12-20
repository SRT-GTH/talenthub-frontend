import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import AdminFrame from '../../components/sections/admin/AdminFrame.jsx';
import AccountDeleteDialog from '../../components/sections/admin/accounts/AccountDeleteDialog.jsx';
import AccountOverrideDialog from '../../components/sections/admin/accounts/AccountOverrideDialog.jsx';
import AccountSuspendDialog from '../../components/sections/admin/accounts/AccountSuspendDialog.jsx';
import AdminAccountDetail from '../../components/sections/admin/accounts/AdminAccountDetail.jsx';
import AdminQueueView from '../../components/sections/admin/queue/AdminQueueView.jsx';
import AdminActionsMenu from '../../components/sections/admin/accounts/AdminActionsMenu.jsx';
import {
  ACCOUNT_CHIPS,
  ACCOUNT_TABS,
  accountRow,
  accountsListConfig,
  accountView,
  suspendUntil,
} from '../../components/sections/admin/accounts/adminAccountModel.js';
import { useAdminState } from '../../components/sections/admin/adminState.js';
import { useAdminSession } from '../../components/sections/admin/useAdminSession.js';
import { useAdminData, useAdminToast } from '../../components/sections/admin/useAdminData.js';
import AdminLoadNotice from '../../components/sections/admin/AdminLoadNotice.jsx';
import { Select, Textarea, TextInput } from '../../components/ui/form';
import AdminConfirmDialog from '../../components/sections/admin/ui/AdminConfirmDialog.jsx';
import {
  accountActivity,
  adminError,
  cancelDeleteAccount,
  deleteAccount,
  docId,
  listStaff,
  mergeAccounts,
  openMinorRecord,
  overrideField,
  reverseOverride,
  searchAccounts,
  suspendAccount,
  unsuspendAccount,
  viewAccount,
} from '../../services/admin.api.js';
import { debug } from '../../utils/debug.js';

const log = debug('AdminAccountsPage');

/*
 * AdminAccountsPage — /admin/accounts (7.1.1 list) · /admin/accounts/:accountId (7.1.2-7.1.4, 7.1.6 detail and its dialogs) · /admin/accounts/merge (7.1.5).
 * Real data (services/admin.api.js):
 *   list    GET /admin/accounts { searchQuery (email / username), accountType, status }; Staff tab: GET /admin/staff (Senior Admin and above)
 *   detail  GET /admin/accounts/:id (user _id) + GET /audit/entity/:entityId (recent activity)
 *   actions POST /admin/lifecycle/:id/{suspend | unsuspend | delete | cancel-delete | override | reverse-override}, POST /admin/lifecycle/merge
 * URL states: ?q= search · ?tab=all|talents|orgs|staff · ?chip=all|active|suspended · ?modal=actions|suspend|reactivate|delete|override|merge|cancel-delete|reverse
 * Role gates come from the backend (403 shows a notice). The backend merge takes two ids and a reason only (no field-by-field choice), so
 * /admin/accounts/merge opens the list with the "Merge duplicates" dialog (the Figma 7.1.5 field picker is not built).
 * Round 2 (staff console, MFA-C2, AD23-05, AD17-05): an under-18 account answers a summary (no contact details, school or place).
 * "Open full record" (?modal=open-record) asks for a case reason and, optionally, the person's open support case, then "Confirm
 * it's you" (api.js); POST /admin/accounts/:id/open-record answers the full record, open to this session for 30 minutes. It is
 * logged, and outside an open case Super Admins are alerted.
 */

const MINOR_REASON_MIN = 10;
const humanizeType = (s) =>
  String(s || '')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

/** An under-18 account before its full record is opened: name, "Under 18", status, guardian linked. */
const MinorRecordGate = ({ summary, onOpen }) => (
  <div className="flex flex-col gap-[16px] pt-[12px]">
    <section className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-[#e1eae2] bg-white px-[clamp(18px,4vw,32px)] py-[clamp(20px,4vw,28px)]">
      <p className="m-0 font-sans text-[13px] leading-[16px] font-bold tracking-[0.4px] text-[#387440] uppercase">
        Under 18
      </p>
      <h1 className="m-0 font-sans text-[clamp(24px,4vw,32px)] leading-[1.2] font-semibold text-[#1c2a21]">
        {summary.displayName}
      </h1>
      <dl className="m-0 flex flex-col gap-[8px] font-sans text-[14px] leading-[20px] text-[#1c2a21]">
        {[
          ['Account type', summary.entityType ? humanizeType(summary.entityType) : '—'],
          ['Status', summary.status ? humanizeType(summary.status) : '—'],
          [
            'Parent or guardian linked',
            summary.guardianLinked === true
              ? 'Yes'
              : summary.guardianLinked === false
                ? 'No'
                : 'Couldn’t check',
          ],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-wrap gap-x-[12px]">
            <dt className="w-[190px] shrink-0 text-[#737373]">{k}</dt>
            <dd className="m-0 font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 rounded-[14px] bg-[#faf4e8] px-[14px] py-[10px] font-sans text-[14px] leading-[20px] text-[#463409]">
        This is a child’s account. Contact details, school and location stay hidden until you open
        the full record with a case reason. Opening it is logged under your name; outside an open
        support case, Super Admins are alerted.
      </p>
      <div className="flex flex-wrap items-center gap-[12px]">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[10px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[18px] font-sans text-[14px] font-semibold text-white shadow-[0_4px_0_#2a5730] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        >
          Open full record
        </button>
        <Link
          to="/admin/accounts"
          className="font-sans text-[14px] font-semibold text-[#387440] underline"
        >
          Back to accounts
        </Link>
      </div>
    </section>
  </div>
);

/** Case reason (10+) and an optional open support case of this person. */
const OpenRecordDialog = ({ name, busy, error, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const [caseRef, setCaseRef] = useState('');
  const [local, setLocal] = useState('');
  return (
    <AdminConfirmDialog
      title={`Open ${name}’s full record?`}
      body="Say why you need it. If this is about an open support case for this person, give its reference; without one, Super Admins are alerted. The record stays open to you for 30 minutes."
      primary={{ label: busy ? 'Opening…' : 'Open full record', arrow: true }}
      secondary="Cancel"
      onPrimary={() => {
        if (busy) return;
        if (reason.trim().length < MINOR_REASON_MIN) {
          setLocal(`Give a case reason of at least ${MINOR_REASON_MIN} characters.`);
          return;
        }
        setLocal('');
        onSubmit({ reason: reason.trim(), caseRef: caseRef.trim() || undefined });
      }}
      onClose={onClose}
    >
      <div className="flex flex-col gap-[12px]">
        <Textarea
          label="Case reason (at least 10 characters, logged)"
          required
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <TextInput
          label="Support case"
          optional
          placeholder="SUP-10001"
          value={caseRef}
          onChange={(e) => setCaseRef(e.target.value)}
          error={local || error || undefined}
        />
      </div>
    </AdminConfirmDialog>
  );
};

const LIMIT = 200;

const listFor = async ({ tab, q, status }) => {
  const t = ACCOUNT_TABS.find((x) => x.id === tab) ?? ACCOUNT_TABS[0];
  if (t.staff) {
    const res = await listStaff({ limit: LIMIT, status });
    const recs = res?.records ?? [];
    const n = q.trim().toLowerCase();
    return n
      ? recs.filter((r) =>
          [r.email, r.username, r.metadata?.displayName, r.firstName, r.lastName]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(n))
        )
      : recs;
  }
  const res = await searchAccounts({
    limit: LIMIT,
    searchQuery: q.trim() || undefined,
    accountType: t.accountType,
    status,
  });
  return res?.records ?? [];
};

const settledCount = (p) => p.then((r) => r.length).catch(() => null);

const AccountsList = ({ data, role, openMerge = false, onMergeClosed }) => {
  const navigate = useNavigate();
  const tab = data.tab ?? 'all';
  const chip = data.params.get('chip') ?? 'all';
  const status = ACCOUNT_CHIPS.find((c) => c.id === chip)?.status;
  const q = data.q;
  const [toastEl, toast] = useAdminToast();
  const [reactivate, setReactivate] = useState(null);
  const [merge, setMerge] = useState(openMerge);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const list = useAdminData(() => listFor({ tab, q, status }), [tab, q, status]);
  const counts = useAdminData(async () => {
    const [all, talents, orgs, staff] = await Promise.all(
      ACCOUNT_TABS.map((t) => settledCount(listFor({ tab: t.id, q, status })))
    );
    const chips = await Promise.all(
      ACCOUNT_CHIPS.map((c) => settledCount(listFor({ tab, q, status: c.status })))
    );
    return {
      tabs: { all, talents, orgs, staff },
      chips: Object.fromEntries(ACCOUNT_CHIPS.map((c, i) => [c.id, chips[i]])),
    };
  }, [q, status, tab]);

  const rows = useMemo(() => (list.data ?? []).map(accountRow), [list.data]);
  const config = accountsListConfig({
    rows,
    counts: counts.data?.tabs,
    chipCounts: counts.data?.chips,
    q,
    tab,
    limit: LIMIT,
    role,
  });

  const doReactivate = async () => {
    setBusy(true);
    try {
      await unsuspendAccount(reactivate.id, 'Reactivated from the accounts list');
      toast('Account reactivated', `${reactivate.title} can sign in again.`);
      setReactivate(null);
      list.reload();
      counts.reload();
    } catch (e) {
      toast('Couldn’t reactivate', adminError(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {list.loading || list.error ? (
        <div className="flex flex-col gap-[16px] pt-[4px]">
          <h1 className="m-0 font-sans text-[34px] leading-[41px] font-semibold text-[#1c2a21]">
            Accounts
          </h1>
          <AdminLoadNotice
            loading={list.loading}
            error={list.error}
            status={list.status}
            onRetry={list.reload}
          />
        </div>
      ) : (
        <AdminQueueView
          config={config}
          data={data}
          onRowButton={(row) => setReactivate(row)}
          onAction={() => {
            setErr('');
            setMerge(true);
          }}
        />
      )}
      {reactivate ? (
        <AdminConfirmDialog
          title={`Reactivate ${reactivate.title}’s account?`}
          body="They can sign in again straight away. The suspension stays in their admin history."
          primary={{ label: busy ? 'Reactivating…' : 'Reactivate', arrow: true }}
          secondary="Cancel"
          onPrimary={busy ? undefined : doReactivate}
          onClose={() => setReactivate(null)}
        />
      ) : null}
      {merge ? (
        <MergeDialog
          busy={busy}
          error={err}
          onClose={() => {
            setMerge(false);
            onMergeClosed?.();
          }}
          onSubmit={async (p) => {
            setBusy(true);
            setErr('');
            try {
              await mergeAccounts(p.primary, p.secondary, p.reason);
              toast(
                'Accounts merged',
                'The duplicate is now inactive and points to the kept account.'
              );
              setMerge(false);
              navigate(`/admin/accounts/${p.primary}`);
            } catch (e) {
              setErr(adminError(e));
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : null}
      {toastEl}
    </>
  );
};

const MergeDialog = ({ primaryId = '', busy, error, onClose, onSubmit }) => {
  const [primary, setPrimary] = useState(primaryId);
  const [secondary, setSecondary] = useState('');
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const idOk = (v) => /^[a-f0-9]{24}$/i.test(v.trim());
  const ok = idOk(primary) && idOk(secondary) && reason.trim().length >= 3;
  const idError = (v) =>
    tried && !idOk(v) ? 'Paste the 24-character account id from the account page.' : undefined;
  return (
    <AdminConfirmDialog
      title="Merge duplicate accounts"
      body="The duplicate is marked inactive and linked to the account you keep. Staff accounts can’t be merged. Paste both account ids (from the account page)."
      primary={{ label: busy ? 'Merging…' : 'Merge', arrow: true }}
      secondary="Cancel"
      onPrimary={() => {
        if (busy) return;
        if (!ok) {
          setTried(true);
          return;
        }
        onSubmit({ primary: primary.trim(), secondary: secondary.trim(), reason: reason.trim() });
      }}
      onClose={onClose}
    >
      <div className="flex flex-col gap-[12px]">
        <TextInput
          label="Account to keep (id)"
          required
          error={idError(primary)}
          value={primary}
          onChange={(e) => setPrimary(e.target.value)}
        />
        <TextInput
          label="Duplicate to retire (id)"
          required
          error={idError(secondary)}
          value={secondary}
          onChange={(e) => setSecondary(e.target.value)}
        />
        <TextInput
          label="Reason (logged)"
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          error={
            error ||
            (tried && reason.trim().length < 3
              ? 'Give a reason of at least 3 characters.'
              : undefined)
          }
        />
      </div>
    </AdminConfirmDialog>
  );
};

const AccountDetailScreen = ({ data, role, accountId }) => {
  const navigate = useNavigate();
  const modal = data.modal;
  const [toastEl, toast] = useAdminToast();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [reverseIndex, setReverseIndex] = useState(null);
  const acc = useAdminData(() => viewAccount(accountId), [accountId]);
  const entityId = acc.data?.entityId || acc.data?.currentEntityId;
  // Lifecycle actions log the user id, other services the entity id: load both, newest first, without the "viewed" noise.
  const summaryOnly = Boolean(acc.data?.summaryOnly);
  const activity = useAdminData(async () => {
    // Round 2: nothing about an under-18 account loads until its full record is opened.
    if (!acc.data || summaryOnly) return { records: [] };
    const ids = [...new Set([String(entityId || ''), String(accountId)].filter(Boolean))];
    const res = await Promise.all(
      ids.map((x) => accountActivity(x).catch(() => ({ records: [] })))
    );
    const seen = new Set();
    const records = res
      .flatMap((r) => r?.records ?? [])
      .filter((e) => !/_VIEWED$|_SEARCHED$/.test(e.action || ''))
      .filter((e) => {
        const k = docId(e);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20);
    return { records };
  }, [entityId, accountId, summaryOnly, Boolean(acc.data)]);

  const close = () => {
    setErr('');
    data.update({ modal: null });
  };
  const senior = role === 'senior' || role === 'super';
  const allowed = {
    message: role !== 'moderator',
    suspend: role !== 'moderator',
    override: senior,
    merge: senior,
    delete: role === 'super',
  };
  const pick = (id) => {
    log('admin action', id);
    setErr('');
    if (id === 'message') navigate(`/admin/comms/message?account=${accountId}`);
    else data.update({ modal: id });
  };

  const act = async (fn, success) => {
    setBusy(true);
    setErr('');
    try {
      const res = await fn();
      if (res?.requiresApproval) {
        toast(
          'Sent for approval',
          res.message || 'A Senior Admin must approve this suspension.',
          'info'
        );
      } else if (success) {
        toast(...success);
      }
      data.update({ modal: null });
      acc.reload();
      activity.reload();
    } catch (e) {
      setErr(adminError(e));
    } finally {
      setBusy(false);
    }
  };

  if (acc.loading || acc.error) {
    return (
      <div className="flex flex-col gap-[16px] pt-[12px]">
        <AdminLoadNotice
          loading={acc.loading}
          error={acc.error}
          status={acc.status}
          onRetry={acc.reload}
        />
        <button
          type="button"
          onClick={() => navigate('/admin/accounts')}
          className="cursor-pointer self-start rounded-full border border-solid border-[#1c2a21] bg-white px-[16px] py-[8px] font-sans text-[14px] font-semibold"
        >
          Back to accounts
        </button>
      </div>
    );
  }

  if (summaryOnly) {
    return (
      <>
        <MinorRecordGate
          summary={acc.data}
          onOpen={() => {
            setErr('');
            data.update({ modal: 'open-record' });
          }}
        />
        {modal === 'open-record' ? (
          <OpenRecordDialog
            name={acc.data.displayName}
            busy={busy}
            error={err}
            onClose={close}
            onSubmit={async (p) => {
              setBusy(true);
              setErr('');
              try {
                const full = await openMinorRecord(accountId, p);
                log('minor record opened', { inCase: full?.minorRecord?.inCase });
                data.update({ modal: null });
                acc.setData(full);
                toast(
                  'Full record open',
                  full?.minorRecord?.inCase
                    ? 'It stays open to you for 30 minutes. Logged with your reason.'
                    : 'It stays open to you for 30 minutes. Logged with your reason; Super Admins were alerted (no open case).'
                );
              } catch (e) {
                setErr(adminError(e));
              } finally {
                setBusy(false);
              }
            }}
          />
        ) : null}
        {toastEl}
      </>
    );
  }

  const account = accountView(acc.data);
  const id = docId(acc.data);

  return (
    <>
      <AdminAccountDetail
        account={account}
        activity={activity.data}
        activityError={activity.error}
        onActions={() => pick('actions')}
        onMessage={() => pick('message')}
        onReactivate={() => pick('reactivate')}
        onCancelDelete={() => pick('cancel-delete')}
        onReverse={(i) => {
          setReverseIndex(i);
          pick('reverse');
        }}
        onActivity={() =>
          navigate(`/admin/audit-log?q=${encodeURIComponent(String(entityId || id))}`)
        }
      />
      {modal === 'actions' ? (
        <AdminActionsMenu allowed={allowed} onPick={pick} onClose={close} />
      ) : null}
      {modal === 'suspend' ? (
        <AccountSuspendDialog
          name={account.name}
          busy={busy}
          error={err}
          onClose={close}
          onSubmit={({ duration, reason, silent }) =>
            act(
              () => suspendAccount(id, { reason, suspendUntil: suspendUntil(duration), silent }),
              ['Account suspended', `${account.name} is signed out and can’t sign in.`]
            )
          }
        />
      ) : null}
      {modal === 'reactivate' ? (
        <AdminConfirmDialog
          title={`Reactivate ${account.firstName}’s account?`}
          body="They can sign in again straight away. The suspension stays in their admin history."
          primary={{ label: busy ? 'Reactivating…' : 'Reactivate', arrow: true }}
          secondary="Cancel"
          onPrimary={() =>
            !busy &&
            act(
              () => unsuspendAccount(id, 'Reactivated by staff'),
              ['Account reactivated', `${account.name} can sign in again.`]
            )
          }
          onClose={close}
        >
          {err ? <p className="m-0 text-[14px] text-[#902b20]">{err}</p> : null}
        </AdminConfirmDialog>
      ) : null}
      {modal === 'delete' ? (
        <AccountDeleteDialog
          name={account.name}
          busy={busy}
          error={err}
          onClose={close}
          onSubmit={(reason) =>
            act(
              () => deleteAccount(id, reason),
              [
                'Deletion requested',
                'The account is hidden. A second Super Admin must approve the purge.',
              ]
            )
          }
        />
      ) : null}
      {modal === 'cancel-delete' ? (
        <ReasonDialog
          title={`Cancel the deletion of ${account.firstName}’s account?`}
          body="The account is restored and they can sign in again."
          action="Cancel deletion"
          busy={busy}
          error={err}
          onClose={close}
          onSubmit={(reason) =>
            act(
              () => cancelDeleteAccount(id, reason),
              ['Deletion cancelled', `${account.name}’s account is restored.`]
            )
          }
        />
      ) : null}
      {modal === 'override' ? (
        <AccountOverrideDialog
          account={account}
          busy={busy}
          error={err}
          onClose={close}
          onHistory={close}
          onSubmit={(p) =>
            act(
              () => overrideField(id, p),
              ['Field updated', 'The old value is kept in the admin history.']
            )
          }
        />
      ) : null}
      {modal === 'reverse' && reverseIndex != null ? (
        <ReasonDialog
          title="Reverse this override?"
          body="The field goes back to its previous value. Reversal is possible for 90 days."
          action="Reverse override"
          busy={busy}
          error={err}
          onClose={close}
          onSubmit={(reason) =>
            act(
              () => reverseOverride(id, reverseIndex, reason),
              ['Override reversed', 'The previous value is restored.']
            )
          }
        />
      ) : null}
      {modal === 'merge' ? (
        <MergeDialog
          primaryId={id}
          busy={busy}
          error={err}
          onClose={close}
          onSubmit={(p) =>
            act(
              () => mergeAccounts(p.primary, p.secondary, p.reason),
              ['Accounts merged', 'The duplicate is now inactive and points to this account.']
            )
          }
        />
      ) : null}
      {toastEl}
    </>
  );
};

const ReasonDialog = ({ title, body, action, busy, error, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  return (
    <AdminConfirmDialog
      title={title}
      body={body}
      primary={{ label: busy ? 'Working…' : action, arrow: true }}
      secondary="Back"
      onPrimary={() => reason.trim().length >= 3 && !busy && onSubmit(reason.trim())}
      onClose={onClose}
    >
      <TextInput
        label="Reason (logged)"
        required
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        error={error || undefined}
      />
    </AdminConfirmDialog>
  );
};

const AdminAccountsPage = () => {
  const data = useAdminState();
  const { role } = useAdminSession();
  const navigate = useNavigate();
  const { accountId } = useParams();
  const { pathname } = useLocation();
  const merge = pathname.endsWith('/accounts/merge');
  const modal = data.modal;

  useEffect(() => {
    log('mount', { accountId, merge, q: data.q, modal, role });
  }, [accountId, merge, data.q, modal, role]);

  if (merge) {
    return (
      <AdminFrame data={data} title="Accounts">
        <AccountsList
          data={data}
          role={role}
          openMerge
          onMergeClosed={() => navigate('/admin/accounts')}
        />
      </AdminFrame>
    );
  }

  if (accountId) {
    return (
      <AdminFrame data={data} title="Account detail">
        <AccountDetailScreen data={data} role={role} accountId={accountId} />
      </AdminFrame>
    );
  }

  return (
    <AdminFrame data={data} title="Accounts">
      <AccountsList data={data} role={role} />
    </AdminFrame>
  );
};

export default AdminAccountsPage;
