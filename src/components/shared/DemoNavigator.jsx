import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { debug } from '../../utils/debug.js';
import { useCareerBuddyRole } from '../../hooks/useCareerBuddyRole.js';
import { isSampleMode, startDemoSession } from '../../utils/sampleMode.js';
import { isLoggedIn } from '../../services/auth.api.js';

const log = debug('DemoNavigator');

// The responsive e2e gate and screenshot tooling hide this dev-only bar so it
// never pollutes layout measurements: localStorage `gth:hide-demo` = '1'.
const isDemoHidden = () => {
  try {
    return window.localStorage.getItem('gth:hide-demo') === '1';
  } catch {
    return false;
  }
};

const TALENT_ADULT_STEPS = [
  { label: 'Welcome', path: '/onboarding/talent/welcome' },
  { label: 'Date of Birth', path: '/onboarding/talent/dob' },
  { label: 'Personal Info', path: '/onboarding/talent/personal-info' },
  { label: 'Contact', path: '/onboarding/talent/contact' },
  { label: 'Address', path: '/onboarding/talent/address' },
  { label: 'Education', path: '/onboarding/talent/education' },
  { label: 'Review', path: '/onboarding/talent/review' },
  { label: 'Done', path: '/onboarding/talent/done' },
];

const TALENT_MINOR_STEPS = [
  ...TALENT_ADULT_STEPS.slice(0, 6),
  { label: 'Parent Info', path: '/onboarding/talent/parent-info' },
  { label: 'Review', path: '/onboarding/talent/review' },
  { label: 'Done', path: '/onboarding/talent/done' },
];

// Recruiter onboarding (Figma 7356:96249). Role selection is the shared /get-started page.
const RECRUITER_ONBOARDING_STEPS = [
  { label: 'Role', path: '/get-started' },
  { label: 'Profile + OTP', path: '/onboarding/recruiter/profile' },
  { label: 'Type', path: '/onboarding/recruiter/type' },
  { label: 'Organisation', path: '/onboarding/recruiter/organisation' },
  { label: 'Create org', path: '/onboarding/recruiter/organisation/create' },
  { label: 'Plan', path: '/onboarding/recruiter/plan' },
  { label: 'Payment', path: '/onboarding/recruiter/payment' },
  { label: 'Preferences', path: '/onboarding/recruiter/preferences' },
  { label: 'Review', path: '/onboarding/recruiter/review' },
  { label: 'Done', path: '/onboarding/recruiter/done' },
];

const INSTITUTION_STEPS = [
  { label: 'Guidelines', path: '/onboarding/institution/guidelines' },
  { label: 'Your Institution', path: '/onboarding/institution/your-institution' },
  { label: 'Contact', path: '/onboarding/institution/contact' },
  { label: 'Activate', path: '/onboarding/institution/activate' },
  { label: 'Template Guide', path: '/onboarding/institution/template-guide' },
  { label: 'Template', path: '/onboarding/institution/template' },
  { label: 'Upload', path: '/onboarding/institution/upload' },
  { label: 'Validate', path: '/onboarding/institution/validate' },
  { label: 'Confirm', path: '/onboarding/institution/confirm' },
  { label: 'Report', path: '/onboarding/institution/report' },
];

// Parent Flow A — self-serve (parent signs up on their own).
const PARENT_A_STEPS = [
  { label: 'Login', path: '/onboarding/parent-login' },
  { label: 'Welcome', path: '/onboarding/parent-welcome' },
  { label: 'Identity', path: '/onboarding/parent-identity' },
  { label: 'Verification', path: '/onboarding/parent-verification' },
  { label: 'Contact', path: '/onboarding/parent-contact' },
  { label: 'Security', path: '/onboarding/parent-security' },
  { label: 'Link Ward', path: '/onboarding/parent-link-ward' },
  { label: 'Review', path: '/onboarding/parent-review' },
  { label: 'Done', path: '/onboarding/parent-done' },
];

