import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiErrorNote from '../../components/shared/ApiErrorNote.jsx';
import { getApiErrorMessage } from '../../services/apiErrors.js';
import { captureStep, searchSchools } from '../../services/onboarding.api.js';
import { buildEducationPayload } from '../../services/onboardingMappers.js';
import Button from '../../components/ui/Button.jsx';
import { TextInput, Select, StickyActionBar } from '../../components/ui/form';
import WavyDivider from '../../components/shared/WavyDivider.jsx';
import OnboardingHeader from '../../components/shared/OnboardingHeader.jsx';
import TalentOnboardingPanel from '../../components/sections/talentAuth/TalentOnboardingPanel.jsx';
import {
  TALENT_CONTACT_PHOTO_CARDS,
  TalentContactOverlay,
} from '../../components/sections/talentAuth/TalentContactPanelContent.jsx';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  LoadingSpinner,
  MortarboardIcon,
  SearchIcon,
  TrendUpIcon,
  WarningIcon,
} from '../../components/shared/assets.jsx';
import {
  ShieldCheckIcon,
  CloseIcon,
  GradeIcon,
  MapIcon,
  MapPinIcon,
  SuccessCheckIcon,
  TALENT_ASTERISK,
  AlertDiamondIcon,
} from '../../components/sections/talentAuth/talentIcons.jsx';
import { useOnboarding } from '../../hooks/useOnboarding.js';
import { debug } from '../../utils/debug.js';
import { AgArrowDown } from '../../components/sections/agency/onboarding/agencyOnboardingIcons.jsx';
import StepEyebrow from '../../components/sections/talentAuth/StepEyebrow.jsx';

const log = debug('OnboardingEducationPage');

/*
 * OnboardingEducationPage — Step 05 of the talent onboarding flow.
 * Maps to user story US-1.1.1-05 ("Capture Talent Education"). Route:
 * /onboarding/education.
 *
 * Figma sources (page-level):
 *   2709:12641 — default empty state
 *   2709:14806 — filled state (all 4 fields populated, CTA active)
 *   2709:18846 — loader A (button-inline spinner; pressed dark-green CTA)
 *   2709:25638 — loader B (post-success summary modal)
 *   2739:15931 — level-not-jhs (gating warning modal for sub-JHS picks)
 *
 * Figma sources (field-level edge-cases — see temp-outputs/education-edge-cases/):
 *   2709:15270 — empty default (cascade: Grade disabled until Level)
 *   2709:15480 / 2709:15690 — progressive fill (Level → Grade verified)
 *   2709:15900 — Grade picked; Graduation STILL disabled until Institution
 *   2709:16110 / 2709:16320 — Institution + Graduation verified states
 *   2709:37471 / 2717:38189 — error states (frame 8 adds the callout banner)
 *
 * Cascade gate (per frame 2709:15900):
 *   Level → Grade → Institution → Graduation
 *
 * Submit behaviour:
 *   - On submit with sub-JHS level → show LevelNotEligibleModal
 *     (amber-themed gating modal — single CTA resets the level)
 *   - On submit with 2+ invalid fields → show EducationErrorCallout banner
 *     above the form + per-field error chrome.
 *   - On submit with eligible level → 900ms button-inline loader,
 *     then EducationConfirmedModal (green-themed summary modal)
 *     → navigates to /onboarding/review on continue.
 */

// ---- option data ------------------------------------------------------

// Qualification levels — `primary` is sub-JHS and triggers the gating
// warning modal. Everything else proceeds to the success state. Mirrors
// the option set inferred from the Figma `05-level-not-jhs` variant.
const LEVEL_OPTIONS = [
  { value: 'primary', label: 'Primary School' },
  { value: 'jhs', label: 'Junior High School (JHS)' },
  { value: 'shs', label: 'Senior High School (SHS)' },
  { value: 'tertiary', label: 'Tertiary / Diploma' },
  { value: 'university', label: 'University (Degree)' },
  { value: 'postgrad', label: 'Postgraduate' },
  { value: 'none', label: 'Not currently studying' },
];

// Levels that don't fit the age given on the DOB step are hidden (unknown age shows them all): no tertiary or
// degree under 16, no postgraduate under 20. Primary keeps its own gating modal.
const MIN_AGE_BY_LEVEL = { tertiary: 16, university: 16, postgrad: 20 };
const levelsForAge = (age) =>
  typeof age === 'number'
    ? LEVEL_OPTIONS.filter((o) => !MIN_AGE_BY_LEVEL[o.value] || age >= MIN_AGE_BY_LEVEL[o.value])
    : LEVEL_OPTIONS;

