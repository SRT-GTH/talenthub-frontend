import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRecruiterShell } from '../../../hooks/useRecruiterShell.js';
import { fetchReceivedApplications } from '../../../services/recruiterPipeline.api.js';
import {
  KYB_TYPE_IDS,
  kybErrorText,
  uploadKybDocument,
} from '../../../services/recruiterCompany.api.js';
import { refreshRecruiterShell } from '../../../services/recruiterShell.api.js';
import { liveHero, liveJobs, livePipeline } from './liveDashboard.js';
import { useLiveHomeExtras } from './useLiveHomeExtras.js';
import { debug } from '../../../utils/debug.js';
import useScopedRoundedFont from '../../../hooks/useScopedRoundedFont.js';
import BannerToast from '../../ui/BannerToast.jsx';
import Callout from '../../ui/Callout.jsx';
import FilterSelect from '../../ui/FilterSelect.jsx';
import DashboardShell from '../dashboard/DashboardShell.jsx';
import ActiveJobsWidget from './ActiveJobsWidget.jsx';
import DashHero from './DashHero.jsx';
import DashboardSkeleton, { WorkspaceSidebarSkeleton } from './DashboardSkeleton.jsx';
import FeedbackWidget from './FeedbackWidget.jsx';
import OrgLinkCard from './OrgLinkCard.jsx';
import OrgSwitcher from './OrgSwitcher.jsx';
import PipelineWidget from './PipelineWidget.jsx';
import SkillsWidget from './SkillsWidget.jsx';
import TalentsWidget from './TalentsWidget.jsx';
import VerificationWidget from './VerificationWidget.jsx';
import { liveDocs } from './liveKybDocs.js';
import WorkspaceSidebar from './WorkspaceSidebar.jsx';
import { CloseJobDialog, PauseJobDialog } from './JobDialogs.jsx';
import { InviteDialog } from './TalentDialogs.jsx';
import StageDrawer from './StageDrawer.jsx';
import UploadDialog from './UploadDialog.jsx';
import SearchPanel from './SearchPanel.jsx';
import { LanguageMenu, RecruiterNotificationsPanel } from './TopBarPanels.jsx';
import { FeedbackDialog, MyFeedbackPanel } from './FeedbackParts.jsx';
import { dashIcons } from './recruiterDashboardIcons.js';
import { RECRUITER_NOTIFICATION_TARGETS } from '../recruiterSettings/help/useRecruiterTopBarPanels.jsx';
import { closeOtherNavPopups } from '../../../utils/navPopups.js';
import {
  HERO,
  JOBS,
  JOBS_TOASTS,
  ORGS,
  ORG_TOASTS,
  PENDING_BANNER,
  PIPELINE,
  PIPELINE_FILTER,
  SKILLS,
  SKILLS_INDUSTRIES,
  SKILLS_REGIONS,
  SKILLS_STATES,
  TALENTS,
  TALENT_FILTER,
  TALENT_TOASTS,
  VERIFICATION_TOASTS,
  FEEDBACK,
  FEEDBACK_TOASTS,
  NOTIFICATIONS_PANEL,
  VERIFICATION,
} from './recruiterDashboardData.js';
import { EditHomeBanner, EditHomeTray, HomeCardChrome } from '../talentHome/EditHomePanel.jsx';
import { useRecruiterHomeLayout } from './recruiterHomeLayout.js';
import { useRecruiterDashboardState } from './useRecruiterDashboardState.js';

const log = debug('RecruiterDashboard');

/*
 * RecruiterDashboardSection — the recruiter dashboard (Figma file OHG2xsfCCskT8xEn356njv, canvas "Recruiter - Dashboard" 10005:38660, US-7.3-01 … 07).
 * One page, many states, every state in the URL: see useRecruiterDashboardState and wiki/recruiter-dashboard.md for the frame → URL table.
 * Chrome: DashboardShell with the org switcher in the top bar and the workspace rail (`renderSidebar`); the widgets are separate components.
 * ⚠️ ASSUMPTION: the org name in the copy ("Live roles for …", "KYB · …") follows the selected organisation; Figma keeps "MTN Ghana" in every frame, even after switching.
 */
