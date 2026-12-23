import { publicOutcomes, publicOverview } from '../../../../services/publicData.api.js';
import { formatCount } from '../publicDataFormat.js';
import { MAP_BINS, MAP_SUPPRESSED_BIN } from '../map/mapBins.js';
import { PRINT_OUTCOMES, PRINT_OVERVIEW } from './data/shareData.js';
import { filtersLabel } from './shareUrl.js';

/*
 * livePrintData — the figures of the A4 print layouts (8.2.1h / 8.5.1e) for a real visitor, in the shape PrintOverview / PrintOutcomes
 * draw: the same GET /public-data/overview and /public-data/outcomes answers as the pages. The Figma sample figures (shareData.js) are
 * printed only when showSample() allows it.
 */

const EDUCATION_COLOURS = [
  { bg: '#224626', fg: '#ffffff' },
  { bg: '#6ca271', fg: '#1c2a21' },
  { bg: '#c1d4c4', fg: '#1c2a21' },
];
const EDUCATION_WIDTH = 710;
const INTEREST_TRACK = 156;
const TYPES_TRACK = 436;

const countOf = (row) => (row?.suppressed ? 1 : (row?.count ?? null));

/** 19 Dec 2026, 21:17 GMT */
export const stampOf = (at) => {
  const date = at ? new Date(at) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const day = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${day}, ${date.toISOString().slice(11, 16)} GMT`;
};

const footerOf = (at) =>
  `Live data as of ${stampOf(at)} · Figures under 5 shown as “<5” · How we count: ${window.location.host}/data/methodology`;

const bars = (rows, track) => {
  const max = Math.max(1, ...rows.map((r) => (r.suppressed ? 0 : (r.count ?? 0))));
  return rows.map((r) => ({
    label: r.label,
    value: countOf(r),
    bar: r.suppressed ? 4 : Math.max(4, Math.round(((r.count ?? 0) / max) * track)),
  }));
};

export const overviewPrintData = (overview, filters = {}) => {
  const shown = (overview.education ?? []).filter((e) => !e.suppressed && e.count > 0);
  const total = shown.reduce((sum, e) => sum + e.count, 0);
  const label = filtersLabel(filters);
  return {
    ...PRINT_OVERVIEW,
    title: label ? `National snapshot · ${label}` : 'National snapshot',
    pageLabel: 'Page 1 of 1',
    browserLine: null,
    kpis: [
      { label: 'Talents', value: overview.count, tone: 'green' },
      { label: 'Placements', value: countOf(overview.kpis.placements) },
      { label: 'Scholarships', text: overview.kpis.scholarships.value || '–' },
      { label: 'Active partners', value: countOf(overview.kpis.partners) },
    ],
    regions: overview.regions,
    legend: [...MAP_BINS, MAP_SUPPRESSED_BIN].map((bin) => ({
      swatch: bin.fill,
      label: bin.label,
      muted: bin === MAP_SUPPRESSED_BIN,
    })),
    interestsTitle: 'Career interests',
    interests: bars((overview.interests?.rows ?? []).slice(0, 10), INTEREST_TRACK),
    education: shown.map((e, i) => ({
      label: e.label,
      pct: Math.round((e.count / total) * 100),
      width: Math.round((e.count / total) * EDUCATION_WIDTH),
      ...EDUCATION_COLOURS[i % EDUCATION_COLOURS.length],
    })),
    footnote: footerOf(overview.asOf?.at),
  };
};

/** Axis ticks for a column chart: 0 and four or five round steps above the biggest value. */
const axisFor = (max) => {
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find(
    (s) => s * 5 >= max
  );
  return [0, 1, 2, 3, 4, 5].map((n) => n * (step ?? Math.ceil(max / 5)));
};

export const outcomesPrintData = (outcomes) => {
  const { kpis } = outcomes;
  const months = (outcomes.placementsOverTime ?? []).slice(-12);
  const types = outcomes.placementsByType ?? [];
  return {
    ...PRINT_OUTCOMES,
    pageLabel: 'Page 1 of 1',
    kpis: [
      { label: 'Placements', value: countOf(kpis.placements) },
      {
        label: 'Scholarships',
        text: `GHS ${String(kpis.scholarships.valueText ?? '0').replace(/^GHS\s*/, '')}`,
      },
      { label: 'Skills evidenced', text: kpis.skills.shareText ?? '–' },
      { label: 'Organisations', value: countOf(kpis.organisations) },
    ],
    months: months.map((m, i) => ({
      id: m.label.slice(0, 1),
      name: m.label,
      value: m.value,
      suppressed: Boolean(m.suppressed),
      current: i === months.length - 1,
    })),
    monthsAxis: axisFor(Math.max(5, ...months.map((m) => m.value))),
    types: bars(types, TYPES_TRACK),
    storiesTitle: null,
    stories: null,
    footer: footerOf(outcomes.asOf),
  };
};

/** Fetches what the A4 layout of `kind` prints. Rejects when the figures cannot be loaded. */
export const loadPrintData = (kind, filters) =>
  kind === 'outcomes'
    ? publicOutcomes('1y').then(outcomesPrintData)
    : publicOverview(filters).then((overview) => overviewPrintData(overview, filters));

/** The share card of the current view: "186 talents" and when the figures were updated. */
export const shareCardFor = (overview, { label } = {}) => ({
  title: label || 'National talent snapshot',
  headline: `${overview.state === 'zero' ? 0 : formatCount(overview.state === 'suppressed' ? 1 : overview.count)} talents`,
  sub: [
    label ? 'Filtered view · Ghana Talent Hub' : 'Live, anonymised data · 16 regions',
    `updated ${stampOf(overview.asOf?.at).split(',')[0]}`,
  ].join(' · '),
});