// Parent Flow B — ward-invited (details pre-filled by the ward). Shares the
// Flow A "Done" screen at the end.
const PARENT_B_STEPS = [
  { label: 'Welcome', path: '/onboarding/parent-invited' },
  { label: 'Identity', path: '/onboarding/parent-invited-identity' },
  { label: 'Verification', path: '/onboarding/parent-invited-verification' },
  { label: 'Contact', path: '/onboarding/parent-invited-contact' },
  { label: 'Security', path: '/onboarding/parent-invited-security' },
  { label: 'Link Ward', path: '/onboarding/parent-invited-link-ward' },
  { label: 'Consent', path: '/onboarding/parent-invited-consent' },
  { label: 'Done', path: '/onboarding/parent-done' },
];

// Shared Career Buddy route — role flips content; ?cb= seeds recruiter mid-flow.
const CAREER_BUDDY_PATH = '/profile/filling/career-buddy';

const CAREER_BUDDY_TALENT_STEPS = [
  { label: 'Landing', path: CAREER_BUDDY_PATH },
  { label: 'New Chat', path: `${CAREER_BUDDY_PATH}?cb=new-chat` },
  { label: 'Voice call', path: `${CAREER_BUDDY_PATH}?cb=voice-call` },
  { label: 'Voice settings', path: `${CAREER_BUDDY_PATH}?cb=voice-settings` },
  { label: 'Voice dictation', path: `${CAREER_BUDDY_PATH}?cb=voice-dictation` },
  { label: 'Opt out', path: `${CAREER_BUDDY_PATH}?cb=opt-out` },
  { label: 'Opt out sorry', path: `${CAREER_BUDDY_PATH}?cb=opt-out-sorry` },
  { label: 'Opt out schedule', path: `${CAREER_BUDDY_PATH}?cb=opt-out-schedule` },
  { label: 'Switch Modes', path: `${CAREER_BUDDY_PATH}?cb=switch-modes` },
];

const CAREER_BUDDY_PARENT_STEPS = [
  { label: 'Landing', path: `${CAREER_BUDDY_PATH}?cb=welcome` },
  { label: 'New Chat', path: `${CAREER_BUDDY_PATH}?cb=new-chat` },
  { label: 'Voice call', path: `${CAREER_BUDDY_PATH}?cb=voice-call` },
  { label: 'Voice settings', path: `${CAREER_BUDDY_PATH}?cb=voice-settings` },
  { label: 'Voice dictation', path: `${CAREER_BUDDY_PATH}?cb=voice-dictation` },
  { label: 'Opt out', path: `${CAREER_BUDDY_PATH}?cb=opt-out` },
  { label: 'Opt out sorry', path: `${CAREER_BUDDY_PATH}?cb=opt-out-sorry` },
  { label: 'Opt out schedule', path: `${CAREER_BUDDY_PATH}?cb=opt-out-schedule` },
  { label: 'Switch Modes', path: `${CAREER_BUDDY_PATH}?cb=switch-modes` },
  { label: 'Ward not init', path: `${CAREER_BUDDY_PATH}?cb=ward-uninitiated` },
  { label: 'Ward setup', path: `${CAREER_BUDDY_PATH}?cb=ward-setup` },
  { label: 'Ward password', path: `${CAREER_BUDDY_PATH}?cb=ward-password` },
  { label: 'Ward success', path: `${CAREER_BUDDY_PATH}?cb=ward-success` },
  { label: 'Build own', path: `${CAREER_BUDDY_PATH}?cb=parent-own` },
  { label: 'Build own progress', path: `${CAREER_BUDDY_PATH}?cb=parent-own-progress` },
  { label: 'Build own review', path: `${CAREER_BUDDY_PATH}?cb=parent-own-review` },
  { label: 'Guide ward', path: `${CAREER_BUDDY_PATH}?cb=parent-guide` },
  { label: 'Guide progress', path: `${CAREER_BUDDY_PATH}?cb=parent-guide-progress` },
  { label: 'Guide review', path: `${CAREER_BUDDY_PATH}?cb=parent-guide-review` },
  { label: 'Resume upload', path: `${CAREER_BUDDY_PATH}?cb=parent-resume` },
  { label: 'Resume filled', path: `${CAREER_BUDDY_PATH}?cb=parent-resume-filled` },
];