const MIN_AGE_BY_GRADE = {
  'done-shs': 16,
  'done-diploma': 18,
  'done-degree': 19,
  'done-postgrad': 21,
};
const gradesForAge = (grades, age) =>
  typeof age === 'number'
    ? grades.filter((g) => !MIN_AGE_BY_GRADE[g.value] || age >= MIN_AGE_BY_GRADE[g.value])
    : grades;

const SUB_JHS_LEVELS = new Set(['primary']);

// Grade/Year (class) options are level-dependent. Stub data - the backend
// validates against `education_grade` platform enums once they are seeded.
const GRADES_BY_LEVEL = {
  jhs: [
    { value: 'jhs-1', label: 'JHS 1' },
    { value: 'jhs-2', label: 'JHS 2' },
    { value: 'jhs-3', label: 'JHS 3' },
  ],
  shs: [
    { value: 'shs-1', label: 'SHS 1' },
    { value: 'shs-2', label: 'SHS 2' },
    { value: 'shs-3', label: 'SHS 3' },
  ],
  tertiary: [
    { value: 'year-1', label: 'Year 1' },
    { value: 'year-2', label: 'Year 2' },
    { value: 'year-3', label: 'Year 3' },
  ],
  university: [
    { value: 'year-1', label: 'Year 1' },
    { value: 'year-2', label: 'Year 2' },
    { value: 'year-3', label: 'Year 3' },
    { value: 'year-4', label: 'Year 4' },
    // Longer degrees: architecture / engineering (5), medicine, pharmacy (PharmD), dentistry (6).
    { value: 'year-5', label: 'Year 5' },
    { value: 'year-6', label: 'Year 6' },
  ],
  postgrad: [
    { value: 'masters-1', label: 'Masters Year 1' },
    { value: 'masters-2', label: 'Masters Year 2' },
    { value: 'phd', label: 'PhD' },
  ],
  // Not studying now: the highest level finished (education v2 post_* levels / a non-current entry).
  none: [
    { value: 'done-jhs', label: 'Finished JHS (BECE)' },
    { value: 'done-shs', label: 'Finished SHS (WASSCE)' },
    { value: 'done-diploma', label: 'Finished a diploma' },
    { value: 'done-degree', label: 'Finished a degree' },
    { value: 'done-postgrad', label: 'Finished postgraduate' },
  ],
};

// Programme / course (optional, education v2 -> profile education[].fieldOfStudy).
// SHS picks one of the 7 WAEC programmes; tertiary levels type their course.
const SHS_PROGRAMMES = [
  'General Science',
  'General Arts',
  'Business',
  'Visual Arts',
  'Home Economics',
  'Agricultural Science',
  'Technical',
].map((p) => ({ value: p, label: p }));
const TYPED_PROGRAMME_LEVELS = new Set(['tertiary', 'university', 'postgrad']);
const programmeKind = (level) =>
  level === 'shs' ? 'select' : TYPED_PROGRAMME_LEVELS.has(level) ? 'text' : null;

// Expected-graduation years — current year + 6 forward. Avoids a date
// picker dependency for a simple "yyyy" field.
const CURRENT_YEAR = new Date().getFullYear();
const GRADUATION_YEARS = Array.from({ length: 7 }, (_, i) => {
  const y = String(CURRENT_YEAR + i);
  return { value: y, label: y };
});

// ---- error callout banner --------------------------------------------

