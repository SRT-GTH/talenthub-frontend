import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../ui/Button.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import TagRow from '../../ui/TagRow.jsx';
import { ArrowRightIcon } from '../../shared/assets.jsx';
import downloadIcon from '../../../assets/institution/onboarding/bulk-download-icon.svg';
import excelIcon from '../../../assets/institution/onboarding/bulk-excel-icon.svg';
import tipIcon from '../../../assets/institution/onboarding/bulk-tip-icon.svg';
import { StepHead } from './onboardingParts.jsx';
import { debug } from '../../../utils/debug.js';
import {
  TEMPLATE_COLUMNS,
  TEMPLATE_FILENAME,
  downloadTemplate,
  loadBulkTemplate,
} from '../../../services/institutionBulk.js';

const log = debug('TemplateSection');

/*
 * TemplateSection — Step 4 of the institution bulk-onboarding wizard.
 * Figma frames: 2977:85777 (main screen).
 *
 * Shows a read-only preview spreadsheet (static display only — not editable)
 * so the institution admin can see how the template looks before proceeding.
 *
 * A Download link saves the template as CSV (opens in Excel) for offline fill-in.
 * The columns come from TEMPLATE_COLUMNS in services/institutionBulk.js, which
 * is also what the upload step reads, so the two cannot drift apart.
 * The CTA "I have my file ready" continues to the Upload step.
 *
 * Route:   /onboarding/institution/template
 * Layout:  InstitutionOnboardingLayout (right panel hidden for this path)
 *
 * Figma nodes referenced:
 *   3002:39084  headline
 *   3002:39086  subtitle
 *   3003:39103  legend row
 *   3003:39106  title bar
 *   3003:39107  spreadsheet window controls
 *   3010:40860  download link row
 *   3002:39051  CTA button
 *
 * Copy rule: ALL text comes verbatim from Figma MCP — never invented.
 */

// Figma 3010:40860, the download row's 20px icon.
const DownloadIcon = () => (
  <img src={downloadIcon} alt="" aria-hidden="true" className="size-5" draggable={false} />
);

// ── Legend swatch + label ─────────────────────────────────────────────────
const LegendItem = ({ swatchClass, star = false, label }) => (
  <span className="inline-flex items-center gap-1.5">
    {star ? (
      <span
        className="font-bold text-[#c8951a]"
        style={{ fontSize: '14px', lineHeight: 1 }}
        aria-hidden="true"
      >
        ★
      </span>
    ) : (
      <span
        className={`inline-block shrink-0 rounded-[2px] size-[14px] ${swatchClass}`}
        aria-hidden="true"
      />
    )}
    <span
      className="font-sans font-normal text-[#6b6b6b]"
      style={{ fontSize: '12px', letterSpacing: '0.2px' }}
    >
      {label}
    </span>
  </span>
);

const LEGEND_ITEMS = [
  { label: 'Required column', swatchClass: 'bg-[#ebf1ec] border border-[#c1d4c4]' },
  { label: 'Optional column', swatchClass: 'bg-[#f9f9f9] border border-[#d0d0d0]' },
  { label: 'Minors only', swatchClass: 'bg-[#fff8e6] border border-[rgba(0,0,0,0.1)]' },
];

// ── Column definitions (Figma: header row cells) ──────────────────────────
// type: 'required' | 'optional' | 'minors'
// star: renders ★ in #eedeb8 next to label
// subTag / subTagType: small overlay badge ('white' = semi-transparent white bg,
//                      'amber' = semi-transparent amber bg for Minors cols)
// Same columns as the upload parser (services/institutionBulk.js); GTH admins can change them, so they're re-read after
// loadBulkTemplate() (see the component). SAMPLE rows below are keyed by the built-in column order.
const SAMPLE_KEYS = TEMPLATE_COLUMNS.map((c) => c.key);
const toColumns = () =>
  TEMPLATE_COLUMNS.map((c) => ({
    key: c.key,
    label: c.header,
    type: c.required ? 'required' : c.minors ? 'minors' : 'optional',
    star: Boolean(c.required),
    ...(c.minors ? { subTag: 'Minors', subTagType: 'amber' } : {}),
    ...(!c.required && !c.minors ? { subTag: 'Optional', subTagType: 'white' } : {}),
  }));

// Column widths (px)
const COL_W = {
  firstName: 100,
  lastName: 100,
  dob: 96,
  gender: 72,
  email: 170,
  phone: 120,
  level: 84,
  grade: 84,
  studentId: 96,
  parentName: 140,
  parentEmail: 170,
  parentPhone: 120,
};

