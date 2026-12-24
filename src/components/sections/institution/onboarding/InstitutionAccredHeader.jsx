import { Link } from 'react-router-dom';
import StyleSwitch from '../../../ui/StyleSwitch.jsx';
import gthLogoStacked from '../../../../assets/brand/gth-logo-stacked.webp';
import { ArrowLeftIcon, HelpIcon } from './institutionOnboardingIcons.jsx';
import { ACCREDITATION as U } from './data/institutionOnboardingData.js';

/*
 * InstitutionAccredHeader — the two bars above the accreditation page (Figma 11.4.1b 8596:988): "Nav" 90 high on #f8f8f4 (logo · gold "Change input mode" #c8951a / 2px #967014 ·
 * "Save & Exit" · help · the signed-in person's chip) and the 64 high "Stage bar" (← Verification checklist · "STEP 5 OF 7" chip + "Accreditation documents" · "4 of 7 done · 57%" + one segment per sign-up stage
 * (done #387440, the next #c8951a, the rest #e7e7e7) · "Auto-saved"). The stage numbers are the drawn ones (sign-up is finished before this page opens).
 * Help opens an email to the institutions team. Props: onChangeMode, listView, name (signed-in person).
 */

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '·';
const shortName = (name) => {
  const [first, last] = String(name || '').split(/\s+/);
  return [first, last ? `${last[0]}.` : ''].filter(Boolean).join(' ');
};

const STAGES = 7;
const STAGES_DONE = 4;

const InstitutionAccredHeader = ({ onChangeMode, listView, name }) => {
  const progress = `${STAGES_DONE} of ${STAGES} done · ${Math.round((STAGES_DONE / STAGES) * 100)}%`;
  return (
    <>
      <header className="flex min-h-[90px] w-full shrink-0 items-center justify-between gap-[12px] border-b border-solid border-[#e7e7e7] bg-[#f8f8f4] px-[clamp(16px,3.7vw,64px)] py-[12px] shadow-[0_1px_2px_rgba(27,36,44,0.12)]">
        <Link to="/institution" aria-label="Ghana Talent Hub, institution home">
          <img
            src={gthLogoStacked}
            alt="Ghana Talent Hub"
            className="h-[66px] w-[71px] max-md:h-10 max-md:w-[43px]"
          />
        </Link>
        <div className="flex items-center gap-[clamp(10px,1.4vw,24px)]">
          <StyleSwitch className="max-md:hidden max-lg:[&_button>span]:sr-only" />
          <button
            type="button"
            aria-pressed={listView}
            onClick={onChangeMode}
            className="inline-flex min-h-[44px] items-center gap-[8px] rounded-[10px] border-2 border-solid border-[#967014] bg-[#c8951a] px-[clamp(12px,1.4vw,24px)] py-[10px] font-sans text-[14px] leading-[24px] font-bold tracking-[0.1px] text-white shadow-[0_1px_2px_rgba(15,15,10,0.05),0_2px_8px_rgba(15,15,10,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8951a] max-sm:hidden"
          >
            Change input mode
          </button>
          <Link
            to="/institution"
            className="inline-flex min-h-[24px] items-center font-sans text-[14px] leading-[24px] font-medium tracking-[0.2px] text-[#387440] underline"
          >
            Save &amp; Exit
          </Link>
          <a
            href="mailto:info@ghanatalenthub.com?subject=Accreditation"
            aria-label="Help: email the institutions team"
            className="grid size-[36px] place-items-center rounded-full border border-solid border-[#e2e8f0] bg-[#f8fafc] text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
          >
            <HelpIcon className="size-[16px]" />
          </a>
          {name ? (
            <span className="inline-flex h-[40px] items-center gap-[7px] rounded-[10px] border border-solid border-[#c1d4c4] bg-[#fffefc] px-[16px] font-sans text-[14px] leading-[24px] font-medium tracking-[0.2px] text-[#1c2a21] max-sm:hidden">
              <span
                aria-hidden="true"
                className="grid size-[24px] place-items-center rounded-full bg-[#387440] text-[10px] max-lg:text-[12px] leading-[12px] font-semibold text-white"
              >
                {initials(name)}
              </span>
              {shortName(name)}
            </span>
          ) : null}
        </div>
      </header>
      <div className="grid min-h-[64px] w-full grid-cols-[1fr_auto_1fr] items-center gap-[12px] border-b border-solid border-[#e7e7e7] bg-white px-[clamp(16px,3.7vw,64px)] py-[8px]">
        <Link
          to="/institution/accreditation/status"
          className="inline-flex min-h-[24px] w-fit items-center gap-[8px] font-sans text-[14px] leading-[17px] font-semibold text-[#387440] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        >
          <ArrowLeftIcon className="size-[16px]" />
          {U.checklist}
        </Link>
        <div className="flex items-center justify-center gap-[10px]">
          <span className="inline-flex items-center rounded-full border border-solid border-[#1c2a21]/10 bg-[#ebf1ec] px-[10px] py-[4px] font-sans text-[11px] leading-[13px] font-semibold tracking-[0.3px] text-[#387440] max-lg:text-[12px]">
            STEP {STAGES_DONE + 1} OF {STAGES}
          </span>
          <span className="font-sans text-[15px] leading-[18px] font-semibold text-[#1c2a21] max-md:hidden">
            {U.stepName}
          </span>
        </div>
        <div className="flex items-center justify-end gap-[12px]">
          <span className="font-sans text-[13px] leading-[16px] font-medium text-[#595959] max-md:hidden">
            {progress}
          </span>
          <span className="flex gap-[4px]" role="img" aria-label={progress}>
            {Array.from({ length: STAGES }, (_, i) => (
              <span
                key={i}
                style={{
                  backgroundColor:
                    i < STAGES_DONE ? '#387440' : i === STAGES_DONE ? '#c8951a' : '#e7e7e7',
                }}
                className="h-[6px] w-[18px] rounded-[3px] max-md:w-[10px]"
              />
            ))}
          </span>
          <span className="font-sans text-[12px] leading-[14px] font-medium text-[#595959] max-lg:hidden">
            Auto-saved
          </span>
        </div>
      </div>
    </>
  );
};

export default InstitutionAccredHeader;