const CAREER_BUDDY_RECRUITER_STEPS = [
  { label: 'Landing', path: `${CAREER_BUDDY_PATH}?cb=welcome` },
  { label: 'New Chat', path: `${CAREER_BUDDY_PATH}?cb=new-chat` },
  { label: 'Voice call', path: `${CAREER_BUDDY_PATH}?cb=voice-call` },
  { label: 'Voice settings', path: `${CAREER_BUDDY_PATH}?cb=voice-settings` },
  { label: 'Voice dictation', path: `${CAREER_BUDDY_PATH}?cb=voice-dictation` },
  { label: 'Opt out', path: `${CAREER_BUDDY_PATH}?cb=opt-out` },
  { label: 'Opt out sorry', path: `${CAREER_BUDDY_PATH}?cb=opt-out-sorry` },
  { label: 'Opt out schedule', path: `${CAREER_BUDDY_PATH}?cb=opt-out-schedule` },
  { label: 'Switch Modes', path: `${CAREER_BUDDY_PATH}?cb=switch-modes` },
  { label: 'KYB Upload', path: `${CAREER_BUDDY_PATH}?cb=kyb-prompt` },
  { label: 'KYB Verified', path: `${CAREER_BUDDY_PATH}?cb=kyb-verified` },
  { label: 'Company Start', path: `${CAREER_BUDDY_PATH}?cb=company-start` },
  { label: 'Company Review', path: `${CAREER_BUDDY_PATH}?cb=company-review` },
  { label: 'Company Confirmed', path: `${CAREER_BUDDY_PATH}?cb=company-confirmed` },
  { label: 'Post Job Form', path: `${CAREER_BUDDY_PATH}?cb=post-job-form` },
  { label: 'Post Job Chat', path: `${CAREER_BUDDY_PATH}?cb=post-job-chat` },
  { label: 'Post Job Review', path: `${CAREER_BUDDY_PATH}?cb=post-job-chat-review` },
  { label: 'Post Job Upload', path: `${CAREER_BUDDY_PATH}?cb=post-job-upload` },
  { label: 'Post Job Upload Review', path: `${CAREER_BUDDY_PATH}?cb=post-job-upload-review` },
  { label: 'Post Job Confirm', path: `${CAREER_BUDDY_PATH}?cb=post-job-confirm` },
  { label: 'Post Job Success', path: `${CAREER_BUDDY_PATH}?cb=post-job-success` },
];

// Profile Filling — the 5 CRUD-style stages built this session, each an
// Intro page + a Stage-2 page. Real routes confirmed in App.jsx (2026-09-09).
const PROFILE_FILLING_STEPS = [
  { label: 'Certs Intro', path: '/profile/filling/certs' },
  { label: 'Certs List', path: '/profile/filling/certs/list' },
  { label: 'Work Intro', path: '/profile/filling/work' },
  { label: 'Work History', path: '/profile/filling/work/history' },
  { label: 'Portfolio Intro', path: '/profile/filling/portfolio' },
  { label: 'Portfolio Projects', path: '/profile/filling/portfolio/projects' },
  { label: 'Goals Intro', path: '/profile/filling/goals' },
  { label: 'Goals List', path: '/profile/filling/goals/list' },
  { label: 'Pitch Intro', path: '/profile/filling/pitch' },
  { label: 'Pitch Record', path: '/profile/filling/pitch/record' },
];

