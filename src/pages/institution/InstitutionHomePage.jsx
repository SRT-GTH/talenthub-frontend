import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import {
  EditHomeBanner,
  EditHomeTray,
  HomeCardChrome,
} from '../../components/sections/talentHome/EditHomePanel.jsx';
import {
  useInstitutionFirstLoginLayout,
  useInstitutionHomeLayout,
} from '../../components/sections/institution/home/institutionHomeLayout.js';
import AgencyChecklistCard from '../../components/sections/agency/home/AgencyChecklistCard.jsx';
import AgencyFeatureCards from '../../components/sections/agency/home/AgencyFeatureCards.jsx';
import AgencyQuickActions from '../../components/sections/agency/home/AgencyQuickActions.jsx';
import InstitutionButton from '../../components/sections/institution/InstitutionButton.jsx';
import InstitutionFrame from '../../components/sections/institution/InstitutionFrame.jsx';
import InstitutionPageHero from '../../components/sections/institution/InstitutionPageHero.jsx';
import { useInstitutionState } from '../../components/sections/institution/institutionState.js';
import { useInstitutionSession } from '../../components/sections/institution/useInstitutionSession.js';
import {
  REGION_DATA_TO,
  regionDataPath,
} from '../../components/sections/institution/institutionNav.js';
import {
  InstitutionMobileHead,
  InstitutionMobileStudents,
} from '../../components/sections/institution/home/InstitutionHomeMobile.jsx';
import InstitutionNextStepCard from '../../components/sections/institution/home/InstitutionNextStepCard.jsx';
import InstitutionReadinessCard from '../../components/sections/institution/home/InstitutionReadinessCard.jsx';
import InstitutionStudentTable from '../../components/sections/institution/home/InstitutionStudentTable.jsx';
import InstitutionTermCard from '../../components/sections/institution/home/InstitutionTermCard.jsx';
import {
  FIRST_LOGIN,
  FIRST_LOGIN_OVERLAY,
  HOME_HERO,
  QUICK_ACTIONS,
  glanceFor,
} from '../../components/sections/institution/home/data/institutionHomeData.js';
import InstitutionWelcome from '../../components/sections/institution/welcome/InstitutionWelcome.jsx';
import InstitutionAggregateView from '../../components/sections/institution/aggregate/InstitutionAggregateView.jsx';
import { useIsDesktop } from '../../hooks/useMediaQuery.js';
import {
  apiMessage,
  institutionHome,
  institutionHomeFirst,
  institutionWelcomeSeen,
} from '../../services/institutionPortal.api.js';
import { getApiErrorCode } from '../../services/apiErrors.js';
import { debug } from '../../utils/debug.js';

const log = debug('InstitutionHomePage');

/*
 * InstitutionHomePage — /institution (Figma 11.2.1a default 8585:9 · 11.2.1b new institution 8588:479 · 11.2.1c mobile 8588:960; welcome modal 11.1.3a, tour 11.1.3b-d).
 * Live:
 *   GET /institution/me (session)    greeting, institution name, accreditation gate, hero counts
 *   GET /institution/home            readiness by programme, roster stats, next step, recent students, the "at a glance" cards
 *                                    (on a full load it was started together with /me: the first load takes that request)
 *   POST /institution/home/welcome-seen   the first time an approved staff member opens the home, the welcome modal opens once and is marked seen
 * The first-login body (checklist + locked cards) shows while the roster is empty (or ?state=new); its "Add your students" step ticks itself once students exist.
 * While the institution is not approved the home redirects to the accreditation page or its status page, unless staff made
 * accreditation optional (verify.required false, ADR-05): then the home opens and a note offers the documents for the Verified badge.
 * "Customise" (hero, and a button under the greeting on phones) turns on edit mode (?edit=1): the cards can be reordered, hidden and added back from the tray, the same
 * behaviour as the talent / parent / recruiter homes (owner decision 2026-12-11). The layout lasts for the session only (no endpoint).
 * Phone (below lg) carries the same cards as the desktop (11.2.1a), with the greeting + Verification on top and the phone student list; the other widgets drawn on 11.2.1c are not built
 * (see institution/home/InstitutionHomeMobile.jsx).
 * Aggregate student data mode (ADR-14, session.studentData.aggregate): the student cards and the recent-students table give way to the
 * totals block (InstitutionAggregateView variant="home"), and nothing points at Credentials (they need the named roster).
 */

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
/** "1 student", "7 students" (the hero sentence reads the live counts). */
const count = (n, one, many = `${one}s`) => `${n ?? 0} ${n === 1 ? one : many}`;

