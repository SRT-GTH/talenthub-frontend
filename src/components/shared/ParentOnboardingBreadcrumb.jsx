import { debug } from '../../utils/debug.js';
import ScrollChevronRow from '../ui/ScrollChevronRow.jsx';

const log = debug('ParentOnboardingBreadcrumb');

/*
 * ParentOnboardingBreadcrumb — horizontal progress bar for the parent sign-up
 * wizard. Figma node 2864:37569 (Flow B style).
 *
 * Step indicator style:
 *   completed (index < currentStep) → amber #c8951a circle + white check,
 *                                     label #967014 semibold
 *   active    (index === currentStep) → black #111 circle + white dot,
 *                                       label #111 semibold
 *   upcoming  (index > currentStep)  → grey #babab7 @45% circle (empty),
 *                                      label #babab7 medium
 * Right: "COMPLETE" + amber percentage + amber progress bar on #eedeb8 track.
 *
 * `large` (Flow A sign-up, Figma 2901:81385): 16px check discs on every step (gold #b48617 when done or current, #babab7 ahead), the current
 * label #8a6100 semibold and the others #6b6b6b, filled arrowheads, and a 245px "COMPLETE … n%" block over a 6px bar.
 *
 * Props:
 *   currentStep       {number}  0-based index of the active step. Default 0.
 *   completionPercent {number}  0-100 override. Defaults to
 *                               Math.round((currentStep / total) × 100).
 */

const PARENT_STEPS = [
  'Identity',
  'Verification',
  'Contact',
  'Security',
  'Link Ward',
  'Consent',
  'Done',
];

