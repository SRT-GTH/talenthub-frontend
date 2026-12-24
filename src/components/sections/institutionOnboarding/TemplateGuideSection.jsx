import { useNavigate } from 'react-router-dom';
import Button from '../../ui/Button.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import { ArrowRightIcon } from '../../shared/assets.jsx';
import downloadIcon from '../../../assets/institution/onboarding/bulk-download-icon.svg';
import { StepHead } from './onboardingParts.jsx';
import { debug } from '../../../utils/debug.js';
import { TEMPLATE_FILENAME, downloadTemplate } from '../../../services/institutionBulk.js';

const log = debug('TemplateGuideSection');

/*
 * TemplateGuideSection — Phase 4 / Bulk Upload — column reference guide.
 * Figma frame: 3007:39760 ("Template guide(CSV)")
 *
 * Explains the structure of {TEMPLATE_FILENAME} so institution
 * admins know what fields to fill before proceeding to the editable
 * spreadsheet.
 *
 * Route:    /onboarding/institution/template-guide
 * Layout:   InstitutionOnboardingLayout  (right panel VISIBLE — does not end
 *           with '/activate' or '/template')
 * Next step: /onboarding/institution/template  (editable spreadsheet)
 *
 * Placement in onboarding flow:
 *   activate → template-guide (this) → template → upload
 *
 * Figma nodes referenced:
 *   3007:40275   caption badge ("04 | Bulk Upload")
 *   3007:40284   headline "Start with the template."
 *   3007:40286   subtitle text (verbatim)
 *   3007:40287   decorative divider line
 *   3007:40571   required column dot swatch in legend
 *   3007:40572   "Required column" legend label
 *   3007:40574   optional column dot swatch in legend
 *   3007:40575   "Optional column" legend label
 *   3007:40577   guide header bar ("{TEMPLATE_FILENAME}" + "Fixed format")
 *   3007:40584   Student identity section (top-left)
 *   3007:40585   "Student identity" section header
 *   3007:40587   "First Name"
 *   3007:40589   "Last Name"
 *   3007:40591   "Middle Name"
 *   3007:40593   "Date of Birth"   3007:40594  "DD/MM/YYYY"
 *   3007:40596   "Gender"          3007:40597  "Male / Female"
 *   3007:40598   Contact section (top-right)
 *   3007:40599   "Contact(at least one)"
 *   3007:40601   "Email Address"
 *   3007:40603   "Phone Number"    3007:40604  "+233…"
 *   3007:40605   Education section (bottom-left)
 *   3007:40606   "Education"
 *   3007:40608   "Level"           3007:40609  "JHS / SHS / University"
 *   3007:40611   "Grade"           3007:40612  "JHS1, SHS2, Level 100…"
 *   3007:40613   Parent/Guardian section (bottom-right)
 *   3007:40614   "Parent / Guardian (minors only)"
 *   3007:40616   "Guardian First Name"
 *   3007:40618   "Guardian Last Name"
 *   3007:40620   "Guardian Email or Phone"
 *   3010:40802   Relationship frame
 *   3007:40622   "Relationship"    3007:40623  "Mother / Father…"
 *   3010:40810   download/secondary button
 *   3007:40296   primary CTA button
 *
 * The columns listed are the ones the upload really reads (services/institutionBulk.js), not Figma's list
 * (Middle Name, separate guardian names, Relationship), which the parser and the backend do not have.
 */

// Figma 3010:40860, the download row's 20px icon.
const DownloadIcon = () => (
  <img src={downloadIcon} alt="" aria-hidden="true" className="size-5" draggable={false} />
);

// ── Legend dot + label ────────────────────────────────────────────────────────
const LegendDot = ({ dotClass, children }) => (
  <span className="inline-flex items-center gap-2">
    {/* Figma: 6×7px rounded-rectangle swatch */}
    <span className={`shrink-0 rounded-full size-[7px] ${dotClass}`} aria-hidden="true" />
    <span
      className="font-sans font-normal text-[#6b6b6b]"
      style={{ fontSize: '12px', letterSpacing: '0.2px' }}
    >
      {children}
    </span>
  </span>
);