// Recruiter dashboard — the seven screens built from the Figma page
// "Job - Prospecting screens" (5566:50658). All share DashboardShell, so this
// is a straight walk through the routes in build order.
const RECRUITER_STEPS = [
  { label: 'Home', path: '/recruiter/home' },
  { label: 'Talent Search', path: '/recruiter/talent-search' },
  { label: 'Job Templates', path: '/recruiter/job-templates' },
  { label: 'Job Postings', path: '/recruiter/job-postings' },
  { label: 'Job Screening', path: '/recruiter/job-screening' },
  { label: 'Application Pipeline', path: '/recruiter/application-pipeline' },
  { label: 'Messages', path: '/recruiter/messages' },
];

const ONBOARDING_PREFIX = '/onboarding/';
const CAREER_BUDDY_PREFIX = '/profile/filling/career-buddy';
const PROFILE_FILLING_PREFIX = '/profile/filling/';
const RECRUITER_PREFIX = '/recruiter/';

function buddyLocationKey(pathname, search) {
  const params = new URLSearchParams(search);
  const cb = params.get('cb');
  if (pathname.startsWith(CAREER_BUDDY_PREFIX) && cb) {
    return `${CAREER_BUDDY_PATH}?cb=${cb}`;
  }
  return pathname;
}

export default function DemoNavigator() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  // Every jump from the Demo navigator starts this tab's demo session (ADR-15), so its signed-out sample pages stay open.
  const navigate = (...args) => {
    startDemoSession('demo navigator');
    routerNavigate(...args);
  };
  const { role, setRole } = useCareerBuddyRole();

  const onCareerBuddy = location.pathname.startsWith(CAREER_BUDDY_PREFIX);
  const onOnboarding = location.pathname.startsWith(ONBOARDING_PREFIX);
  const onProfileFilling = location.pathname.startsWith(PROFILE_FILLING_PREFIX) && !onCareerBuddy;
  const onRecruiter = location.pathname.startsWith(RECRUITER_PREFIX);
  const recruiterActive = role === 'recruiter';
  const parentActive = role === 'parent';
  const buddyRoleActive = recruiterActive || parentActive;

  const [surface, setSurface] = useState(() =>
    onCareerBuddy
      ? 'career-buddy'
      : onRecruiter
        ? 'recruiter'
        : onProfileFilling
          ? 'profile-filling'
          : 'onboarding'
  );
  const [activeFlow, setActiveFlow] = useState('talent');
  const [isMinor, setIsMinor] = useState(false);
  const [isPathB, setIsPathB] = useState(false);
  // Below md the full pill (≈800px wide) cannot fit; it collapses to a small
  // toggle and expands into a horizontally scrollable bar.
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!import.meta.env.DEV) return null;
  if (isDemoHidden()) return null;
  // ADR-15: a signed-in session sees demo tooling only in an explicit sample mode (?demo=1, ?copyPreview=).
  if (isLoggedIn() && !isSampleMode(location.search)) return null;
  if (!onOnboarding && !onCareerBuddy && !onProfileFilling && !onRecruiter) return null;

  // The current URL always wins over a stale toggle click (e.g. the back
  // button landing somewhere the switcher wasn't used to reach).
  const effectiveSurface = onCareerBuddy
    ? 'career-buddy'
    : onRecruiter
      ? 'recruiter'
      : onProfileFilling
        ? 'profile-filling'
        : onOnboarding
          ? 'onboarding'
          : surface;

  const buddySteps = recruiterActive
    ? CAREER_BUDDY_RECRUITER_STEPS
    : parentActive
      ? CAREER_BUDDY_PARENT_STEPS
      : CAREER_BUDDY_TALENT_STEPS;

  const onboardingSteps =
    activeFlow === 'institution'
      ? INSTITUTION_STEPS
      : activeFlow === 'recruiter'
        ? RECRUITER_ONBOARDING_STEPS
        : activeFlow === 'parent'
          ? isPathB
            ? PARENT_B_STEPS
            : PARENT_A_STEPS
          : isMinor
            ? TALENT_MINOR_STEPS
            : TALENT_ADULT_STEPS;

  const steps =
    effectiveSurface === 'career-buddy'
      ? buddySteps
      : effectiveSurface === 'recruiter'
        ? RECRUITER_STEPS
        : effectiveSurface === 'profile-filling'
          ? PROFILE_FILLING_STEPS
          : onboardingSteps;
  const locationKey = buddyLocationKey(location.pathname, location.search);
  const foundIndex = steps.findIndex((s) => s.path === locationKey);
  // Bare /career-buddy with recruiter/parent role maps to Landing (?cb=welcome).
  const currentIndex =
    foundIndex === -1 && buddyRoleActive && locationKey === CAREER_BUDDY_PATH
      ? 0
      : foundIndex === -1
        ? 0
        : foundIndex;
  const currentStep = steps[currentIndex];

  function handleSurfaceSwitch(next) {
    log('surface switch:', next);
    setSurface(next);
    if (next === 'career-buddy') {
      navigate(
        role === 'recruiter' || role === 'parent'
          ? `${CAREER_BUDDY_PATH}?cb=welcome`
          : CAREER_BUDDY_PATH
      );
      return;
    }
    if (next === 'recruiter') {
      navigate(RECRUITER_STEPS[0].path);
      return;
    }
    if (next === 'profile-filling') {
      navigate(PROFILE_FILLING_STEPS[0].path);
      return;
    }
    const dest =
      activeFlow === 'institution'
        ? INSTITUTION_STEPS[0].path
        : activeFlow === 'recruiter'
          ? RECRUITER_ONBOARDING_STEPS[0].path
          : activeFlow === 'parent'
            ? isPathB
              ? PARENT_B_STEPS[0].path
              : PARENT_A_STEPS[0].path
            : TALENT_ADULT_STEPS[0].path;
    navigate(dest);
  }

  function handleBuddyRole(nextRole) {
    log('career-buddy role:', nextRole);
    setRole(nextRole);
    navigate(
      nextRole === 'recruiter' || nextRole === 'parent'
        ? `${CAREER_BUDDY_PATH}?cb=welcome`
        : CAREER_BUDDY_PATH
    );
  }

  function handleFlowSwitch(flow) {
    const nextSteps =
      flow === 'institution'
        ? INSTITUTION_STEPS
        : flow === 'recruiter'
          ? RECRUITER_ONBOARDING_STEPS
          : flow === 'parent'
            ? isPathB
              ? PARENT_B_STEPS
              : PARENT_A_STEPS
            : isMinor
              ? TALENT_MINOR_STEPS
              : TALENT_ADULT_STEPS;
    log('flow switch:', flow, '→', nextSteps[0].path);
    setActiveFlow(flow);
    navigate(nextSteps[0].path);
  }

  function handleMinorToggle() {
    const next = !isMinor;
    const nextSteps = next ? TALENT_MINOR_STEPS : TALENT_ADULT_STEPS;
    const stillValid = nextSteps.some((s) => s.path === location.pathname);
    log('minor toggle:', next, stillValid ? 'stay' : 'clamp to last');
    setIsMinor(next);
    if (!stillValid) navigate(nextSteps[nextSteps.length - 1].path);
  }

  function handlePathBToggle() {
    const next = !isPathB;
    const nextSteps = next ? PARENT_B_STEPS : PARENT_A_STEPS;
    log('parent path toggle:', next ? 'B (invited)' : 'A (self-serve)', '→', nextSteps[0].path);
    setIsPathB(next);
    navigate(nextSteps[0].path);
  }

  function handlePrev() {
    if (currentIndex <= 0) return;
    const dest = steps[currentIndex - 1].path;
    log('prev →', dest);
    navigate(dest);
  }

  function handleNext() {
    if (currentIndex >= steps.length - 1) return;
    const dest = steps[currentIndex + 1].path;
    log('next →', dest);
    navigate(dest);
  }

  const bar = (
    <div
      data-demo-navigator
      className={`fixed bottom-[68px] left-14 right-2 z-[9999] flex items-center gap-3 overflow-x-auto whitespace-nowrap [&>*]:shrink-0 rounded-full bg-gray-900/90 px-4 py-2 text-sm text-white shadow-lg backdrop-blur-sm md:bottom-6 md:left-1/2 md:right-auto md:w-max md:max-w-[calc(100vw-32px)] md:-translate-x-1/2 ${
        mobileOpen ? 'flex' : 'hidden md:flex'
      }`}
    >
      {/* Surface: Onboarding | Career Buddy */}
      <div className="flex items-center gap-1">
        {[
          { id: 'onboarding', label: 'Onboarding' },
          { id: 'profile-filling', label: 'Profile Filling' },
          { id: 'career-buddy', label: 'Career Buddy' },
          { id: 'recruiter', label: 'Recruiter' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSurfaceSwitch(item.id)}
            className={`rounded-full px-3 py-0.5 transition-colors ${
              effectiveSurface === item.id ? 'bg-white text-gray-900' : 'hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <span className="text-white/30">|</span>

      {effectiveSurface === 'career-buddy' ? (
        <>
          <div className="flex items-center gap-1">
            {['talent', 'recruiter', 'parent'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleBuddyRole(r)}
                className={`rounded-full px-3 py-0.5 capitalize transition-colors ${
                  role === r ? 'bg-white text-gray-900' : 'hover:bg-white/10'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <span className="text-white/30">|</span>
          <span className="text-white/80">
            {currentIndex + 1}&thinsp;/&thinsp;{steps.length}&ensp;·&ensp;{currentStep?.label}
          </span>
          {buddyRoleActive && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous step"
              >
                ←
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex === steps.length - 1}
                className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next step"
              >
                →
              </button>
            </div>
          )}
        </>
      ) : effectiveSurface === 'profile-filling' || effectiveSurface === 'recruiter' ? (
        <>
          <span className="text-white/80">
            {currentIndex + 1}&thinsp;/&thinsp;{steps.length}&ensp;·&ensp;{currentStep?.label}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous step"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex === steps.length - 1}
              className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next step"
            >
              →
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-1">
            {['talent', 'institution', 'parent', 'recruiter'].map((flow) => (
              <button
                key={flow}
                type="button"
                onClick={() => handleFlowSwitch(flow)}
                className={`rounded-full px-3 py-0.5 capitalize transition-colors ${
                  activeFlow === flow ? 'bg-white text-gray-900' : 'hover:bg-white/10'
                }`}
              >
                {flow}
              </button>
            ))}
          </div>

          {activeFlow === 'talent' && (
            <label className="flex cursor-pointer items-center gap-1.5 select-none">
              <input
                type="checkbox"
                checked={isMinor}
                onChange={handleMinorToggle}
                className="accent-white"
              />
              Minor
            </label>
          )}

          {activeFlow === 'parent' && (
            <label className="flex cursor-pointer items-center gap-1.5 select-none">
              <input
                type="checkbox"
                checked={isPathB}
                onChange={handlePathBToggle}
                className="accent-white"
              />
              Ward-invited
            </label>
          )}

          <span className="text-white/30">|</span>

          <span className="text-white/80">
            {currentIndex + 1}&thinsp;/&thinsp;{steps.length}&ensp;·&ensp;{currentStep?.label}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous step"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex === steps.length - 1}
              className="rounded px-2 py-0.5 transition-opacity hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next step"
            >
              →
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      {bar}
      <button
        type="button"
        data-demo-navigator
        aria-label={mobileOpen ? 'Hide demo navigator' : 'Show demo navigator'}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
        className="fixed bottom-[68px] left-2 z-[10000] grid size-11 place-items-center rounded-full bg-gray-900/90 text-xs font-semibold text-white shadow-lg md:hidden"
      >
        {mobileOpen ? '×' : 'Demo'}
      </button>
    </>
  );
}