const StepCheck = () => (
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true" className="size-2">
    <path
      d="M1.5 4.2l1.6 1.6L6.6 2.2"
      stroke="#ffffff"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Step status circle — 15px filled, per-status fill + glyph.
const StepCircle = ({ completed, active }) => {
  if (completed) {
    return (
      <span
        className="flex size-[15px] shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: '#c8951a' }}
      >
        <StepCheck />
      </span>
    );
  }
  if (active) {
    return (
      <span
        className="flex size-[15px] shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: '#111111' }}
      >
        <span className="size-[4px] rounded-full" style={{ backgroundColor: '#ffffff' }} />
      </span>
    );
  }
  return (
    <span
      className="size-[15px] shrink-0 rounded-full"
      style={{ backgroundColor: '#babab7', opacity: 0.45 }}
    />
  );
};

// Large trail disc: 14px filled circle with a check inside a 16px box (Figma 20-check-circle-fill).
const LargeStepDisc = ({ reached }) => (
  <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
    <span
      className="flex size-[14px] items-center justify-center rounded-full"
      style={{ backgroundColor: reached ? '#b48617' : '#babab7' }}
    >
      <StepCheck />
    </span>
  </span>
);

const LargeSeparator = () => (
  <span aria-hidden="true" className="mx-2 inline-flex size-6 shrink-0 items-center justify-center">
    <svg viewBox="0 0 4 6" fill="#999999" style={{ width: 4, height: 6 }}>
      <path d="M0 0l4 3-4 3z" />
    </svg>
  </span>
);

const StepSeparator = () => (
  <span aria-hidden="true" className="inline-flex w-6 shrink-0 items-center justify-center">
    <svg viewBox="0 0 4 7" fill="none" style={{ width: 4, height: 7 }}>
      <path
        d="M1 1l2 2.5-2 2.5"
        stroke="#babab7"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

// `steps` lets the invited flow pass its own list (no Verification step).
const ParentOnboardingBreadcrumb = ({
  currentStep = 0,
  completionPercent,
  steps = PARENT_STEPS,
  large = false,
}) => {
  const total = steps.length;
  const pct =
    completionPercent !== undefined
      ? Math.max(0, Math.min(100, completionPercent))
      : Math.round((currentStep / total) * 100);

  log('render', { currentStep, total, pct });

  return (
    <nav
      aria-label="Parent onboarding steps"
      className={`flex ${large ? 'h-[59px] px-[clamp(24px,3.125vw,54px)]' : 'h-[52px] px-6'} shrink-0 items-center gap-0 bg-white max-md:h-auto max-md:px-0 max-md:py-0`}
      style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}
    >
      {/* ── Phones: one slim row "Step 3 of 7 · Contact  29%" with a 3px progress line (<= 36px) ── */}
      <div
        className="relative flex w-full items-center justify-between gap-3 px-4 py-2 md:hidden"
        aria-label={`${pct}% complete`}
      >
        <p className="min-w-0 truncate font-sans text-[13px] font-semibold leading-4 text-[#111111]">
          <span className="text-[#967014]">
            Step {Math.min(currentStep + 1, total)} of {total}
          </span>
          <span aria-hidden="true" className="px-1.5 text-[#babab7]">
            ·
          </span>
          <span>{steps[currentStep] ?? ''}</span>
        </p>
        <span
          className="shrink-0 font-sans text-[13px] font-bold leading-4"
          style={{ color: '#c8951a' }}
        >
          {pct}%
        </span>
        <span
          className="absolute inset-x-0 bottom-0 h-[3px]"
          style={{ backgroundColor: '#eedeb8' }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className="block h-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: '#c8951a' }}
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
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isDone = index < currentStep;

          return (
            <li key={step} className="inline-flex shrink-0 items-center">
              {index > 0 && (large ? <LargeSeparator /> : <StepSeparator />)}
              <span
                className={`inline-flex items-center ${large ? 'gap-3' : 'gap-2'}`}
                aria-current={isActive ? 'step' : undefined}
              >
                {large ? (
                  <LargeStepDisc reached={isDone || isActive} />
                ) : (
                  <StepCircle completed={isDone} active={isActive} />
                )}
                <span
                  className={`font-sans ${large ? 'text-[14px] tracking-[0.14px]' : 'text-[12px]'}`}
                  style={{
                    fontWeight: isActive || (isDone && !large) ? 600 : 500,
                    color: large
                      ? isActive
                        ? '#8a6100'
                        : '#6b6b6b'
                      : isDone
                        ? '#967014'
                        : isActive
                          ? '#111111'
                          : '#babab7',
                    lineHeight: 'normal',
                  }}
                >
                  {step}
                </span>
              </span>
            </li>
          );
        })}
      </ScrollChevronRow>

      {/* ── Right: completion readout — amber ── */}
      {large && (
        <div
          className="ml-4 flex w-[clamp(140px,14.2vw,245px)] shrink-0 flex-col gap-[8px] max-md:hidden"
          aria-label={`${pct}% complete`}
        >
          <div className="flex items-center justify-between font-sans text-[14px] leading-4">
            <span className="font-medium tracking-[0.5px] text-[#6b6b6b]">COMPLETE</span>
            <span className="font-semibold text-[#8a6100]">{pct}%</span>
          </div>
          <div
            className="h-[6px] w-full overflow-hidden rounded-full bg-[#e1eae2]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: '#b48617' }}
            />
          </div>
        </div>
      )}
      <div
        className={`ml-4 flex shrink-0 flex-col items-end gap-[3px] max-md:hidden ${large ? 'hidden' : ''}`}
        aria-label={`${pct}% complete`}
      >
        <span
          className="hidden font-sans text-[10px] max-lg:text-[12px] font-bold uppercase sm:block"
          style={{ letterSpacing: '0.6px', color: '#babab7', lineHeight: 'normal' }}
        >
          Complete
        </span>
        <div className="flex items-center gap-[8px]">
          <span
            className="font-sans text-[13px] font-bold"
            style={{ color: '#c8951a', lineHeight: 'normal' }}
          >
            {pct}%
          </span>
          <div
            className="h-[5px] w-[100px] overflow-hidden rounded-full"
            style={{ backgroundColor: '#eedeb8' }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: '#c8951a' }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default ParentOnboardingBreadcrumb;