// ── Field row — dot + label + optional hint text ──────────────────────────────
const FieldRow = ({ required = true, label, hint }) => (
  <div className="flex items-start gap-[8px] max-md:min-h-7 max-md:items-center">
    {/* dot: green = required, grey = optional */}
    <span
      className={[
        'mt-[4px] max-md:mt-0 shrink-0 rounded-full size-[6px]',
        required ? 'bg-[#387440]' : 'bg-[#c6c6c3]',
      ].join(' ')}
      aria-hidden="true"
    />
    <span className="font-sans text-[12px] leading-[15px] text-[#575755] max-md:text-[13px]">
      {label}
    </span>
    {hint && (
      <span className="font-sans text-[12px] leading-[15px] text-[#6b6b6b] max-md:ml-auto max-md:text-right max-md:text-[#737373]">
        {hint}
      </span>
    )}
  </div>
);

// ── Section header inside a quadrant ─────────────────────────────────────────
const QuadrantHeader = ({ children }) => (
  <p className="mb-[12px] max-md:mb-1 font-sans text-[11px] max-lg:text-[12px] font-bold uppercase tracking-[0.6px] leading-[13px] text-[#70706e] max-md:text-brand-green">
    {children}
  </p>
);

// ── Main component ────────────────────────────────────────────────────────────