const TOTAL_DATA_W = Object.values(COL_W).reduce((a, b) => a + b, 0); // 1395
const ROW_NUM_W = 36;
const TABLE_W = ROW_NUM_W + TOTAL_DATA_W;

// Cell background + border per column type
const CELL_CLS = {
  required: 'bg-[#ebf1ec] border-[#c1d4c4]',
  optional: 'bg-[#f9f9f9] border-[#d0d0d0]',
  minors: 'bg-[#fff8e6] border-[rgba(0,0,0,0.1)]',
};

// Sample data rows — verbatim from Figma, hint-only cells set to ''
const SAMPLE = [
  [
    'Kofi',
    'Mensah',
    '12/03/2001',
    'Male',
    'k.mensah@example.com',
    '0241234567',
    'University',
    'Level 200',
    'CU-0001',
    '',
    '',
    '',
  ],
  [
    'Ama',
    'Boateng',
    '28/07/2000',
    'Female',
    'ama.b@example.com',
    '0244567890',
    'University',
    'Level 300',
    'CU-0002',
    '',
    '',
    '',
  ],
  [
    'Kwame',
    'Asante',
    '14/09/2009',
    'Male',
    'k.asante@example.com',
    '0205550001',
    'SHS',
    'SHS 2',
    'CU-0003',
    'Akosua Asante',
    'akosua.asante@example.com',
    '0205551234',
  ],
  [
    'Adwoa',
    'Frimpong',
    '02/11/2008',
    'Female',
    'a.frimpong@example.com',
    '0277000002',
    'SHS',
    'SHS 3',
    'CU-0004',
    'Kojo Frimpong',
    'kojo.f@example.com',
    '',
  ],
];
const INITIAL_ROWS = [
  ...SAMPLE.map((cells) => Object.fromEntries(SAMPLE_KEYS.map((k, i) => [k, cells[i] ?? '']))),
  // two blank rows so the sheet looks ready for input
  Object.fromEntries(SAMPLE_KEYS.map((k) => [k, ''])),
  Object.fromEntries(SAMPLE_KEYS.map((k) => [k, ''])),
];

// Tips (verbatim from Figma)
const TIPS = [
  { label: 'Date format:', value: 'DD/MM/YYYY', suffix: '— e.g. 14/09/2009' },
  { label: 'Level values:', value: 'JHS, SHS, University, Technical', suffix: '' },
  { label: 'Max', value: '10,000 rows', suffix: 'per batch · CSV or Excel accepted' },
];

// ── HeaderCell sub-component ──────────────────────────────────────────────
const HeaderCell = ({ col }) => (
  <th
    style={{ width: COL_W[col.key], minWidth: COL_W[col.key] }}
    className="relative h-[38px] bg-[#387440] border border-[rgba(255,255,255,0.2)] p-0 font-normal"
  >
    <div className="flex flex-wrap items-center gap-x-[3px] gap-y-0 px-[7.5px] pt-[10px]">
      <span className="font-sans font-semibold text-[11px] max-lg:text-[12px] text-white leading-none whitespace-nowrap tracking-[0.2px]">
        {col.label}
      </span>
      {col.star && (
        <span
          className="font-bold text-[#eedeb8] text-[11px] max-lg:text-[12px] leading-none"
          aria-hidden="true"
        >
          ★
        </span>
      )}
      {col.subTag && (
        <span
          className={[
            'inline-flex items-center rounded-[2px] px-[4px] h-[13px]',
            'font-sans font-normal text-[10px] max-lg:text-[12px] text-white leading-none whitespace-nowrap',
            col.subTagType === 'amber' ? 'bg-[rgba(200,149,26,0.3)]' : 'bg-[rgba(255,255,255,0.2)]',
          ].join(' ')}
        >
          {col.subTag}
        </span>
      )}
    </div>
    {/* Column resize handle — decorative */}
    <div
      className="absolute right-[-0.5px] top-[3.5px] bottom-[3.5px] w-[3px] rounded-[1px] bg-[rgba(255,255,255,0.3)]"
      aria-hidden="true"
    />
  </th>
);

// ── Read-only DataCell ────────────────────────────────────────────────────
const ReadCell = ({ colType, value }) => (
  <td className={`h-[23px] border ${CELL_CLS[colType] ?? CELL_CLS.required} p-0`}>
    <span className="block px-[7.5px] font-sans text-[12px] leading-[22px] text-[#222] truncate">
      {value}
    </span>
  </td>
);