// Surfaces above the form when the user clicks Continue with 2+ empty
// required fields. Matches Figma frame 2717:38189 — 430×75 box, asymmetric
// 3px-left red border, alert + close glyphs. Dismissable; re-shows on the
// next failed submit attempt.
const EducationErrorCallout = ({ title, body, onClose }) => {
  log('render error callout');
  return (
    <div
      role="alert"
      className="relative z-40 flex w-full max-w-[430px] items-start gap-3 rounded-[10px] bg-danger-light px-4 py-3 lg:fixed lg:right-12 lg:top-[164px] lg:w-[430px] lg:text-left shadow-[0_2px_2px_-1px_rgba(27,36,44,0.04),0_16px_24px_-6px_rgba(27,36,44,0.16)]"
      style={{
        borderTop: '1px solid #C0392B',
        borderRight: '1px solid #C0392B',
        borderBottom: '1px solid #C0392B',
        borderLeft: '3px solid #C0392B',
      }}
    >
      <svg
        viewBox="0 0 20 20"
        width="20"
        height="20"
        fill="none"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        <circle cx="10" cy="10" r="8.25" stroke="#C0392B" strokeWidth="1.5" />
        <path d="M10 5.75v4.75" stroke="#C0392B" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="13.75" r="1" fill="#C0392B" />
      </svg>
      <div className="flex flex-1 flex-col gap-0.5 pr-6">
        <p
          className="font-sans font-semibold text-[14px] leading-6 text-danger"
          style={{ letterSpacing: '0.1px' }}
        >
          {title}
        </p>
        <p
          className="font-sans text-[12px] leading-[18px] text-danger"
          style={{ letterSpacing: '0.2px' }}
        >
          {body}
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onClose}
        className="absolute right-3 top-3 inline-flex size-4 items-center justify-center text-danger"
      >
        <svg viewBox="0 0 15 15" width="15" height="15" fill="none" aria-hidden="true">
          <path
            d="m4 4 7 7M11 4l-7 7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

// ---- success modal ----------------------------------------------------

import {
  DialogHero,
  DialogPortal,
  DialogSticker,
  LookLabel,
  PLAYFUL_STEP_DIALOG,
} from '../../components/sections/talentAuth/StepDialogParts.jsx';
import spotLearning from '../../assets/talent-onboarding/step-dialog-spot-learning.svg';

const EducationConfirmedModal = ({ summary, onClose, onContinue }) => {
  log('render success modal');
  return (
    <DialogPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="education-success-title"
        className="fixed inset-0 z-50 flex items-center justify-center px-4 max-sm:items-end max-sm:px-0"
        style={{ background: 'rgba(28, 42, 33, 0.7)' }}
      >
        <div
          className={`relative flex w-[440px] max-w-full flex-col gap-5 rounded-[24px] bg-white px-8 py-7 ${PLAYFUL_STEP_DIALOG} max-sm:px-4 max-sm:pt-4 shadow-[0_24px_64px_rgba(0,0,0,0.12),0_4px_0_rgba(0,0,0,0.07),0_0_0_1px_rgba(0,0,0,0.04)] max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:[&_button.w-full]:h-11 max-sm:[&_button.w-full]:min-h-11 max-sm:[&_button.w-full]:py-0 max-sm:[&_button.w-full]:rounded-[10px] max-sm:[&_button.w-full]:text-[14px]! max-sm:[&_button.w-full]:whitespace-nowrap max-sm:[&_button.w-full]:drop-shadow-none! max-sm:[&_button.w-full]:shadow-none! max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]`}
          style={{ border: '3px solid #C1D4C4' }}
        >
          <DialogSticker>Saved!</DialogSticker>
          {/* Top-right close chip */}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex size-7 items-center justify-center rounded-full"
            style={{ background: '#EBF1EC' }}
          >
            <CloseIcon />
          </button>

          {/* Icon block — green-tinted square with success check */}
          <div className="flex flex-col items-center gap-3">
            <DialogHero spot={spotLearning} spotTop={60} padTop={28}>
              <span
                className="flex size-16 items-center justify-center rounded-[10px] shadow-[0_1px_1px_rgba(27,36,44,0.12)]"
                style={{ background: '#E1EAE2' }}
              >
                <span className="text-brand-green">
                  <SuccessCheckIcon />
                </span>
              </span>
            </DialogHero>
            <p
              id="education-success-title"
              className="font-heading font-semibold text-[#1C2A21]"
              style={{ fontSize: 29, lineHeight: '34.8px', letterSpacing: '-0.64px' }}
            >
              Education <span className="text-brand-green">recorded</span>
            </p>
            <p
              className="text-center text-[12px] leading-[18px] text-[#959592]"
              style={{ letterSpacing: '0.2px' }}
            >
              Your details are saved. Here&apos;s a quick summary.
            </p>
          </div>

          {/* Summary panel */}
          <div
            className="flex flex-col rounded-[16px] px-4 py-2"
            style={{
              background: 'rgba(235,241,236,0.3)',
              border: '1px solid #E1EAE2',
            }}
          >
            {summary.map((row, idx) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-2.5"
                style={{
                  borderBottom: idx < summary.length - 1 ? '1px solid #E1EAE2' : 'none',
                }}
              >
                <span className="inline-flex items-center gap-2 text-[12px] leading-5 text-[#575755]">
                  <span className="inline-flex size-4 items-center justify-center text-[#575755]">
                    {row.icon}
                  </span>
                  <span style={{ letterSpacing: '0.2px' }}>{row.label}</span>
                </span>
                <span
                  className="truncate text-[12px] font-semibold leading-5 text-brand-green"
                  style={{ letterSpacing: '0.2px' }}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Primary CTA */}
          <Button
            type="button"
            variant="primary"
            size="lg"
            rightIcon={<ArrowRightIcon />}
            onClick={onContinue}
            className="w-full"
          >
            <LookLabel focused="I'm Ready" playful="I'm ready" />
          </Button>

          {/* Footer note — shield + GDPA */}
          <p
            className="flex items-center justify-center gap-1.5 text-[10px] max-lg:text-[12px] leading-4 text-[#959592]"
            style={{ letterSpacing: '0.2px' }}
          >
            <ShieldCheckIcon className="size-3" />
            Data encrypted at rest · Ghana Data Protection Act compliant
          </p>
        </div>
      </div>
    </DialogPortal>
  );
};

// ---- warning modal (sub-JHS gate) -------------------------------------

const LevelNotEligibleModal = ({ onClose, onChangeLevel }) => {
  log('render level-not-eligible modal');
  return (
    <DialogPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="education-gate-title"
        className="fixed inset-0 z-50 flex items-center justify-center px-4 max-sm:items-end max-sm:px-0"
        style={{ background: 'rgba(28, 42, 33, 0.7)' }}
      >
        <div
          className={`relative flex w-[440px] max-w-full flex-col gap-5 rounded-[24px] bg-white px-8 py-7 ${PLAYFUL_STEP_DIALOG} max-sm:px-4 max-sm:pt-4 shadow-[0_24px_64px_rgba(0,0,0,0.12),0_4px_0_rgba(0,0,0,0.07),0_0_0_1px_rgba(0,0,0,0.04)] max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:[&_button.w-full]:h-11 max-sm:[&_button.w-full]:min-h-11 max-sm:[&_button.w-full]:py-0 max-sm:[&_button.w-full]:rounded-[10px] max-sm:[&_button.w-full]:text-[14px]! max-sm:[&_button.w-full]:whitespace-nowrap max-sm:[&_button.w-full]:drop-shadow-none! max-sm:[&_button.w-full]:shadow-none! max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]`}
          style={{ border: '3px solid #EEDEB8' }}
        >
          <DialogSticker>Heads up</DialogSticker>
          {/* Top-right close chip (re-uses the green chip even on amber card,
            per Figma 2752:14427). */}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex size-7 items-center justify-center rounded-full"
            style={{ background: '#EBF1EC' }}
          >
            <CloseIcon />
          </button>

          {/* Icon block — amber-tinted square with warning glyph */}
          <div className="flex flex-col items-center gap-3">
            <DialogHero spot={spotLearning} spotTop={69} padTop={28}>
              <span
                className="flex size-16 items-center justify-center rounded-[10px] shadow-[0_1px_1px_rgba(27,36,44,0.12)]"
                style={{ background: '#F7EFDD' }}
              >
                <span style={{ color: '#C8951A' }}>
                  <WarningIcon />
                </span>
              </span>
            </DialogHero>
            <p
              id="education-gate-title"
              className="font-heading font-semibold text-[#1C2A21]"
              style={{ fontSize: 32, lineHeight: '32px', letterSpacing: '-1.2px' }}
            >
              Not quite yet
            </p>
            <p
              className="text-center text-[12px] leading-[18px] text-[#70706E]"
              style={{ letterSpacing: '0.2px' }}
            >
              Ghana Talent Hub is for students from{' '}
              <span className="font-bold text-[#58554E]">Junior High School (JHS)</span> and above.
              We can&apos;t wait to have you!
            </p>
          </div>

          {/* Info banner */}
          <div
            className="flex flex-col gap-1 rounded-[12px] px-4 py-3"
            style={{
              background: 'rgba(250, 244, 232, 0.5)',
              border: '1px solid #EEDEB8',
            }}
          >
            <p
              className="text-[12px] font-bold leading-5 text-[#C8951A]"
              style={{ letterSpacing: '0.1px' }}
            >
              Check back when you reach JHS 1
            </p>
            <p
              className="text-[12px] leading-[18px] text-[#C8951A]"
              style={{ letterSpacing: '0.2px' }}
            >
              GTH matches your education to real opportunities across Ghana. Primary school support
              is coming soon.
            </p>
          </div>

          {/* Muted secondary CTA — "Choose A Different Level" */}
          <button
            type="button"
            onClick={onChangeLevel}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] px-10 py-4"
            style={{
              background: '#FAF4E8',
              borderTop: '1px solid rgba(17,17,17,0.3)',
              borderLeft: '2px solid rgba(17,17,17,0.3)',
              borderRight: '2px solid rgba(17,17,17,0.3)',
              borderBottom: '2px solid rgba(17,17,17,0.3)',
              boxShadow: '0 4px 0 rgba(17,17,17,0.25)',
              color: '#575755',
            }}
          >
            <ArrowLeftIcon />
            <span
              className="text-[16px] font-semibold leading-7"
              style={{ letterSpacing: '0.1px' }}
            >
              Choose A Different Level
            </span>
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};

// ---- page -------------------------------------------------------------

const OnboardingEducationPage = () => {
  log('mount');
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const { isMinor, age } = useOnboarding();
  const levelOptions = levelsForAge(age);
  const [level, setLevel] = useState('');
  const [grade, setGrade] = useState('');
  const [institution, setInstitution] = useState('');
  const [graduation, setGraduation] = useState('');
  const [programme, setProgramme] = useState('');
  // Institution suggestions (registered schools + the starter directory); free text is still accepted.
  const [schoolHits, setSchoolHits] = useState([]);
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [schoolActive, setSchoolActive] = useState(-1);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showLevelGate, setShowLevelGate] = useState(false);
  const [showErrorBanner, setShowErrorBanner] = useState(false);

  // Cascading: Grade depends on Level. Reset child value when parent changes.
  // Institution + Graduation also cleared so the cascade gate is consistent.
  const handleLevelChange = (value) => {
    log('level change:', value);
    setLevel(value);
    setGrade('');
    setGraduation('');
    setProgramme('');
    // Primary has no grades (GTH starts at JHS): show the "level not eligible" pop-up straight away instead of
    // leaving an empty Grade list until Continue.
    if (SUB_JHS_LEVELS.has(value)) {
      log('sub-JHS level picked: opening level gate');
      setShowLevelGate(true);
    } else if (showLevelGate) {
      setShowLevelGate(false);
    }
  };

  const handleGradeChange = (value) => {
    log('grade change:', value);
    setGrade(value);
    setGraduation('');
  };

  const handleInstitutionChange = (event) => {
    setInstitution(event.target.value);
    setSchoolOpen(true);
    setSchoolActive(-1);
    // Clearing or editing the institution invalidates the downstream
    // graduation field, matching Figma frame 2709:15900.
    if (graduation) setGraduation('');
  };

  const availableGrades = gradesForAge(GRADES_BY_LEVEL[level] || [], age);

  const schoolQuery = institution.trim();
  useEffect(() => {
    if (!level || schoolQuery.length < 2) return undefined;
    let live = true;
    const timer = setTimeout(() => {
      searchSchools(schoolQuery, level === 'none' ? '' : level)
        .then((hits) => live && setSchoolHits(hits))
        .catch(() => live && setSchoolHits([]));
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [schoolQuery, level]);
  const visibleHits =
    schoolQuery.length >= 2
      ? schoolHits.filter((h) => h.name.toLowerCase() !== schoolQuery.toLowerCase())
      : [];
  const showSchools = schoolOpen && visibleHits.length > 0;
  const pickSchool = (name) => {
    setInstitution(name);
    setSchoolOpen(false);
    setSchoolActive(-1);
    if (graduation) setGraduation('');
  };
  const handleSchoolKeyDown = (event) => {
    if (!showSchools) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setSchoolActive((i) => (i + step + visibleHits.length) % visibleHits.length);
    } else if (event.key === 'Enter' && schoolActive >= 0) {
      event.preventDefault();
      pickSchool(visibleHits[schoolActive].name);
    } else if (event.key === 'Escape') {
      setSchoolOpen(false);
    }
  };

  // Per-field validity. We use these to flip both the box chrome (state)
  // and the helper-vs-error message presentation.
  // Someone not studying (a graduate, a worker) has no current school or graduation year: both are optional then.
  const notStudying = level === 'none';
  const isLevelMissing = level === '';
  const isGradeMissing = grade === '';
  const isInstitutionMissing = !notStudying && institution.trim().length === 0;
  // Both looks draw the empty form with a grey "Your Education Level" button; it turns into the green "Continue" once every
  // field is filled. It stays clickable either way so an early click can explain what's missing.
  const formReady = Boolean(level && grade && graduation && !isInstitutionMissing);
  const isGraduationMissing = !notStudying && graduation === '';

  // Field-level error chrome / copy — only after the first submit attempt
  // and only for fields whose cascade is satisfied (so cascade-disabled
  // fields keep their grey prompt instead of yelling).
  const levelError = hasSubmittedOnce && isLevelMissing ? 'Please select your level' : undefined;
  const gradeError =
    hasSubmittedOnce && !isLevelMissing && isGradeMissing ? 'Please select your grade' : undefined;
  const institutionError =
    hasSubmittedOnce && !isLevelMissing && isInstitutionMissing
      ? 'Search and select your institution'
      : undefined;
  const graduationError =
    hasSubmittedOnce &&
    !isLevelMissing &&
    !isGradeMissing &&
    !isInstitutionMissing &&
    isGraduationMissing
      ? 'Please select your expected graduation'
      : undefined;

  // For cascade-blocked fields after submit we still want the red border
  // (per frames 7+8) but a NEUTRAL helper. Drive the box via `state="error"`
  // and leave `error` undefined so the helper colour stays grey.
  const gradeBoxState = hasSubmittedOnce && isGradeMissing && isLevelMissing ? 'error' : undefined;
  const institutionBoxState =
    hasSubmittedOnce && isInstitutionMissing && isLevelMissing ? 'error' : undefined;
  const graduationBoxState =
    hasSubmittedOnce &&
    isGraduationMissing &&
    (isLevelMissing || isGradeMissing || isInstitutionMissing)
      ? 'error'
      : undefined;

  const invalidCount =
    Number(isLevelMissing) +
    Number(isGradeMissing) +
    Number(isInstitutionMissing) +
    Number(isGraduationMissing);

  const isValid = useMemo(
    () => !isLevelMissing && !isGradeMissing && !isInstitutionMissing && !isGraduationMissing,
    [isLevelMissing, isGradeMissing, isInstitutionMissing, isGraduationMissing]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setHasSubmittedOnce(true);

    // Sub-JHS gate — block the flow with the amber warning modal even if
    // the rest of the form is empty. The CTA in the modal resets the level
    // and asks the user to pick again.
    if (SUB_JHS_LEVELS.has(level)) {
      log('submit blocked — sub-JHS level', { level });
      setShowLevelGate(true);
      return;
    }

    if (!isValid || isSubmitting) {
      // 2+ missing fields surfaces the aggregated banner (Figma frame
      // 2717:38189). Single missing field stays inline-only.
      const missingCount =
        Number(isLevelMissing) +
        Number(isGradeMissing) +
        Number(isInstitutionMissing) +
        Number(isGraduationMissing);
      if (missingCount >= 2) setShowErrorBanner(true);
      log('submit blocked', { isValid, isSubmitting, missingCount });
      return;
    }

    log('submit', { level, grade, institution, graduation });
    setShowErrorBanner(false);
    setApiError('');
    setIsSubmitting(true);
    captureStep('education', {
      ...buildEducationPayload(level, grade),
      ...(institution.trim() ? { educationInstitution: institution.trim() } : {}),
      ...(graduation ? { expectedGraduationYear: graduation } : {}),
      ...(programmeKind(level) && programme.trim()
        ? { educationFieldOfStudy: programme.trim() }
        : {}),
    })
      .then(() => setShowSuccess(true))
      .catch((err) => setApiError(getApiErrorMessage(err)))
      .finally(() => setIsSubmitting(false));
  };

  const handleContinue = () => {
    // Below-18 talents collect a parent/guardian contact before the
    // review/terms step; adults skip straight to review.
    const nextRoute = isMinor ? '/onboarding/talent/parent-info' : '/onboarding/talent/review';
    log('continue →', nextRoute, '(isMinor:', isMinor, ')');
    setShowSuccess(false);
    navigate(nextRoute);
  };

  const handleChangeLevel = () => {
    log('level-gate → reset level');
    setShowLevelGate(false);
    setLevel('');
    setGrade('');
    setGraduation('');
  };

  const getLevelLabel = (v) => LEVEL_OPTIONS.find((o) => o.value === v)?.label || '—';
  const getGradeLabel = (v) => availableGrades.find((o) => o.value === v)?.label || '—';

  const summary = [
    {
      label: 'Level',
      value: getLevelLabel(level),
      icon: <MortarboardIcon />,
    },
    {
      label: notStudying ? 'Finished' : 'Grade',
      value: getGradeLabel(grade),
      icon: <MapIcon />,
    },
    {
      label: 'Institution',
      value: institution || '—',
      icon: <SearchIcon />,
    },
    ...(programmeKind(level) && programme.trim()
      ? [{ label: 'Programme', value: programme.trim(), icon: <MortarboardIcon /> }]
      : []),
    // No graduation year once the talent has finished studying.
    ...(notStudying
      ? []
      : [
          {
            label: 'Graduating',
            value: graduation ? `Class of ${graduation}` : '—',
            icon: <MapPinIcon />,
          },
        ]),
  ];

  // Helper-row text mirrors Figma copy and flips between cascade prompts
  // when the parent field hasn't been chosen yet. Institution + Graduation
  // both cascade-block to match frame 2709:15900.
  const gradeHelper = SUB_JHS_LEVELS.has(level)
    ? 'GTH starts at JHS: pick JHS or above'
    : !level
      ? 'Select your level first'
      : notStudying
        ? 'The highest level you finished'
        : 'Pick your current grade';
  const institutionHelper = level
    ? 'Type to search, or enter your school if it is not listed'
    : 'Select your level first';
  const graduationHelper =
    level && grade && !isInstitutionMissing
      ? 'When do you expect to graduate?'
      : 'Select level and grade first';

  return (
    <section className="relative flex w-full flex-1 min-h-0 flex-col overflow-hidden">
      <OnboardingHeader currentKey="education" />

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Left form column */}
        <div className="flex flex-1 min-h-0 overflow-y-auto no-scrollbar max-md:scroll-pb-28 max-lg:relative max-lg:z-10">
          <div className="flex flex-1 items-start justify-center px-6 pt-12 pb-12 md:pt-16 max-md:px-4 max-md:pt-3 max-md:pb-3">
            <form
              onSubmit={handleSubmit}
              className="my-auto flex w-full max-w-[739px] flex-col items-center gap-6 text-center max-md:gap-3"
              noValidate
              aria-busy={isSubmitting}
            >
              {/* Eyebrow: Focused pill / Playful gold sticker with stars */}
              <StepEyebrow number="05" label="Education" />

              <h1
                className="max-w-[554px] font-heading font-semibold focused:font-sans text-[#1C2A21] max-md:text-[24px]! max-md:leading-tight!"
                style={{ fontSize: 'clamp(2.25rem, 5vw, 3.375rem)', lineHeight: 1.1 }}
              >
                Your <span className="text-brand-green">Educational</span> Level
              </h1>

              <p
                className="max-w-[482px] text-[16px] leading-6 text-[#737373] max-md:text-[14px] max-md:leading-5"
                style={{ letterSpacing: '0.2px' }}
              >
                Select your level — everything else fills in automatically.
              </p>

              <WavyDivider />

              {/* Desktop: a toast in the top-right corner, over the panel (as drawn); phones: inline above the form. */}
              {showErrorBanner && (
                <EducationErrorCallout
                  title="A few fields need attention"
                  body={
                    invalidCount >= 3
                      ? 'Please complete all required fields before continuing.'
                      : 'Please select your grade and add your institution before continuing.'
                  }
                  onClose={() => setShowErrorBanner(false)}
                />
              )}

              {/* Form grid — 4 fields in 2x2 (collapses to single column on
                narrow viewports). Progressive disclosure: Level → Grade →
                Institution → Graduation. Each unlocks the next; clearing a
                parent clears its descendants. */}
              <div className="grid w-full grid-cols-1 gap-x-4 gap-y-3 text-left md:grid-cols-2 md:px-5 max-md:gap-y-3">
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Education level"
                  required
                  placeholder="Select your level"
                  options={levelOptions}
                  value={level}
                  onChange={handleLevelChange}
                  leftIcon={<TrendUpIcon />}
                  leftIconClassName="text-brand-green"
                  helperText="Choose the level you're currently studying at"
                  error={levelError}
                  verified={Boolean(level)}
                  searchable
                />
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label={notStudying ? 'Highest level finished' : 'Grade/Year'}
                  required
                  placeholder={notStudying ? 'Select the level you finished' : 'Select grade'}
                  options={availableGrades}
                  value={grade}
                  onChange={handleGradeChange}
                  leftIcon={<GradeIcon />}
                  leftIconClassName="text-brand-green"
                  disabled={!level || SUB_JHS_LEVELS.has(level)}
                  helperText={gradeHelper}
                  error={gradeError}
                  state={gradeBoxState}
                  verified={Boolean(grade)}
                />
                <div className="relative">
                  <TextInput
                    asteriskClassName={TALENT_ASTERISK}
                    helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                    label={notStudying ? 'Last school or university (optional)' : 'Institution'}
                    required={!notStudying}
                    placeholder={
                      notStudying ? 'e.g. University of Ghana' : 'Search school or university'
                    }
                    value={institution}
                    onChange={handleInstitutionChange}
                    leftIcon={<SearchIcon />}
                    leftIconClassName="text-brand-green"
                    disabled={!level}
                    helperText={institutionHelper}
                    error={institutionError}
                    state={institutionBoxState}
                    verified={institution.trim().length > 0}
                    autoComplete="off"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showSchools}
                    aria-controls="school-suggestions"
                    aria-activedescendant={
                      showSchools && schoolActive >= 0 ? `school-option-${schoolActive}` : undefined
                    }
                    onKeyDown={handleSchoolKeyDown}
                    onFocus={() => setSchoolOpen(true)}
                    onBlur={() => setTimeout(() => setSchoolOpen(false), 150)}
                  />
                  {showSchools ? (
                    <ul
                      id="school-suggestions"
                      role="listbox"
                      aria-label="Matching schools"
                      className="absolute left-0 right-0 top-[76px] z-20 max-h-64 overflow-y-auto rounded-[12px] border border-[#E1EAE2] bg-white py-1 shadow-[0_16px_24px_-6px_rgba(27,36,44,0.16)]"
                    >
                      {visibleHits.map((hit, i) => (
                        <li
                          key={`${hit.source}-${hit.name}`}
                          id={`school-option-${i}`}
                          role="option"
                          aria-selected={i === schoolActive}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            pickSchool(hit.name);
                          }}
                          className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-[13px] leading-5 text-[#1C2A21] ${i === schoolActive ? 'bg-[#EBF1EC]' : 'hover:bg-[#F5F8F5]'}`}
                        >
                          <span className="truncate">{hit.name}</span>
                          {hit.source === 'registered' ? (
                            <span className="shrink-0 text-[11px] font-semibold text-brand-green">
                              On GTH
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                {notStudying ? null : (
                  <Select
                    chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                    asteriskClassName={TALENT_ASTERISK}
                    helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                    label="Expected graduation"
                    required
                    placeholder="yyyy"
                    options={GRADUATION_YEARS}
                    value={graduation}
                    onChange={setGraduation}
                    leftIcon={<CalendarIcon />}
                    leftIconClassName="text-brand-green"
                    disabled={!level || !grade || isInstitutionMissing}
                    helperText={graduationHelper}
                    error={graduationError}
                    state={graduationBoxState}
                    verified={Boolean(graduation)}
                  />
                )}
                {/* Optional programme / course (education v2). Full width under
                  the 2x2 grid; only for levels that have a programme. */}
                {programmeKind(level) === 'select' && (
                  <div className="md:col-span-2">
                    <Select
                      chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                      label="Programme (optional)"
                      placeholder="Select your programme"
                      options={SHS_PROGRAMMES}
                      value={programme}
                      onChange={setProgramme}
                      leftIcon={<MortarboardIcon />}
                      leftIconClassName="text-brand-green"
                      helperText="e.g. General Science - helps Career Buddy suggest courses and careers"
                      verified={Boolean(programme)}
                    />
                  </div>
                )}
                {programmeKind(level) === 'text' && (
                  <div className="md:col-span-2">
                    <TextInput
                      label="Programme / course (optional)"
                      placeholder="e.g. BSc Computer Science"
                      value={programme}
                      onChange={(e) => setProgramme(e.target.value.slice(0, 120))}
                      leftIcon={<MortarboardIcon />}
                      leftIconClassName="text-brand-green"
                      helperText="The course you're studying"
                      verified={programme.trim().length > 0}
                      autoComplete="off"
                    />
                  </div>
                )}
              </div>

              {/* Continue stays clickable even when the form is invalid — the
                submit handler short-circuits and surfaces the per-field error
                chrome + aggregated banner (Figma frames 2709:37471 /
                2717:38189). Only disabled mid-submit. */}
              <ApiErrorNote message={apiError} className="mx-auto" />
              <StickyActionBar bleed={16}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  state={isSubmitting ? 'active' : undefined}
                  leftIcon={isSubmitting ? <LoadingSpinner stroke="#FEF1E7" /> : undefined}
                  rightIcon={<ArrowRightIcon />}
                  className={`mt-2 w-full ${
                    formReady
                      ? ''
                      : 'border-[#cccccc]! bg-[#bfbfbf]! drop-shadow-[0_4px_0_rgba(191,191,191,0.8)]! hover:bg-[#bfbfbf]!'
                  }`}
                  aria-busy={isSubmitting}
                >
                  {formReady ? 'Continue' : 'Your Education Level'}
                </Button>
              </StickyActionBar>

              <div className="flex items-center gap-2 text-[14px] leading-6 max-md:text-[13px] max-md:leading-5">
                <span className="text-[#737373]" style={{ letterSpacing: '0.2px' }}>
                  Already Have an account?
                </span>
                <Link
                  to={'/login'}
                  className="font-semibold text-brand-green underline-offset-2 hover:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
                  style={{ letterSpacing: '0.1px' }}
                >
                  Log in Instead
                </Link>
              </div>
            </form>
          </div>
        </div>

        <TalentOnboardingPanel
          photoCards={TALENT_CONTACT_PHOTO_CARDS}
          overlayContent={<TalentContactOverlay />}
          showWatchTutorial={false}
        />
      </div>

      {showSuccess && (
        <EducationConfirmedModal
          summary={summary}
          onClose={() => setShowSuccess(false)}
          onContinue={handleContinue}
        />
      )}

      {showLevelGate && (
        <LevelNotEligibleModal
          onClose={() => setShowLevelGate(false)}
          onChangeLevel={handleChangeLevel}
        />
      )}
    </section>
  );
};

export default OnboardingEducationPage;