const TemplateGuideSection = () => {
  const navigate = useNavigate();

  log('mount');

  const handleContinue = () => {
    log('continue → /onboarding/institution/template');
    navigate('/onboarding/institution/template');
  };

  const handleDownload = (e) => {
    e.preventDefault();
    log('download template CSV clicked');
    downloadTemplate();
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-3 py-16 px-6 max-md:gap-3 max-md:px-4 max-md:py-4">
      <StepHead
        index="04"
        label="Bulk Upload"
        titleClassName="max-w-[420px]"
        ledeClassName="max-w-[520px]"
        title={
          <>
            Start with the <span className="text-brand-green">template.</span>
          </>
        }
      >
        Download the official GTH template, fill in students offline, then upload it. Don&apos;t
        create your own: column names must match.
      </StepHead>

      {/* ── Guide section: legend + column reference table ── */}
      <div className="flex w-full flex-col gap-4 max-w-[698px] max-md:gap-3">
        {/* Legend — Figma 3007:40569 "Frame 338": Required column + Optional column */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 max-md:justify-start max-md:gap-x-4 max-md:gap-y-1"
          role="list"
          aria-label="Column colour legend"
        >
          {/* 3007:40571 (required dot) + 3007:40572 "Required column" */}
          <LegendDot dotClass="bg-[#387440]">Required column</LegendDot>
          {/* 3007:40574 (optional dot) + 3007:40575 "Optional column" */}
          <LegendDot dotClass="bg-[#c6c6c3]">Optional column</LegendDot>
        </div>

        {/* Column reference table — Figma 3007:40576 "Background+Border" */}
        <div
          className="w-full overflow-hidden rounded-[16px] border border-[#e6e6e6] max-md:overflow-visible max-md:rounded-none max-md:border-0 max-md:shadow-none!"
          style={{ boxShadow: '0 2px 8px 0 rgba(0,0,0,0.06)' }}
        >
          {/* ── Header bar — Figma 3007:40577 ── */}
          <div className="flex items-center gap-3 bg-[#387440] px-4 py-[10px] max-md:hidden">
            {/* 3007:40581 — "{TEMPLATE_FILENAME}" */}
            <span className="font-sans text-[14px] font-semibold leading-[24px] text-white">
              {TEMPLATE_FILENAME}
            </span>

            {/* 3007:40582 "Overlay" — "Fixed format" badge */}
            <span className="rounded-[4px] bg-white/20 px-[8px] py-[2px] font-sans text-[12px] leading-[14px] text-white">
              Fixed format
            </span>
          </div>

          {/* ── 2×2 quadrant grid ── */}
          <div className="grid grid-cols-2 divide-x divide-[#e6e6e6] bg-[#fdfdfc] max-md:bg-transparent max-md:grid-cols-1 max-md:divide-x-0">
            {/* TOP-LEFT — Figma 3007:40584 "HorizontalBorder" ── */}
            {/* ── Student identity (3007:40585) ── */}
            <div className="border-b border-[#e6e6e6] p-4 max-md:px-0 max-md:py-3">
              {/* 3007:40585 */}
              <QuadrantHeader>Student identity</QuadrantHeader>
              <div className="flex flex-col gap-[10px] max-md:gap-0.5">
                {/* 3007:40587 First Name — required */}
                <FieldRow required label="First Name" />
                {/* 3007:40589 Last Name — required */}
                <FieldRow required label="Last Name" />
                {/* 3007:40591 Middle Name — optional */}
                {/* 3007:40593 Date of Birth + 3007:40594 DD/MM/YYYY */}
                <FieldRow required label="Date of Birth" hint="DD/MM/YYYY" />
                {/* 3007:40596 Gender + 3007:40597 Male / Female */}
                <FieldRow required={false} label="Gender" hint="Male / Female" />
              </div>
            </div>

            {/* TOP-RIGHT — Figma 3007:40598 "Border" ── */}
            {/* ── Contact (at least one) (3007:40599) ── */}
            <div className="border-b border-[#e6e6e6] p-4 max-md:px-0 max-md:py-3">
              {/* 3007:40599 */}
              <QuadrantHeader>Contact</QuadrantHeader>
              <div className="flex flex-col gap-[10px] max-md:gap-0.5">
                {/* 3007:40601 Email Address — required (at least one) */}
                <FieldRow required label="Email" hint="Invite is sent here" />
                {/* 3007:40603 Phone Number + 3007:40604 +233… — required (at least one) */}
                <FieldRow required label="Phone" hint="0241234567 or +233…" />
              </div>
            </div>

            {/* BOTTOM-LEFT — Figma 3007:40605 "HorizontalBorder" ── */}
            {/* ── Education (3007:40606) ── */}
            <div className="p-4 max-md:px-0 max-md:py-3">
              {/* 3007:40606 */}
              <QuadrantHeader>Education</QuadrantHeader>
              <div className="flex flex-col gap-[10px] max-md:gap-0.5">
                {/* 3007:40608 Level + 3007:40609 JHS / SHS / University */}
                <FieldRow required={false} label="Level" hint="JHS / SHS / University" />
                {/* 3007:40611 Grade + 3007:40612 JHS1, SHS2, Level 100… */}
                <FieldRow required={false} label="Grade" hint="JHS1, SHS2, Level 100…" />
              </div>
            </div>

            {/* BOTTOM-RIGHT — Figma 3007:40613 "Border" ── */}
            {/* ── Parent / Guardian (minors only) (3007:40614) ── */}
            <div className="p-4 max-md:px-0 max-md:py-3">
              {/* 3007:40614 */}
              <QuadrantHeader>Parent / Guardian (minors only)</QuadrantHeader>
              <div className="flex flex-col gap-[10px] max-md:gap-0.5">
                {/* 3007:40616 Guardian First Name — optional */}
                <FieldRow required={false} label="Parent Name" />
                {/* 3007:40618 Guardian Last Name — optional */}
                <FieldRow required={false} label="Parent Email" hint="Required if under 18" />
                {/* 3007:40620 Guardian Email or Phone — optional */}
                <FieldRow required={false} label="Parent Phone" />
                {/* 3010:40802 Relationship frame: 3007:40622 "Relationship" + 3007:40623 "Mother / Father…" */}
                <FieldRow required={false} label="Student ID" hint="Your own reference" />
              </div>
            </div>
          </div>
        </div>

        {/* ── Download button — Figma 3010:40810 (secondary, h=44) ──
             Label from the frame. ── */}
        <a
          href="#"
          onClick={handleDownload}
          className="flex w-full items-center justify-center gap-2 rounded-[8px] border-b border-[#387440] px-[34px] py-[10px] max-md:h-10 max-md:px-4 max-md:py-0 text-[#387440] transition-opacity duration-100 hover:opacity-80"
          style={{ boxShadow: '0px 2px 0px 0px rgba(17,17,17,0.2)' }}
          aria-label={`Download ${TEMPLATE_FILENAME}`}
        >
          <DownloadIcon />
          <span className="font-sans font-semibold text-[12px] max-md:text-[13px] tracking-[0.1px] leading-[24px]">
            Download GTH Template (.csv)
          </span>
          <ArrowRightIcon />
        </a>

        {/* ── Primary CTA — Figma 3007:40296 (primary, h=56) ──
             Figma says "I have my file ready" here too, but this button leads to the sheet preview,
             where that same label starts the upload, so it keeps its own wording. ── */}
        <StickyActionBar bleed={16}>
          <Button
            type="button"
            variant="primary"
            size="lg"
            rightIcon={<ArrowRightIcon />}
            onClick={handleContinue}
            className="w-full"
          >
            I&apos;m ready to fill the template
          </Button>
        </StickyActionBar>
      </div>
    </div>
  );
};

export default TemplateGuideSection;