const SWITCH_DELAY_MS = 900;

/* Where the hero chips, the no-affiliation card and the jobs states lead. Figma links none of them (the hero chips only swap to their hover
   variant), so these are the app's own screens: ⚠️ ASSUMPTION for "Edit profile" (Settings > Account, "how you appear to candidates"),
   the affiliation hand-offs (the onboarding organisation and type steps) and "Contact support" (Help and support). */
const QUICK_ACTION_TARGETS = {
  search: '/recruiter/talent-search',
  post: '/recruiter/job-postings/new',
  edit: '/recruiter/settings?tab=account',
};
const AFFILIATION_TARGETS = {
  request: '/onboarding/recruiter/organisation',
  create: '/onboarding/recruiter/organisation/create',
  freelancer: '/onboarding/recruiter/type',
};
const JOBS_STATE_TARGETS = { empty: '/recruiter/job-postings/new', suspended: '/recruiter/help' };

const RecruiterDashboardSection = () => {
  // Figma draws the dashboard in SF Pro Rounded (bundled as `GTH Parent Rounded`); scoped to this screen.
  useScopedRoundedFont('data-recruiter-ui');
  const state = useRecruiterDashboardState();
  const { loading, panel, toast, set, get } = state;
  const navigate = useNavigate();
  // Signed-in recruiter: the page shows their own organisation, jobs and counts (null = demo, the Figma states).
  const shell = useRecruiterShell();
  const isLive = Boolean(shell);
  const [apps, setApps] = useState([]);
  useEffect(() => {
    if (!isLive) return undefined;
    let alive = true;
    fetchReceivedApplications()
      .then((list) => alive && setApps(list))
      .catch((err) => log.error('applications failed:', err?.response?.status || err?.message));
    return () => {
      alive = false;
    };
  }, [isLive]);
  const liveOrg = isLive
    ? {
        id: shell.orgId || 'live',
        name: shell.orgName || '\u2014',
        meta: `Recruiter \u00b7 ${shell.plan?.label || 'Free'} plan`,
        logo: 'personal',
        logoUrl: shell.logoUrl,
        status: 'active',
      }
    : null;
  const org = liveOrg || state.org;
  const single = isLive || state.single;
  const pending = isLive ? false : state.pending;
  const noOrg = isLive ? Boolean(shell.fullName) && !shell.orgName : state.noOrg;
  const hero = useMemo(() => (isLive ? liveHero(shell, apps) : HERO), [isLive, shell, apps]);
  const jobsLive = useMemo(
    () => (isLive ? liveJobs(shell.jobList, apps) : null),
    [isLive, shell, apps]
  );
  const pipelineLive = useMemo(
    () => (isLive ? livePipeline(shell.applicantsByStage) : null),
    [isLive, shell]
  );
  // Live Feedback / Recommended talents / In-demand skills (useLiveHomeExtras). Region "national" = all of Ghana.
  const liveRegion = get('region', 'national');
  const liveRegionName =
    liveRegion === 'national'
      ? ''
      : SKILLS_REGIONS.options.find((o) => o.value === liveRegion)?.label || '';
  const extras = useLiveHomeExtras({
    isLive,
    apps,
    jobs: isLive ? shell.jobList : [],
    region: liveRegionName,
  });
  const [editParams, setEditParams] = useSearchParams();
  const layout = useRecruiterHomeLayout();
  const editing = editParams.get('edit') === '1';
  const setEditing = (on) => {
    const next = new URLSearchParams(window.location.search);
    if (on) next.set('edit', '1');
    else next.delete('edit');
    setEditParams(next, { replace: true });
  };
  const editHome = { update: ({ edit }) => setEditing(Boolean(edit)) };
  const customize = () => {
    log('Customize: edit home on');
    setEditing(true);
  };
  const card = (id, node) => (
    <HomeCardChrome key={id} id={id} editing={editing} layout={layout}>
      {node}
    </HomeCardChrome>
  );
  const switchTimer = useRef(null);
  const go = (what, to) => {
    log('navigate', { what, to });
    navigate(to);
  };

  useEffect(() => {
    log('mount', { org: org.id, single, pending, noOrg, loading, panel, toast });
  }, [org.id, single, pending, noOrg, loading, panel, toast]);

  useEffect(() => () => window.clearTimeout(switchTimer.current), []);

  const handleSelectOrg = (orgId) => {
    log('branch: switch org ->', orgId);
    set({ panel: '', org: orgId, loading: '1', toast: '' });
    window.clearTimeout(switchTimer.current);
    switchTimer.current = window.setTimeout(() => {
      set({ loading: '', toast: orgId === 'hubtel' || orgId === 'mtn' ? 'switched' : '' });
    }, SWITCH_DELAY_MS);
  };

  // Two copies exist (top bar at lg+, in the page content below lg); each keys its own open state so only the visible one reacts to clicks.
  const renderOrgSwitcher = (key) => (
    <OrgSwitcher
      org={org}
      single={single}
      open={panel === key}
      onOpenChange={(open) =>
        set(open ? { ...closeOtherNavPopups('recruiter', 'panel'), panel: key } : { panel: '' })
      }
      onSelect={handleSelectOrg}
      onRequest={() => go('request affiliation', AFFILIATION_TARGETS.request)}
    />
  );
  const orgSwitcher = renderOrgSwitcher('org');

  const sortValue = get('sort', 'urgent');
  const menuJobId = get('jobMenu');
  const dialog = get('dialog');
  const dialogJob = JOBS.find((job) => job.id === get('job', 'marketing-intern')) ?? JOBS[1];
  const pausedIds = get('paused') ? get('paused').split(',').filter(Boolean) : [];
  const jobsState = ['empty', 'suspended', 'error'].includes(get('jobs')) ? get('jobs') : '';

  const handleRowAction = (action, jobId) => {
    log('branch: job row action', { action, jobId });
    if (isLive) {
      // The job postings page owns the live pause / close dialogs.
      const modal = { pause: 'pause', close: 'close-applicants' }[action];
      if (modal) navigate(`/recruiter/job-postings?modal=${modal}&posting=${jobId}`);
      else if (action === 'view') navigate(`/recruiter/application-pipeline?posting=${jobId}`);
      else if (action === 'edit') navigate(`/recruiter/job-postings/${jobId}/edit`);
      set({ jobMenu: '' });
      return;
    }
    if (action === 'pause' || action === 'close') {
      set({ jobMenu: '', dialog: action, job: jobId });
    } else if (action === 'view' || action === 'edit') {
      // The posting detail / edit pages (Job Postings canvas JM-01 / JM-03); mock data shows one posting for every id.
      go(`job ${action}`, `/recruiter/job-postings/${jobId}${action === 'edit' ? '/edit' : ''}`);
    } else {
      set({ jobMenu: '' });
    }
  };

  const talentsJob = get('talentsJob', 'junior-accountant');
  const talentsJobOption =
    TALENT_FILTER.options.find((option) => option.value === talentsJob) ?? TALENT_FILTER.options[1];
  const talentOptions = TALENT_FILTER.options.map((option) => ({
    ...option,
    icon: dashIcons.jobFilterOptionBriefcase,
  }));
  const talentsState = ['loading', 'empty'].includes(get('talents')) ? get('talents') : '';
  const savedIds = get('saved') ? get('saved').split(',').filter(Boolean) : [];
  const inviteTalent =
    TALENTS.cards.find((card) => card.id === get('talent', 'akua')) ?? TALENTS.cards[0];

  const handleSave = (id) => {
    const already = savedIds.includes(id);
    log('branch: talent save toggled', { id, already });
    set({
      saved: (already ? savedIds.filter((x) => x !== id) : [...savedIds, id]).join(','),
      toast: already ? '' : 'saved',
    });
  };

  const pipelineJob = get('pipelineJob', 'all');
  const pipelineJobOption =
    PIPELINE_FILTER.options.find((option) => option.value === pipelineJob) ??
    PIPELINE_FILTER.options[0];
  const pipelineOptions = PIPELINE_FILTER.options.map((option) => ({
    ...option,
    icon: dashIcons.jobFilterOptionBriefcase,
  }));
  const pipelineState = ['empty', 'loading'].includes(get('pipeline')) ? get('pipeline') : '';
  const drawerStage = PIPELINE.stages.find((stage) => stage.id === get('stage')) ?? null;

  const region = get('region', 'accra');
  const industry = get('industry', 'all');
  const regionOptions = SKILLS_REGIONS.options.map((option) =>
    option.icon ? { ...option, icon: dashIcons[option.icon] } : option
  );
  const industryOptions = SKILLS_INDUSTRIES.options.map((option) => ({
    ...option,
    icon: dashIcons[option.icon],
  }));
  const skillsState =
    region === 'upper-west'
      ? 'sparse'
      : region === 'tamale' && industry === 'agriculture'
        ? 'none'
        : '';
  const regionLabel =
    skillsState === 'none'
      ? SKILLS_STATES.none.regionLabel
      : (regionOptions.find((option) => option.value === region)?.label ?? SKILLS.region);
  const industryLabel =
    skillsState === 'none'
      ? SKILLS_STATES.none.industryLabel
      : (industryOptions.find((option) => option.value === industry)?.label ?? SKILLS.industry);

  const feedbackCandidate =
    FEEDBACK.pending.find((item) => item.id === get('candidate', 'elena')) ?? FEEDBACK.pending[0];
  const feedbackInitial =
    get('draft') === 'short' && !isLive
      ? { rating: 4, levels: { Communication: 'Strong' }, text: 'Good interview.' }
      : {};

  const handlePaused = () => {
    log('branch: job paused', dialogJob.id);
    set({
      dialog: '',
      job: '',
      toast: 'paused',
      paused: [...new Set([...pausedIds, dialogJob.id])].join(','),
    });
  };

  const toastCopy = toast
    ? (ORG_TOASTS[toast] ??
      JOBS_TOASTS[toast] ??
      TALENT_TOASTS[toast] ??
      VERIFICATION_TOASTS[toast] ??
      FEEDBACK_TOASTS[toast] ??
      (toast === 'offline' ? NOTIFICATIONS_PANEL.offline : null))
    : null;

  const blocks = {
    jobs: (
      <>
        <div className="grid grid-cols-[minmax(0,900fr)_minmax(0,413fr)] items-stretch gap-[16px] max-xl:grid-cols-1">
          <ActiveJobsWidget
            org={org.name}
            {...(jobsLive
              ? {
                  jobs: jobsLive,
                  chip: `${jobsLive.length} active`,
                  onViewAll: () => navigate('/recruiter/job-postings'),
                }
              : {})}
            readOnly={pending}
            sort={{
              value: sortValue,
              onChange: (value) => set({ sort: value === 'urgent' ? '' : value }),
              open: get('menu') === 'sort',
              onOpenChange: (open) => set({ menu: open ? 'sort' : '' }),
            }}
            menuJobId={menuJobId}
            onMenu={(id) => set({ jobMenu: id })}
            onRowAction={handleRowAction}
            pausedIds={pausedIds}
            jobsState={isLive && !jobsLive.length ? 'empty' : jobsState}
            onStateAction={(kind) => {
              log('branch: jobs state action', kind);
              if (kind === 'error') set({ jobs: '' });
              else if (JOBS_STATE_TARGETS[kind]) go(`jobs ${kind}`, JOBS_STATE_TARGETS[kind]);
            }}
          />
          {/* Signed in: no KYB state is drawn until the real one has arrived (a placeholder read "Not verified"). */}
          {isLive && !shell.kyb ? null : (
            <VerificationWidget
              org={org.name}
              live={isLive ? shell.kyb : null}
              readOnly={pending}
              variant={
                isLive
                  ? shell.kyb?.verified
                    ? 'verified'
                    : ''
                  : ['verified', 'rejected', 'owner'].includes(get('verify'))
                    ? get('verify')
                    : ''
              }
              onUpload={() => set({ dialog: 'upload', step: 'choose' })}
              onNotifyOwner={() => {
                log('branch: notify the org owner (confirm in place, no endpoint yet)');
                set({ toast: 'ownerNotified' });
              }}
            />
          )}
        </div>
      </>
    ),
    pipeline: (
      <>
        <div className="grid grid-cols-[minmax(0,900fr)_minmax(0,413fr)] items-stretch gap-[16px] max-xl:grid-cols-1">
          <PipelineWidget
            live={pipelineLive}
            readOnly={pending}
            state={
              isLive
                ? !pipelineLive
                  ? 'loading'
                  : pipelineLive.empty
                    ? 'empty'
                    : ''
                : pipelineState
            }
            selectedStage={get('stage')}
            window={get('window', '30d')}
            onWindowChange={(value) => set({ window: value === '30d' ? '' : value })}
            jobFilter={
              isLive ? null : (
                <FilterSelect
                  label={pipelineJobOption.label}
                  icon={dashIcons.briefcaseFilter}
                  options={pipelineOptions}
                  value={pipelineJob}
                  onChange={(value) => set({ pipelineJob: value === 'all' ? '' : value })}
                  open={get('menu') === 'pipeline'}
                  onOpenChange={(open) => set({ menu: open ? 'pipeline' : '' })}
                  menuLabel={PIPELINE_FILTER.label}
                  width={260}
                  ariaLabel="Filter pipeline by opportunity"
                />
              )
            }
            onStage={(id) => set({ stage: get('stage') === id ? '' : id })}
            onInvite={() => {
              log('invite recommended talents: scroll to the talents widget');
              document
                .getElementById('dash-talents')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
          {isLive ? (
            <FeedbackWidget
              live={{ pending: extras.pending }}
              tab="give"
              onLeaveFeedback={(id) => {
                const item = extras.pending.find((p) => p.id === id);
                navigate(
                  `/recruiter/application-pipeline?posting=${item?.jobId || ''}&feedback=${id}`
                );
              }}
            />
          ) : (
            <FeedbackWidget
              readOnly={pending}
              tab={get('feedback', 'give')}
              onTabChange={(value) => set({ feedback: value === 'give' ? '' : value })}
              mine={<MyFeedbackPanel />}
              withdrewId={get('withdrew')}
              onLeaveFeedback={(id) => set({ dialog: 'feedback', candidate: id })}
            />
          )}
        </div>
      </>
    ),
    talents: (
      <>
        {isLive && extras.openJobs.length ? (
          <TalentsWidget
            state={
              extras.talents.status === 'loading' || extras.talents.status === 'idle'
                ? 'loading'
                : extras.talents.status === 'empty'
                  ? 'empty'
                  : ''
            }
            cards={extras.talents.cards}
            canSave={false}
            groupLabel={`Top matches for ${extras.openJobs.find((j) => j.id === extras.jobId)?.title || 'your posting'}`}
            groupCount={`${extras.talents.cards.length} candidate${extras.talents.cards.length === 1 ? '' : 's'}`}
            seeAllTo={`/recruiter/talent-search?job=${extras.jobId}&tab=top-matches`}
            jobFilter={
              extras.openJobs.length > 1 ? (
                <FilterSelect
                  label={`Job: ${extras.openJobs.find((j) => j.id === extras.jobId)?.title || ''}`}
                  icon={dashIcons.briefcaseFilter}
                  options={extras.openJobs.map((j) => ({
                    value: j.id,
                    label: j.title,
                    icon: dashIcons.jobFilterOptionBriefcase,
                  }))}
                  value={extras.jobId}
                  onChange={(value) => {
                    extras.setTalentJobId(value);
                    set({ menu: '' });
                  }}
                  open={get('menu') === 'talents'}
                  onOpenChange={(open) => set({ menu: open ? 'talents' : '' })}
                  menuLabel={TALENT_FILTER.label}
                  width={260}
                  ariaLabel="Recommended talents for which posting"
                />
              ) : null
            }
            onView={() => navigate(`/recruiter/talent-search?job=${extras.jobId}&tab=top-matches`)}
            onInvite={() =>
              navigate(`/recruiter/talent-search?job=${extras.jobId}&tab=top-matches`)
            }
            onRefine={() => navigate(`/recruiter/job-postings/${extras.jobId}/edit`)}
          />
        ) : null}
        {isLive ? null : (
          <TalentsWidget
            readOnly={pending}
            state={talentsState}
            savedIds={savedIds}
            hintId={get('hint')}
            onHint={(id) => set({ hint: id })}
            jobFilter={
              <FilterSelect
                label={`Job: ${talentsJobOption.label}`}
                icon={dashIcons.briefcaseFilter}
                options={talentOptions}
                value={talentsJob}
                onChange={(value) =>
                  set({ talentsJob: value === 'junior-accountant' ? '' : value })
                }
                open={get('menu') === 'talents'}
                onOpenChange={(open) => set({ menu: open ? 'talents' : '' })}
                menuLabel={TALENT_FILTER.label}
                width={260}
                ariaLabel="Filter recommended talents by job"
              />
            }
            onInvite={(id) => set({ dialog: 'invite', talent: id })}
            onSave={handleSave}
            onView={(id) => {
              // The talent profile page (the candidate profile screens); the card passes what it knows. Hidden-identity cards have no name: they stay on the dashboard.
              const card = TALENTS.cards.find((c) => c.id === id);
              if (!card?.name) {
                set({ hint: id });
                return;
              }
              const q = new URLSearchParams({
                name: card.name,
                headline: card.sub || '',
                fit: String(parseInt(card.fit, 10) || ''),
                back: '/recruiter/home',
              });
              go(`view talent ${id}`, `/recruiter/talent-search/${id}?${q}`);
            }}
            onRefine={() => go('edit job descriptions', '/recruiter/job-postings')}
          />
        )}
      </>
    ),
    skills: (
      <>
        {isLive ? (
          <SkillsWidget
            liveBands={extras.skills.bands}
            subtitle={`Last 30 days · ${liveRegionName || 'All of Ghana'} · postings on Ghana Talent Hub by role`}
            state={extras.skills.status === 'live' && !extras.skills.bands.length ? 'sparse' : ''}
            stateCopy={{
              subtitle: `Last 30 days · ${liveRegionName || 'All of Ghana'}`,
              title: 'No postings to rank yet',
              body: `${liveRegionName || 'Ghana Talent Hub'} had no published postings in the last 30 days.`,
              ...(liveRegionName ? {} : { action: 'Refresh' }),
            }}
            footnote="Counts every employer’s published postings; pay is per month in GHS where posted."
            onSwitchNational={() => set({ region: '' })}
            filters={
              <FilterSelect
                label={liveRegionName || 'Ghana · National'}
                icon={dashIcons.mapPinRegion}
                options={regionOptions}
                value={liveRegion}
                onChange={(value) => set({ region: value === 'national' ? '' : value, menu: '' })}
                open={get('menu') === 'region'}
                onOpenChange={(open) => set({ menu: open ? 'region' : '' })}
                width={260}
                ariaLabel="Region"
              />
            }
          />
        ) : null}
        {isLive ? null : (
          <SkillsWidget
            readOnly={pending}
            national={region === 'national'}
            state={skillsState}
            onSwitchNational={() => set({ region: 'national' })}
            onClearIndustry={() => set({ industry: '' })}
            filters={
              <>
                <FilterSelect
                  label={regionLabel}
                  icon={dashIcons.mapPinRegion}
                  options={regionOptions}
                  value={region}
                  onChange={(value) => set({ region: value === 'accra' ? '' : value })}
                  open={get('menu') === 'region'}
                  onOpenChange={(open) => set({ menu: open ? 'region' : '' })}
                  width={260}
                  ariaLabel="Region"
                />
                <FilterSelect
                  label={industryLabel}
                  icon={dashIcons.buildingIndustry}
                  options={industryOptions}
                  value={industry}
                  onChange={(value) => set({ industry: value === 'all' ? '' : value })}
                  open={get('menu') === 'industry'}
                  onOpenChange={(open) => set({ menu: open ? 'industry' : '' })}
                  width={220}
                  ariaLabel="Industry"
                />
              </>
            }
          />
        )}
      </>
    ),
  };

  return (
    <DashboardShell
      orgSlot={orgSwitcher}
      panels={{
        searchQuery: get('q'),
        // Opening a pop-up closes every other one in the bar (utils/navPopups.js).
        onSearchInput: (value) =>
          set({ ...closeOtherNavPopups('recruiter', 'panel'), panel: 'search', q: value }),
        onSearchFocus: () => {
          if (panel !== 'search')
            set({ ...closeOtherNavPopups('recruiter', 'panel'), panel: 'search' });
        },
        search:
          panel === 'search' ? (
            <SearchPanel
              query={get('q')}
              onClose={() => set({ panel: '', q: '' })}
              onNavigate={(to) => go('search result', to)}
              live={isLive ? { jobs: shell.jobList, apps } : null}
            />
          ) : null,
        onNotifications: () =>
          set(
            panel === 'notifications' || panel === 'notifications-empty'
              ? { panel: '' }
              : { ...closeOtherNavPopups('recruiter', 'panel'), panel: 'notifications' }
          ),
        notifications:
          panel === 'notifications' || panel === 'notifications-empty' ? (
            <RecruiterNotificationsPanel
              empty={panel === 'notifications-empty'}
              onClose={() => set({ panel: '' })}
              onNavigate={(action) => {
                const to = RECRUITER_NOTIFICATION_TARGETS[action];
                if (to) go(`notification ${action}`, to);
                else {
                  log('notifications panel action:', action);
                  // Mark all as read: the "All caught up" view (confirm in place; no endpoint call from the demo panel).
                  if (action === 'mark-all-read') set({ panel: 'notifications-empty' });
                }
              }}
            />
          ) : null,
        onLanguage: () =>
          set(
            panel === 'language'
              ? { panel: '' }
              : { ...closeOtherNavPopups('recruiter', 'panel'), panel: 'language' }
          ),
        language:
          panel === 'language' ? (
            <LanguageMenu onClose={() => set({ panel: '' })} onChange={() => set({ panel: '' })} />
          ) : null,
        a11yOpen: panel === 'a11y',
        onA11y: (open) =>
          set(
            open ? { ...closeOtherNavPopups('recruiter', 'panel'), panel: 'a11y' } : { panel: '' }
          ),
      }}
      renderSidebar={({ collapsed, onToggle }) =>
        collapsed ? null : loading ? (
          <WorkspaceSidebarSkeleton />
        ) : (
          <WorkspaceSidebar onToggle={onToggle} />
        )
      }
    >
      <div className="flex w-full flex-col gap-[16px] py-[28px] pl-[clamp(16px,2.3vw,40px)] pr-[clamp(16px,3.24vw,56px)] max-md:gap-[12px] max-md:py-[12px]">
        <div className="lg:hidden">{renderOrgSwitcher('org-inline')}</div>

        {loading ? (
          <DashboardSkeleton org={org.name} />
        ) : (
          <>
            {editing && !noOrg ? <EditHomeBanner home={editHome} layout={layout} /> : null}

            <DashHero
              data={hero}
              summary={isLive ? hero.summary : noOrg ? HERO.noOrg : HERO.summary(org.name)}
              onQuickAction={(id) => go(`quick action ${id}`, QUICK_ACTION_TARGETS[id])}
              onCustomize={customize}
            />

            {/* D06: Figma draws the read-only notice under the hero, above the cards. */}
            {pending ? (
              <Callout
                icon={dashIcons.clockPendingBanner}
                title={PENDING_BANNER.title}
                action={
                  <button
                    type="button"
                    onClick={() => handleSelectOrg('none')}
                    className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-[6px] rounded-[10px] border border-solid border-[#1c2a21]/30 bg-white px-[12px] font-sans text-[12px] leading-[20px] font-medium tracking-[0.2px] text-[#1c2a21] shadow-[0_2px_0_rgba(17,17,17,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                  >
                    <img
                      src={dashIcons.userSwitchPersonal}
                      alt=""
                      aria-hidden="true"
                      className="size-[14px]"
                    />
                    {PENDING_BANNER.action}
                  </button>
                }
              >
                {PENDING_BANNER.body}
              </Callout>
            ) : null}

            {noOrg ? (
              <OrgLinkCard
                onRequest={() => go('request affiliation', AFFILIATION_TARGETS.request)}
                onCreate={() => go('create organisation', AFFILIATION_TARGETS.create)}
                // Signed in with no organisation the recruiter is already a freelancer: the next step is posting under their own name. The demo keeps the type step.
                onFreelancer={() =>
                  go(
                    'continue as freelancer',
                    isLive ? QUICK_ACTION_TARGETS.post : AFFILIATION_TARGETS.freelancer
                  )
                }
              />
            ) : (
              <>
                <div className="flex flex-col gap-[16px]">
                  {layout.onPage.map((c) => card(c.id, blocks[c.id]))}
                </div>
                {editing ? <EditHomeTray layout={layout} /> : null}
              </>
            )}
          </>
        )}
      </div>

      {dialog === 'pause' ? (
        <PauseJobDialog
          job={dialogJob}
          onCancel={() => set({ dialog: '', job: '' })}
          onConfirm={handlePaused}
        />
      ) : null}
      {dialog === 'close' ? (
        <CloseJobDialog
          job={dialogJob}
          onCancel={() => set({ dialog: '', job: '' })}
          onConfirm={(result) => {
            log('branch: job closed', { job: dialogJob.id, ...result });
            set({ dialog: '', job: '' });
          }}
        />
      ) : null}

      {dialog === 'invite' ? (
        <InviteDialog
          talent={inviteTalent}
          onCancel={() => set({ dialog: '', talent: '' })}
          onConfirm={() => {
            log('branch: invite sent', inviteTalent.id);
            set({ dialog: '', talent: '', toast: 'invited' });
          }}
        />
      ) : null}

      {drawerStage ? (
        <StageDrawer
          stage={drawerStage}
          onClose={() => set({ stage: '' })}
          live={isLive ? { apps, jobs: shell.jobList || [] } : null}
        />
      ) : null}

      {dialog === 'upload' ? (
        <UploadDialog
          org={org.name}
          step={get('step') === 'uploading' ? 'uploading' : 'choose'}
          onCancel={() => set({ dialog: '', step: '' })}
          onDone={() => set({ dialog: '', step: '', toast: isLive ? 'kyb-uploaded' : 'uploaded' })}
          // Signed in: the real KYB upload (US-7.3-05), preset to the first missing document; the widget refreshes after.
          onUploadFile={
            isLive
              ? async (file, type) => {
                  log('kyb upload', type);
                  try {
                    await uploadKybDocument(file, KYB_TYPE_IDS[type]);
                  } catch (err) {
                    log.error('kyb upload failed', err?.response?.status || err?.message);
                    throw new Error(kybErrorText(err));
                  }
                  await refreshRecruiterShell().catch(() => null);
                }
              : undefined
          }
          defaultType={isLive ? shell.kyb?.missing?.[0]?.label : undefined}
          // Radio rows with the document statuses: signed in, only what the backend reports; demo, the drawn three (D51).
          documents={
            isLive
              ? shell.kyb
                ? liveDocs(shell.kyb).filter((d) => KYB_TYPE_IDS[d.label])
                : null
              : ['tin', 'licence', 'registration'].map((id) =>
                  VERIFICATION.documents.find((d) => d.id === id)
                )
          }
        />
      ) : null}

      {dialog === 'feedback' ? (
        <FeedbackDialog
          candidate={{
            name: feedbackCandidate.name.split(' · ')[0],
            role: feedbackCandidate.name.split(' · ')[1],
            date: feedbackCandidate.due.replace(/^Interviewed /, '').split(' · ')[0],
          }}
          initial={feedbackInitial}
          onCancel={() => set({ dialog: '', candidate: '', draft: '' })}
          onSubmit={() => {
            log('branch: feedback sent', feedbackCandidate.id);
            set({ dialog: '', candidate: '', draft: '', toast: 'sent' });
          }}
        />
      ) : null}

      {toastCopy ? (
        <BannerToast
          tone={toastCopy.tone}
          title={toastCopy.title}
          message={typeof toastCopy.body === 'function' ? toastCopy.body(org.name) : toastCopy.body}
          actionLabel={toastCopy.action}
          onAction={() => {
            if (toast === 'paused') set({ paused: '' });
            else if (toast === 'saved') set({ saved: '' });
            else handleSelectOrg(ORGS[0].id);
          }}
          onClose={() => set({ toast: '' })}
        />
      ) : null}
    </DashboardShell>
  );
};

export default RecruiterDashboardSection;
