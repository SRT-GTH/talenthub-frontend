import { useEffect, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import '../../styles/talentA11y.css';
import { debug } from '../../utils/debug.js';
import { ensurePlayfulFont } from '../../utils/ensurePlayfulFont.js';
import DashboardShell from '../../components/sections/dashboard/DashboardShell.jsx';
import UiStyleScope from '../../components/shared/UiStyleScope.jsx';
import AskBuddyFab from '../../components/sections/talentHome/AskBuddyFab.jsx';
import JobDetailScreen from '../../components/sections/talentJobs/JobDetailScreen.jsx';
import JobsDialogs from '../../components/sections/talentJobs/JobsDialogs.jsx';
import InlineState from '../../components/ui/InlineState.jsx';
import { useTalentJobsState } from '../../components/sections/talentJobs/talentJobsState.js';
import { useLiveJobs } from '../../components/sections/talentJobs/useLiveJobs.js';
import {
  JOB_DETAILS,
  JOB_INDEX,
  JOB_LIST,
  applyJobsData,
  jobById,
} from '../../components/sections/talentJobs/talentJobsData.js';
import {
  IPMC_JOB,
  IPMC_JOB_DETAIL,
} from '../../components/sections/profileFilling/opportunityGuidance/opportunityGuidanceData.js';

const log = debug('OpportunityJobPage');

/*
 * OpportunityJobPage - `/opportunity-guidance/job?job=ipmc-junior-python-instructor`.
 * Figma 9222:120257 "J-02 . Focused . Posting detail . Accra Tech (public)" - the finished Talent Jobs J-02 detail screen
 * (components/sections/talentJobs) drawn for the IPMC Ghana "Junior Python Instructor" role that Career Buddy's third match
 * card opens. The layout is the existing JobDetailScreen; only the data differs, so this page registers the IPMC role in the
 * Talent Jobs demo bindings while it is mounted (and removes it on unmount) instead of editing the finished Jobs files.
 * Same URL params as /job-postings (`apply=preview`, `state=applied` ...), `rail=collapsed` for the icon rail.
 * Any other job id is fed to the same screen from the talent's job feed (AnyJobView below; no id goes back to /job-postings).
 *
 * ⚠️ ASSUMPTION: the breadcrumb reads "Opportunities / Junior Python Instructor" (Figma's frame still says "Data Analyst",
 * a leftover from the Accra Tech original); the frame is named "Accra Tech (public)" but draws IPMC Ghana data.
 */
const registerIpmcJob = () => {
  applyJobsData(null); // the demo bindings (this page never shows the live feed)
  if (!JOB_LIST.some((j) => j.id === IPMC_JOB.id)) JOB_LIST.push(IPMC_JOB);
  if (JOB_INDEX !== JOB_LIST && !JOB_INDEX.some((j) => j.id === IPMC_JOB.id))
    JOB_INDEX.push(IPMC_JOB);
  JOB_DETAILS[IPMC_JOB.id] = IPMC_JOB_DETAIL;
};

const unregisterIpmcJob = () => {
  for (const list of [JOB_LIST, JOB_INDEX]) {
    const at = list.findIndex((j) => j.id === IPMC_JOB.id);
    if (at >= 0) list.splice(at, 1);
  }
  delete JOB_DETAILS[IPMC_JOB.id];
};

const IpmcJobView = () => {
  const urlState = useTalentJobsState();
  // Registered during render so the first paint already has the role; removed again when the page unmounts.
  useMemo(registerIpmcJob, []);
  const jobs = useMemo(() => ({ ...urlState, data: { status: 'demo', version: 0 } }), [urlState]);
  const known = urlState.job === IPMC_JOB.id;

  useEffect(() => {
    ensurePlayfulFont();
    registerIpmcJob();
    return unregisterIpmcJob;
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-talent-home', '');
    return () => document.documentElement.removeAttribute('data-talent-home');
  }, []);

  useEffect(() => {
    log('mount', { job: urlState.job, apply: urlState.apply, rail: urlState.rail });
  }, [urlState.job, urlState.apply, urlState.rail]);

  if (!known) return <Navigate to="/job-postings" replace />;

  return (
    <DashboardShell
      role="talent"
      activeNav="jobs"
      talentHome={jobs}
      rail={jobs.rail}
      onToggleRail={() => jobs.update({ rail: jobs.rail === 'collapsed' ? null : 'collapsed' })}
      railActiveId="opportunities"
      railBadges={{ opportunities: '2' }}
    >
      <UiStyleScope enabled />
      <JobDetailScreen jobs={jobs} />
      <JobsDialogs jobs={jobs} />
      <AskBuddyFab home={jobs} />
    </DashboardShell>
  );
};

/*
 * AnyJobView - the same J-02 posting detail fed by any job posting: `?job=<id>` is looked up in the talent's job feed
 * (live when signed in, the demo roles otherwise), exactly like /job-postings?job=<id>. While the feed loads it says so, a feed
 * error offers "Try again", and an id the feed does not have shows a calm "not available" state with a way back to the jobs list.
 */
const AnyJobView = () => {
  const urlState = useTalentJobsState();
  const data = useLiveJobs();
  const jobs = useMemo(
    () => ({ ...urlState, data }),
    // data.version: the data bindings were swapped
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [urlState, data, data.version]
  );
  const job = data.status === 'loading' || data.status === 'error' ? null : jobById(urlState.job);

  useEffect(() => {
    ensurePlayfulFont();
    document.documentElement.setAttribute('data-talent-home', '');
    return () => document.documentElement.removeAttribute('data-talent-home');
  }, []);

  useEffect(() => {
    log('mount', { job: urlState.job, status: data.status, found: Boolean(job) });
  }, [urlState.job, data.status, job]);

  let body;
  if (data.status === 'loading') {
    body = (
      <p
        role="status"
        className="m-0 px-[16px] py-[64px] text-center font-sans text-[15px] text-[#737373]"
      >
        Loading this role…
      </p>
    );
  } else if (data.status === 'error') {
    body = (
      <div className="mx-auto max-w-[640px] px-[16px] py-[48px]">
        <InlineState
          tone="danger"
          title="We couldn’t load this role"
          actions={
            <button
              type="button"
              onClick={data.retry}
              className="min-h-[24px] cursor-pointer rounded-full border border-solid border-[#1c2a21] bg-white px-[16px] py-[8px] font-sans text-[14px] font-semibold"
            >
              Try again
            </button>
          }
        >
          Check your connection and try again.
        </InlineState>
      </div>
    );
  } else if (!job) {
    log('branch', { notAvailable: urlState.job });
    body = (
      <div className="mx-auto max-w-[640px] px-[16px] py-[48px]">
        <InlineState
          tone="amber"
          title="This role is not available"
          actions={
            <Link
              to="/job-postings"
              className="inline-flex min-h-[24px] items-center font-sans text-[14px] font-semibold text-[#387440]"
            >
              See all opportunities
            </Link>
          }
        >
          It may have closed, or the link is out of date.
        </InlineState>
      </div>
    );
  } else {
    body = <JobDetailScreen key={`d-${data.version}`} jobs={jobs} />;
  }

  return (
    <DashboardShell
      role="talent"
      activeNav="jobs"
      talentHome={jobs}
      rail={jobs.rail}
      onToggleRail={() => jobs.update({ rail: jobs.rail === 'collapsed' ? null : 'collapsed' })}
      railActiveId="opportunities"
      railBadges={{}}
    >
      <UiStyleScope enabled />
      {body}
      {job ? <JobsDialogs jobs={jobs} /> : null}
      <AskBuddyFab home={jobs} />
    </DashboardShell>
  );
};

const OpportunityJobPage = () => {
  const { job } = useTalentJobsState();
  if (!job) return <Navigate to="/job-postings" replace />;
  return job === IPMC_JOB.id ? <IpmcJobView /> : <AnyJobView />;
};

export default OpportunityJobPage;
