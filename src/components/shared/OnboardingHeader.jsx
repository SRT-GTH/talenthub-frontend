/*
 * OnboardingHeader — 58px strip that sits below the main Nav on every
 * onboarding step. Left side carries the breadcrumb trail through all
 * 8 stages of the talent flow (Role → Done). Right side shows the
 * completion meter (label + percent + 6px progress rail).
 *
 * Figma source: Frame 150 / 153 across nodes 2236:830, 2282:7563+,
 * 2282:10259, 2329:3893 (profile step). Background sits on white with
 * a 1px hairline at the bottom.
 *
 * Steps array is shared so every step page renders the same trail
 * with just `currentKey` swapped — pre-current steps render as
 * "completed" (green check + muted dark grey label), the current
 * step is highlighted in brand-green/600, and post-current steps
 * are muted grey/500.
 */

import {
  getTalentOnboardingSteps,
  getOnboardingPercent,
  TALENT_STEP_PERCENT,
} from './onboardingSteps.js';
import { useOnboarding } from '../../hooks/useOnboarding.js';
import ScrollChevronRow from '../ui/ScrollChevronRow.jsx';
import checkGreen from '../../assets/onboarding-header/check-green.svg';
import checkGrey from '../../assets/onboarding-header/check-grey.svg';
import separator from '../../assets/onboarding-header/separator.svg';
import separatorGrey from '../../assets/onboarding-header/separator-grey.svg';

const playfulProgressLabel = (pct) =>
  pct < 35 ? 'GOOD START' : pct < 80 ? 'KEEP GOING' : 'NEARLY THERE';

const OnboardingHeader = ({ steps: stepsProp, currentKey, percent, completedTone = 'muted' }) => {
  // Steps list defaults to whatever the talent context implies (the
  // Parent step appears automatically for under-18 users). Callers can
  // still override with an explicit `steps` prop — e.g. parent/recruiter
  // flows will pass their own catalogue once those land.
  const { isMinor } = useOnboarding();
  const steps = stepsProp ?? getTalentOnboardingSteps({ isMinor: Boolean(isMinor) });
  const currentIndex = steps.findIndex((s) => s.key === currentKey);
  // The under-18 Parent step's Focused frames draw the meter and its label in gold.
  const parentStep = !stepsProp && currentKey === 'parent';
  // Progress follows the trail: every step before the current one counts as
  // done, and reaching the last step ("Done") is 100%. The minor path has an
  // extra Parent step, so its percentages differ slightly. Callers can still
  // pass an explicit `percent` to override.
  const computed = getOnboardingPercent(steps, currentIndex);
  // No `steps` prop means the talent flow, which Figma draws with its own percents, grey labels, two-tone
  // separators and a taller meter. The other roles keep the look they had.
  const talent = !stepsProp;
  const figmaPercent = talent ? TALENT_STEP_PERCENT[currentKey] : undefined;
  const clamped = Math.max(0, Math.min(100, percent ?? figmaPercent ?? computed));

  return (
    <div className="relative h-[58px] w-full border-b border-[#F1F1EF] bg-white max-md:h-auto">
      {/* Phones: one slim row "Step 3 of 8 · Contact  38%" with a 3px progress line (<= 36px) */}
      <div className="relative flex items-center justify-between gap-3 px-4 py-2 md:hidden">
        <p className="min-w-0 truncate text-[13px] font-semibold leading-4 text-brand-green">
          <span className="text-[#575755]">
            Step {currentIndex >= 0 ? currentIndex + 1 : 1} of {steps.length}
          </span>
          <span aria-hidden="true" className="px-1.5 text-[#BABAB7]">
            ·
          </span>
          <span className="capitalize" aria-current="step">
            {steps[currentIndex]?.label ?? ''}
          </span>
        </p>
        <span className="shrink-0 text-[13px] font-semibold leading-4 text-brand-green">
          {clamped}%
        </span>
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] bg-[#EBF1EC]"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Onboarding completion"
        >
          <div
            className="h-full bg-brand-green transition-[width] duration-300"
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>

      <div className="mx-auto flex h-full items-center justify-between px-[54px] max-md:hidden">
        {/* Breadcrumbs */}
        <ScrollChevronRow
          as="nav"
          aria-label="Onboarding progress"
          wrapperClassName="min-w-0 flex-1"
          className="relative flex items-center gap-2 text-[14px] leading-4 capitalize"
          focusSelector='[aria-current="step"]'
          focusKey={currentKey}
          style={{ letterSpacing: '0.14px' }}
        >
          {steps.map((step, index) => {
            const isActive = step.key === currentKey;
            const isCompleted = currentIndex >= 0 && index < currentIndex;
            // Figma: done AND current steps carry the green check-circle, upcoming the grey one.
            const reached = isActive || isCompleted;
            return (
              <div key={step.key} className="flex shrink-0 items-center gap-2">
                {index > 0 && (
                  <img
                    src={talent && index > currentIndex ? separatorGrey : separator}
                    alt=""
                    aria-hidden="true"
                    className="size-6 shrink-0"
                  />
                )}
                {/* icon + label: 16px glyph, 12px gap (Figma "Breadcrumbs" instance) */}
                <span className="inline-flex items-center gap-3">
                  <img
                    src={reached ? checkGreen : checkGrey}
                    alt=""
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span
                    className={
                      isActive
                        ? talent && step.key === 'parent'
                          ? 'font-semibold text-[#8a6100]'
                          : 'font-semibold text-brand-green'
                        : isCompleted && completedTone === 'brand'
                          ? 'font-medium text-brand-green'
                          : talent
                            ? 'font-medium text-[#6b6b6b]'
                            : 'font-medium text-[#BABAB7]'
                    }
                    aria-current={isActive ? 'step' : undefined}
                  >
                    {step.label}
                  </span>
                </span>
              </div>
            );
          })}
        </ScrollChevronRow>

        {/* Completion meter */}
        <div
          className={`flex shrink-0 flex-col pl-6 ${talent ? 'w-[269px] gap-1' : 'w-[245px] gap-2'}`}
        >
          <div className="flex items-center justify-between text-[14px] leading-4">
            {/* Focused frames say "COMPLETE"; the Playful frames cheer by progress: GOOD START (12 / 25%), KEEP GOING
                (40 / 55 / 70%), NEARLY THERE (90%) */}
            <span
              className={
                talent
                  ? 'font-medium capitalize leading-6 text-[#6b6b6b] playful:font-bold playful:text-brand-green'
                  : 'font-medium capitalize text-[#BFBFBF] playful:text-[#1c2a21]'
              }
              style={{ letterSpacing: '0.5px' }}
            >
              <span className="playful:hidden">COMPLETE</span>
              <span className="hidden playful:inline">{playfulProgressLabel(clamped)}</span>
            </span>
            <span
              className={`font-semibold ${parentStep ? 'text-[#8a6100] playful:text-brand-green' : 'text-brand-green'}`}
            >
              {clamped}%
            </span>
          </div>
          <div
            className={`w-full overflow-hidden rounded-full ${
              talent
                ? `h-1.5 ${parentStep ? 'bg-[#faf4e8]' : 'bg-[#e1eae2]'} playful:h-2.5 playful:border playful:border-[rgba(28,42,33,0.35)] playful:bg-[#fbf6ea]`
                : 'h-1.5 bg-[#EBF1EC]'
            }`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${parentStep ? 'bg-[#c8951a] playful:bg-brand-green' : 'bg-brand-green'}`}
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingHeader;
