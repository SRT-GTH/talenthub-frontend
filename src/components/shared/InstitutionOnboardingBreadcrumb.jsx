import ProgressBar from '../ui/ProgressBar.jsx';
import { debug } from '../../utils/debug.js';
import ScrollChevronRow from '../ui/ScrollChevronRow.jsx';

const log = debug('InstitutionOnboardingBreadcrumb');

/*
 * InstitutionOnboardingBreadcrumb — horizontal progress bar for the
 * institution bulk-onboarding wizard.
 *
 * Figma node: 2968:24850. 59px tall, white, 1px bottom hairline: 14px check discs (green when done or current),
 * 14px labels, filled arrowheads, and a 245px "COMPLETE" readout with a 6px bar. The percentage is the real
 * share of steps reached (Figma draws the same 78% on every frame).
 *
 * Props:
 *   currentStep      {number}  0-based index of the active step. Default 0.
 *   completionPercent {number} 0-100 override. Defaults to
 *                              Math.round((currentStep / total) × 100).
 */

const INSTITUTION_STEPS = [
  'Institution',
  'Contact',
  'Activate',
  'Template',
  'Upload',
  'Validate',
  'Confirm',
  'Report',
];

// ── inline icons ──────────────────────────────────────────────────────────

/* 14px filled disc with a white tick (Figma 2968:24850). Disc colour comes from `currentColor`. */
const CheckDiscIcon = ({ className }) => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className={className}>
    <circle cx="7" cy="7" r="7" fill="currentColor" />
    <path
      d="M4 7.2l2.1 2.1L10 5.2"
      stroke="#fff"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Filled arrowhead between two steps: green once the step before it is done. */
const StepSeparator = ({ passed }) => (
  <span
    aria-hidden="true"
    className="inline-flex shrink-0 items-center justify-center px-3 xl:px-[17px]"
  >
    <svg
      viewBox="0 0 6 8"
      className={passed ? 'text-brand-green' : 'text-[#999]'}
      style={{ width: 6, height: 8 }}
    >
      <path d="M1 1.2v5.6L5 4z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" />
    </svg>
  </span>
);

// ── main component ────────────────────────────────────────────────────────

const InstitutionOnboardingBreadcrumb = ({ currentStep = 0, completionPercent }) => {
  const total = INSTITUTION_STEPS.length;

  // Default completion: proportion of steps that have been reached (0-based).
  const pct =
    completionPercent !== undefined
      ? Math.max(0, Math.min(100, completionPercent))
      : Math.round((currentStep / total) * 100);

  log('render', { currentStep, total, pct });

  return (
    <nav
      aria-label="Institution onboarding steps"
      className="flex h-[59px] items-center gap-0 bg-white px-6 xl:px-[54px] max-md:h-auto max-md:px-0 max-md:py-0"
      style={{ borderBottom: '1px solid #e7e7e7' }}
    >
      {/* ── Phones: one slim row "Step 3 of 8 · Contact  38%" with a 3px progress line (<= 36px) ── */}
      <div
        className="relative flex w-full items-center justify-between gap-3 px-4 py-2 md:hidden"
        aria-label={`${pct}% complete`}
      >
        <p className="min-w-0 truncate font-sans text-[13px] font-semibold leading-4 text-brand-green">
          <span className="text-[#575755]">
            Step {Math.min(currentStep + 1, total)} of {total}
          </span>
          <span aria-hidden="true" className="px-1.5 text-[#babab7]">
            ·
          </span>
          <span className="capitalize">{INSTITUTION_STEPS[currentStep] ?? ''}</span>
        </p>
        <span className="shrink-0 font-sans text-[13px] font-semibold leading-4 text-brand-green">
          {pct}%
        </span>
        <span
          className="absolute inset-x-0 bottom-0 h-[3px] bg-brand-green-light"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className="block h-full bg-brand-green transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </span>
      </div>

      {/* ── Steps list — scrollable on narrow viewports ── */}
      <ScrollChevronRow
        as="ol"
        wrapperClassName="flex flex-1 min-w-0 max-md:hidden"
        className="relative flex items-center"
        focusSelector='[aria-current="step"]'
        focusKey={currentStep}
      >
        {INSTITUTION_STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isDone = index < currentStep;
          log('step render:', step, { isActive, isDone });

          return (
            <li key={step} className="inline-flex shrink-0 items-center">
              {/* Separator (before every step except the first) */}
              {index > 0 && <StepSeparator passed={index <= currentStep} />}

              {/* Step pill — icon + label */}
              <span
                className="inline-flex items-center gap-1.5 xl:gap-3"
                aria-current={isActive ? 'step' : undefined}
              >
                <CheckDiscIcon
                  className={[
                    'size-3.5 shrink-0',
                    isActive || isDone ? 'text-brand-green' : 'text-[#babab7]',
                  ].join(' ')}
                />
                <span
                  className="font-sans text-[14px] capitalize"
                  style={{
                    letterSpacing: '0.14px' /* 0.01em at 14px — Figma token */,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#387440' : '#6b6b6b',
                    lineHeight: '20px',
                  }}
                >
                  {step}
                </span>
              </span>
            </li>
          );
        })}
      </ScrollChevronRow>

      {/* ── Right: progress readout ──
           Figma node 3010:40725 — container 245×48px.
           Layout is two stacked rows (NOT one horizontal row):
             Row 1 (h=24): "COMPLETE" label on the left, XX% value on the right.
             Row 2 (h=6):  full-width progress bar track below (y=35).
           Previous implementation had all three in a single horizontal row
           which did not match the Figma spec. ── */}
      <div
        className="ml-4 flex shrink-0 flex-col gap-[4px] max-md:hidden"
        style={{ width: 'clamp(120px, 14.2vw, 245px)' }}
        aria-label={`${pct}% complete`}
      >
        {/* Row 1 — "COMPLETE" left, percentage right */}
        <div className="flex items-center justify-between">
          {/* 3010:40727 — "COMPLETE" label */}
          <span
            className="hidden font-sans text-[14px] uppercase sm:block"
            style={{
              letterSpacing: '0.5px',
              color: '#6b6b6b',
              lineHeight: '20px',
            }}
          >
            COMPLETE
          </span>
          {/* 3010:40729 — percentage value */}
          <span
            className="font-sans text-[14px] font-semibold"
            style={{ color: '#387440', lineHeight: '20px' }}
          >
            {pct}%
          </span>
        </div>

        {/* Row 2 — 3010:40731 progress bar, full-width track (h=6) */}
        <ProgressBar
          value={pct}
          max={100}
          size="md"
          label={`${pct}% complete`}
          className="w-full"
        />
      </div>
    </nav>
  );
};

export default InstitutionOnboardingBreadcrumb;