// ── Main component ────────────────────────────────────────────────────────
const TemplateSection = () => {
  const navigate = useNavigate();
  const [COLUMNS, setColumns] = useState(toColumns);
  useEffect(() => {
    let live = true;
    loadBulkTemplate().then(() => live && setColumns(toColumns()));
    return () => {
      live = false;
    };
  }, []);

  log('mount');
  log('render', { rowCount: INITIAL_ROWS.length });

  // ── CTA ───────────────────────────────────────────────────────────────
  const handleContinue = () => {
    log('CTA clicked — navigating to upload step');
    navigate('/onboarding/institution/upload');
  };

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10 md:py-16 lg:px-8 max-md:py-4">
      <div className="flex w-full max-w-[1423px] flex-col items-center gap-3 max-md:gap-3">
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

        {/* ── Legend ── */}
        {/* Phones/tablets: single-line TagRow with "+N" overflow; desktop keeps the wrapped row below. */}
        <div className="w-full lg:hidden" role="list" aria-label="Column colour legend">
          <TagRow
            items={LEGEND_ITEMS}
            renderItem={(item) => <LegendItem key={item.label} {...item} />}
          />
        </div>
        <div
          className="hidden w-full flex-wrap items-center justify-start gap-x-4 gap-y-2 lg:flex"
          role="list"
          aria-label="Column colour legend"
        >
          {LEGEND_ITEMS.map((item) => (
            <LegendItem key={item.label} {...item} />
          ))}
        </div>

        {/* ── Spreadsheet ───────────────────────────────────────────── */}
        <div
          className="w-full overflow-hidden rounded-[10px] border border-[#d0d0d0]"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.10)' }}
          aria-label="GTH student upload template — preview"
        >
          {/* Title bar */}
          <div className="relative flex h-8 items-center bg-[#387440] px-3">
            <img src={excelIcon} alt="" aria-hidden="true" className="mr-2.5 size-[14px]" />
            <span className="min-w-0 truncate font-sans font-semibold text-[12px] text-white tracking-[0.1px] leading-none">
              GTH_Student_Upload_Template.xlsx — Excel
            </span>
            <div
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-4 font-sans text-[12px] select-none max-sm:hidden"
              style={{ color: 'rgba(255,255,255,0.8)' }}
              aria-hidden="true"
            >
              <span>─</span>
              <span>□</span>
              <span>✕</span>
            </div>
          </div>

          {/* Ribbon */}
          <div className="flex h-[34px] items-center bg-white border-b border-[#d0d0d0] px-3 gap-5">
            <span className="rounded-[3px] border border-[#d0d0d0] px-3 py-1 font-sans text-[12px] font-bold leading-none text-[#217346]">
              Home
            </span>
            {['Insert', 'Data', 'Review'].map((tab) => (
              <span
                key={tab}
                className="font-sans font-normal text-[12px] text-[#444] tracking-[0.2px]"
              >
                {tab}
              </span>
            ))}
          </div>

          {/* Formula bar */}
          <div className="flex h-[26px] items-center bg-white border-b border-[#d0d0d0]">
            <div className="flex h-full w-[72px] shrink-0 items-center border-r-2 border-[#d0d0d0] bg-[#f3f3f3] px-2">
              <span className="font-sans font-normal text-[11px] max-lg:text-[12px] text-[#222]">
                A1
              </span>
            </div>
            <div className="flex h-full w-[28px] shrink-0 items-center justify-center border-r border-[#d0d0d0]">
              <span className="font-sans italic text-[11px] max-lg:text-[12px] text-[#444]">
                fx
              </span>
            </div>
            <span className="ml-3 font-sans font-medium text-[12px] text-[#222] tracking-[0.2px]">
              First Name
            </span>
          </div>

          {/* Scrollable grid */}
          <div
            className="overflow-x-auto overscroll-x-contain bg-white"
            tabIndex={0}
            role="region"
            aria-label="Student data preview — scroll sideways to see every column"
          >
            <table
              className="border-collapse table-fixed"
              style={{ width: '100%', minWidth: TABLE_W }}
              aria-label="Student data preview table"
            >
              <colgroup>
                <col style={{ width: ROW_NUM_W, minWidth: ROW_NUM_W }} />
                {COLUMNS.map((col) => (
                  <col key={col.key} style={{ width: COL_W[col.key], minWidth: COL_W[col.key] }} />
                ))}
              </colgroup>

              <thead>
                <tr>
                  <th className="h-[38px] bg-[#d0d0d0] border border-[#aaa] p-0 font-normal" />
                  {COLUMNS.map((col) => (
                    <HeaderCell key={col.key} col={col} />
                  ))}
                </tr>
              </thead>

              <tbody>
                {INITIAL_ROWS.map((row, i) => {
                  log('render row', { rowNum: i + 2 });
                  return (
                    <tr key={i} className={i >= 5 ? 'max-md:hidden' : undefined}>
                      {/* Row number */}
                      <td className="h-[23px] border border-[#d0d0d0] bg-[#f3f3f3] p-0 text-center">
                        <span className="font-sans font-normal text-[11px] max-lg:text-[12px] text-[#666]">
                          {i + 2}
                        </span>
                      </td>
                      {/* Read-only data cells */}
                      {COLUMNS.map((col) => (
                        <ReadCell key={col.key} colType={col.type} value={row[col.key]} />
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Phones: the 12-column sheet scrolls inside its own frame — say so. */}
          <p className="border-t border-[#e0e0e0] bg-[#f9f9f9] px-3 py-1.5 text-center font-sans text-[12px] text-[#70706e] md:hidden">
            Swipe the sheet sideways to see all {COLUMNS.length} columns →
          </p>

          {/* Sheet tabs */}
          <div className="flex h-[31px] items-end bg-[#f3f3f3] border-t border-[#c0c0c0] px-2">
            <div className="flex h-[22px] items-center rounded-tl-[2px] rounded-tr-[2px] border-l border-r border-t border-[#c0c0c0] bg-white px-3 -mb-px">
              <span className="font-sans font-bold text-[11px] max-lg:text-[12px] text-[#217346]">
                Students▸
              </span>
            </div>
            {['Instructions', 'Valid Values'].map((tab) => (
              <div key={tab} className="flex h-[22px] items-center px-3 opacity-70">
                <span className="font-sans font-normal text-[11px] max-lg:text-[12px] text-[#444]">
                  {tab}
                </span>
              </div>
            ))}
          </div>

          {/* Tips row */}
          <div className="flex flex-wrap items-center justify-start gap-x-16 gap-y-1.5 border-t border-[#e0e0e0] bg-[#f9f9f9] px-4 py-2 max-md:flex-col max-md:items-start max-md:gap-y-1 max-md:px-3">
            {TIPS.map((tip) => (
              <span key={tip.label} className="inline-flex items-center gap-1.5">
                <img src={tipIcon} alt="" aria-hidden="true" className="size-[11px]" />
                <span
                  className="font-sans text-[12px] text-[#6b6b6b]"
                  style={{ letterSpacing: '0.1px' }}
                >
                  <span className="font-normal">{tip.label} </span>
                  <strong className="font-bold">{tip.value}</strong>
                  {tip.suffix ? ` ${tip.suffix}` : ''}
                </span>
              </span>
            ))}
          </div>
        </div>
        {/* ── end spreadsheet ─────────────────────────────────────────── */}

        {/* ── Download link (Figma: 3010:40860) ── */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            log('download link clicked');
            downloadTemplate();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-[8px] border-b border-[#387440] px-[34px] py-[10px] max-md:h-10 max-md:px-4 max-md:py-0 text-[#387440] transition-opacity duration-100 hover:opacity-80"
          style={{ boxShadow: '0px 2px 0px 0px rgba(17,17,17,0.2)' }}
          aria-label={`Download ${TEMPLATE_FILENAME}`}
          data-testid="download-template"
        >
          <DownloadIcon />
          <span className="font-sans font-semibold text-[12px] max-md:text-[13px] tracking-[0.1px] leading-[24px] max-md:min-w-0 max-md:text-center">
            <span className="max-md:hidden">Download {TEMPLATE_FILENAME}</span>
            <span className="md:hidden">Download template (.csv)</span>
          </span>
          <ArrowRightIcon />
        </a>

        {/* ── CTA (Figma: 3002:39051) ── */}
        <StickyActionBar bleed={16}>
          <Button
            type="button"
            variant="primary"
            size="lg"
            rightIcon={<ArrowRightIcon />}
            onClick={handleContinue}
            className="w-full md:mt-10"
          >
            I have my file ready
          </Button>
        </StickyActionBar>
      </div>
    </div>
  );
};

export default TemplateSection;
