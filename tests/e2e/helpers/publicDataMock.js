/**
 * Made-up open-data figures for the /data specs. mockPublicData() answers EVERY /api request from this file: nothing is
 * read from the backend behind the dev server. The numbers are deliberately unlike the Figma sample (219,428 talents), so a
 * test can tell the live figure from the drawn one.
 */
const REGIONS = [
  ['greater-accra', 'Greater Accra', 742],
  ['ashanti', 'Ashanti', 311],
  ['volta', 'Volta', 48],
];
const kpi = (count, sub) => ({ count, sub, subShort: sub });

export const OVERVIEW = {
  filters: {},
  activeFilters: [],
  state: 'ok',
  count: 1101,
  asOf: {
    label: 'Data as of 19 Dec 2026 · 21:17 GMT',
    short: 'data as of 19 Dec, 21:17',
    at: '2026-12-19T21:17:40.736Z',
    stale: false,
  },
  hero: {
    eyebrow: 'Total registered talents',
    count: 1101,
    label: 'Ghanaian talents, discovered.',
    change: { pct: 12, suffix: 'vs last quarter' },
    note: '+60 in the last 90 days',
    noteShort: '+60 in 90 days',
    series: [0, 100, 400, 1101],
  },
  kpis: {
    placements: kpi(73, 'Talents matched into jobs.'),
    scholarships: {
      value: 'GHS 9K',
      ghs: 9000,
      sub: 'Last 12 months.',
      subShort: 'Last 12 months',
    },
    partners: kpi(65, 'Active on GTH.'),
    today: { value: '+6', sub: 'New sign-ups today' },
  },
  regions: REGIONS.map(([id, name, count]) => ({
    id,
    name,
    count,
    trendPct: null,
    education: null,
    topInterests: [],
  })),
  interests: {
    aside: 'Top clusters · talents',
    rows: [
      { key: 'technology', label: 'Technology', count: 402 },
      { key: 'agriculture-agribusiness', label: 'Agriculture', count: 0, suppressed: true },
    ],
  },
  education: [
    { key: 'pre-tertiary', label: 'Pre-tertiary', count: 600 },
    { key: 'in-tertiary', label: 'In-tertiary', count: 501 },
  ],
  ages: [{ key: '18-24', label: '18–24', count: 900 }],
  medianAge: 20,
  capabilities: [{ key: 'technical', label: 'Technical', count: 400 }],
  gender: [{ key: 'female', label: 'Female', count: 560 }],
  breakdowns: {},
  today: [{ key: 'signups', value: 6, prefix: '+', label: 'New sign-ups', labelShort: 'Sign-ups' }],
};

/** Every /api call is answered here; `routes` adds or overrides { 'GET /path': body | { status } }. Returns the calls made. */
export const mockPublicData = async (page, routes = {}) => {
  const calls = [];
  const table = {
    'GET /public-data/overview': (url) =>
      url.searchParams.get('region') === 'volta'
        ? { ...OVERVIEW, count: 48, activeFilters: ['region'] }
        : OVERVIEW,
    ...routes,
  };
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      const url = new URL(route.request().url());
      const key = `${route.request().method()} ${url.pathname.replace(/^\/api/, '')}`;
      calls.push(`${key}${url.search}`);
      let answer = table[key];
      if (typeof answer === 'function') answer = answer(url);
      if (answer === undefined || answer?.status)
        return route.fulfill({ status: answer?.status ?? 404, json: { success: false } });
      return route.fulfill({ json: { success: true, data: answer } });
    }
  );
  // A real visitor: signed out, without the suites' sample-screens flag.
  await page.addInitScript(() => {
    window.localStorage.removeItem('gth:demo');
    window.__prints = 0;
    window.print = () => {
      window.__prints += 1;
    };
  });
  return calls;
};