const liveChecklist = (def, total) => {
  const items = def.items.map((it) =>
    it.id === 'students' && total > 0
      ? {
          id: it.id,
          title: it.title,
          sub: `${total} on the roster`,
          state: 'done',
          trailing: 'Done',
        }
      : it.id === 'staff' && it.state !== 'done'
        ? {
            ...it,
            trailing: undefined,
            action: { label: 'Invite', to: '/institution/settings/staff' },
          }
        : it
  );
  const done = items.filter((i) => i.state === 'done').length;
  return {
    ...def,
    items,
    badge: `${done} of ${items.length}${done > 1 ? ' · nice start!' : ''}`,
    pct: Math.round((done / items.length) * 100),
  };
};

const InstitutionHomePage = () => {
  const data = useInstitutionState();
  const session = useInstitutionSession();
  const isDesktop = useIsDesktop();
  const { admin, institution, stats, counts } = session;
  // "approved" here means the portal is open (approved, or accreditation switched off by GTH staff).
  // `closed`: the home request itself answered 403 NOT_ACCREDITED (the portal closed after /me was read). That is a
  // state like "not open", not an error to retry: the page goes to the accreditation pages and asks nothing more.
  const [closed, setClosed] = useState(false);
  const approved = session.verify.open && !closed;
  const optionalVerify = approved && !session.verify.approved;
  const aggregate = session.studentData.aggregate;
  const [home, setHome] = useState(null);
  const [error, setError] = useState('');
  const welcomed = useRef(false);
  const firstLoad = useRef(true);
  const homeLayout = useInstitutionHomeLayout();
  const firstLayout = useInstitutionFirstLoginLayout();
  const [params, setParams] = useSearchParams();
  const editing = params.get('edit') === '1';
  const setEditing = (on) => {
    const next = new URLSearchParams(params);
    if (on) next.set('edit', '1');
    else next.delete('edit');
    setParams(next, { replace: true });
  };

  const load = useCallback(async () => {
    setError('');
    const first = firstLoad.current;
    firstLoad.current = false;
    try {
      setHome(await (first ? institutionHomeFirst() : institutionHome()));
    } catch (err) {
      if (getApiErrorCode(err) === 'NOT_ACCREDITED') {
        log('home: portal not open (NOT_ACCREDITED)');
        setClosed(true);
        return;
      }
      setError(apiMessage(err));
    }
  }, []);

  useEffect(() => {
    if (approved) load();
  }, [approved, load]);

  // First visit after approval: open the welcome once and remember it on the server.
  useEffect(() => {
    if (!approved || welcomed.current || admin.welcomeSeen !== false || data.modal || data.tour)
      return;
    welcomed.current = true;
    log('first visit: welcome');
    data.update({ modal: 'welcome' });
    institutionWelcomeSeen().catch((err) => log('welcome-seen failed', apiMessage(err)));
  }, [approved, admin.welcomeSeen, data]);

  if (!approved) {
    const status = session.verify.status;
    log('gate redirect', status);
    return (
      <Navigate
        to={status === 'none' ? '/institution/accreditation' : '/institution/accreditation/status'}
        replace
      />
    );
  }

  const overlay = data.modal === 'welcome' || Boolean(data.tour);
  const firstLogin = data.state === 'new' || overlay || (home !== null && home.total === 0);
  const vars = {
    first: admin.firstName,
    institution: institution.short || institution.name,
    students: home?.total ?? stats.students,
    pending: stats.pending,
    credentials: stats.credentials,
    scholarships: counts.scholarshipsLive,
    studentsText: count(home?.total ?? stats.students, 'student'),
    pendingText: count(stats.pending, 'record'),
    scholarshipsText: count(counts.scholarshipsLive, 'scholarship'),
  };
  const heroDef = overlay
    ? HOME_HERO.firstLoginOverlay
    : firstLogin
      ? HOME_HERO.firstLogin
      : HOME_HERO.default;
  const actionSet = overlay
    ? QUICK_ACTIONS.firstLoginOverlay
    : firstLogin
      ? QUICK_ACTIONS.firstLogin
      : QUICK_ACTIONS.default;
  const actions = actionSet
    .filter((a) => !aggregate || !/credential/.test(a.id))
    .map((a) => ({
      ...a,
      meta: fill(a.meta, vars),
      to: a.to === REGION_DATA_TO ? regionDataPath(institution.region) : a.to,
    }));
  const baseSetup = overlay ? FIRST_LOGIN_OVERLAY : FIRST_LOGIN;
  const setup = aggregate
    ? {
        ...baseSetup,
        checklist: {
          ...baseSetup.checklist,
          items: baseSetup.checklist.items.filter((i) => !/credential/.test(i.id)),
        },
        cards: {
          ...baseSetup.cards,
          cards: (baseSetup.cards.cards ?? []).filter((c) => !/credential/.test(c.id)),
        },
      }
    : baseSetup;
  const checklist = liveChecklist(setup.checklist, home?.total ?? 0);

  const layout = firstLogin ? firstLayout : homeLayout;
  const editHome = { update: ({ edit }) => setEditing(Boolean(edit)) };
  const customise = () => {
    log('Customise: edit home on');
    setEditing(true);
  };
  const glance = glanceFor(home, institution.short || institution.name);
  const nodes = firstLogin
    ? {
        actions: <AgencyQuickActions actions={actions} />,
        checklist: <AgencyChecklistCard {...checklist} headingId="home-setup" />,
        more: <AgencyFeatureCards {...setup.cards} dashed headingId="home-more" />,
      }
    : {
        actions: <AgencyQuickActions actions={actions} />,
        readiness: aggregate ? (
          <InstitutionAggregateView variant="home" school={institution.short || institution.name} />
        ) : (
          <InstitutionReadinessCard home={home} />
        ),
        overview: aggregate ? null : (
          <div className="grid gap-[24px] xl:grid-cols-[minmax(0,878fr)_minmax(0,427fr)]">
            <InstitutionTermCard home={home} />
            <InstitutionNextStepCard home={home} />
          </div>
        ),
        students: aggregate ? null : isDesktop ? (
          <InstitutionStudentTable home={home} />
        ) : (
          <InstitutionMobileStudents home={home} />
        ),
        glance: aggregate ? null : <AgencyFeatureCards {...glance} headingId="home-glance" />,
      };

  return (
    <InstitutionFrame data={data} title="Home">
      {optionalVerify ? (
        <div
          role="note"
          className="flex flex-wrap items-center justify-between gap-[12px] rounded-[12px] border border-solid border-[#c1d4c4] bg-[#ebf1ec] px-[16px] py-[12px] font-sans text-[14px] leading-[20px] text-[#1c2a21]"
        >
          <span>
            {session.verify.status === 'under-review'
              ? 'Your accreditation documents are with the GTH team. Your portal stays open while they check.'
              : 'Your portal is open. Accreditation is optional: send your documents any time to show the Verified badge.'}
          </span>
          <Link
            to={
              session.verify.status === 'under-review'
                ? '/institution/accreditation/status'
                : '/institution/accreditation?view=list'
            }
            className="font-semibold text-brand-green underline"
          >
            {session.verify.status === 'under-review'
              ? 'See the status'
              : 'Add accreditation documents'}
          </Link>
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-[12px] rounded-[12px] border border-solid border-[#ebc2bd] bg-[#f9ebea] px-[16px] py-[12px] font-sans text-[14px] text-[#902b20]"
        >
          <span>Could not load your students: {error}</span>
          <InstitutionButton size="md" onClick={load}>
            Try again
          </InstitutionButton>
        </div>
      ) : null}
      {editing ? <EditHomeBanner home={editHome} layout={layout} /> : null}
      {isDesktop ? (
        <InstitutionPageHero
          title={fill(heroDef.title, vars)}
          subtitle={fill(heroDef.subtitle, vars)}
          actions={
            <InstitutionButton size="md" onClick={customise}>
              {heroDef.action}
            </InstitutionButton>
          }
          className={firstLogin ? '[&_h1]:text-[22px] [&_h1]:leading-[28px]' : undefined}
        />
      ) : (
        <InstitutionMobileHead session={session} onCustomize={customise} />
      )}
      {layout.onPage
        .filter((c) => nodes[c.id])
        .map((c) => (
          <HomeCardChrome key={c.id} id={c.id} editing={editing} layout={layout}>
            {nodes[c.id]}
          </HomeCardChrome>
        ))}
      {editing ? <EditHomeTray layout={layout} /> : null}
      <InstitutionWelcome data={data} />
    </InstitutionFrame>
  );
};

export default InstitutionHomePage;
