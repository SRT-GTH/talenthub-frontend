/*
 * SAMPLE DATA for the Talent map (page P-07). No personal data: town or region level counts only.
 * Numbers and wording come from the P-07 v2 design frames; the 7 / 30 day ranges, the month / year rankings and most city
 * cards are not drawn and come from the designer's resources repo. Swap this module for an API client when a live feed exists;
 * these rules must then be enforced server side: town or region level only, 15 minute delay, groups under 5 hidden,
 * under-18s in counts only.
 */
export const EVENT_COLORS = {
  verify: '#a8e063',
  assess: '#7cc6ff',
  match: '#ffd86b',
  hire: '#ff8a65',
};

export const EVENT_TYPES = [
  { id: 'verify', label: 'Skills verified' },
  { id: 'assess', label: 'Assessments' },
  { id: 'match', label: 'Matches' },
  { id: 'hire', label: 'First jobs' },
];

export const VIEWS = [
  { id: 'beams', label: 'Live beams' },
  { id: 'demand', label: 'Job demand' },
  { id: 'flows', label: 'Talent flows' },
  { id: 'hotspots', label: 'Skill hotspots' },
];

/* [longitude, latitude] */
export const CITIES = {
  Accra: [-0.19, 5.6],
  Kumasi: [-1.62, 6.69],
  Tamale: [-0.84, 9.4],
  Takoradi: [-1.76, 4.9],
  Ho: [0.47, 6.6],
  'Cape Coast': [-1.25, 5.1],
  Sunyani: [-2.33, 7.34],
  Bolgatanga: [-0.85, 10.79],
  Wa: [-2.5, 10.06],
  Koforidua: [-0.26, 6.09],
  Techiman: [-1.94, 7.59],
  Lagos: [3.38, 6.52],
  Abuja: [7.4, 9.06],
  Abidjan: [-4.01, 5.35],
  Lomé: [1.22, 6.13],
  Dakar: [-17.45, 14.69],
  Nairobi: [36.82, -1.29],
  Kigali: [30.06, -1.95],
  Kampala: [32.58, 0.35],
  'Addis Ababa': [38.74, 9.03],
  Johannesburg: [28.05, -26.2],
  'Cape Town': [18.42, -33.92],
  Cairo: [31.24, 30.04],
  Casablanca: [-7.59, 33.57],
  Kinshasa: [15.27, -4.44],
  Luanda: [13.23, -8.84],
  Lusaka: [28.32, -15.39],
  'Dar es Salaam': [39.28, -6.79],
  Douala: [9.7, 4.05],
  Freetown: [-13.23, 8.48],
  Tunis: [10.18, 36.8],
  London: [-0.13, 51.5],
  Amsterdam: [4.9, 52.37],
  Berlin: [13.4, 52.52],
  Lisbon: [-9.14, 38.72],
  Paris: [2.35, 48.85],
  Dubai: [55.27, 25.2],
  Doha: [51.53, 25.29],
  Riyadh: [46.72, 24.71],
  Toronto: [-79.38, 43.65],
  'New York': [-74, 40.7],
  'São Paulo': [-46.63, -23.55],
  Mumbai: [72.88, 19.08],
  Singapore: [103.82, 1.35],
};

export const GHANA_CITIES = [
  'Accra',
  'Kumasi',
  'Tamale',
  'Takoradi',
  'Ho',
  'Cape Coast',
  'Sunyani',
  'Bolgatanga',
  'Wa',
  'Koforidua',
  'Techiman',
];

const CITY_REGION = {
  Accra: 'Greater Accra',
  Kumasi: 'Ashanti',
  Tamale: 'Northern',
  Takoradi: 'Western',
  'Cape Coast': 'Central',
  Ho: 'Volta',
  Koforidua: 'Eastern',
  Sunyani: 'Bono',
  Techiman: 'Bono East',
  Bolgatanga: 'Upper East',
  Wa: 'Upper West',
};

export const regionOf = (city) => CITY_REGION[city] || 'Greater Accra';

/* [skills verified, assessments, matches, first jobs] for the live range. Greater Accra and Ashanti are drawn; the rest are sample. */
const REGION_LIVE = {
  'Greater Accra': [2410, 1630, 912, 168],
  Ashanti: [1720, 1240, 760, 150],
  Northern: [900, 610, 340, 63],
  Western: [770, 520, 292, 54],
  Central: [569, 385, 215, 40],
  Volta: [465, 315, 176, 32],
  Eastern: [443, 300, 168, 31],
  Bono: [287, 194, 109, 20],
  'Bono East': [241, 163, 91, 17],
  'Upper East': [227, 153, 86, 16],
  'Upper West': [183, 124, 69, 13],
};

export const REGION_RANKS = Object.keys(REGION_LIVE);

export const RANGES = {
  live: {
    label: 'Live',
    short: 'This week',
    since: 'since 00:00 GMT',
    factor: 1,
    totals: { verify: 1284, assess: 642, match: 312, hire: 41 },
  },
  7: {
    label: '7 days',
    short: '7 days',
    since: 'in the last 7 days',
    factor: 6.7,
    totals: { verify: 8941, assess: 4120, match: 2104, hire: 288 },
  },
  30: {
    label: '30 days',
    short: '30 days',
    since: 'in the last 30 days',
    factor: 27,
    totals: { verify: 35210, assess: 16900, match: 8377, hire: 1146 },
  },
};

export const regionValues = (region, range) =>
  (REGION_LIVE[region] || REGION_LIVE['Greater Accra']).map((v) =>
    Math.round(v * RANGES[range].factor)
  );

/* City card: [detail, tag]. Kumasi and Nairobi are drawn. */
export const CITY_INFO = {
  Accra: ['412 open roles · 1,120 moments this week', 'Strongest in software and finance'],
  Kumasi: ['268 open roles · 412 moments this week', 'Strongest in trades and retail'],
  Tamale: ['131 open roles', 'Strongest in agribusiness'],
  Takoradi: ['154 open roles', 'Oil, gas and logistics'],
  Lagos: ['52 matches this month', 'Fintech and sales'],
  Nairobi: ['38 Ghanaian talents matched here this month', 'Mostly remote tech roles'],
  Johannesburg: ['19 first jobs started this month', 'Engineering and mining'],
  Cairo: ['9 matches this month', 'Customer support'],
  London: ['24 nurses and carers matched this month', 'Health and care'],
  Berlin: ['9 matches this month', 'Remote engineering'],
  Dubai: ['11 matches this month', 'Hospitality and logistics'],
  Doha: ['8 matches this month', 'Electricians and technicians'],
  Riyadh: ['7 first jobs this month', 'Nursing and facilities'],
  'New York': ['6 matches this month', 'Remote design and data'],
  Toronto: ['5 matches this month', 'Remote support roles'],
};

const COUNTRY = {
  Lagos: 'Nigeria',
  Nairobi: 'Kenya',
  Johannesburg: 'South Africa',
  Cairo: 'Egypt',
  London: 'UK',
  Berlin: 'Germany',
  Dubai: 'UAE',
  Doha: 'Qatar',
  Riyadh: 'Saudi Arabia',
  'New York': 'USA',
  Toronto: 'Canada',
};

export const cityTitle = (city) => (COUNTRY[city] ? `${city}, ${COUNTRY[city]}` : city);

/* [from, to, event type] */
export const BEAMS = [
  ['Accra', 'Lagos', 'match'],
  ['Accra', 'Nairobi', 'match'],
  ['Kumasi', 'Johannesburg', 'hire'],
  ['Accra', 'Kigali', 'match'],
  ['Takoradi', 'Abidjan', 'hire'],
  ['Accra', 'Cairo', 'match'],
  ['Tamale', 'Abuja', 'match'],
  ['Accra', 'Casablanca', 'hire'],
  ['Kumasi', 'Kinshasa', 'match'],
  ['Accra', 'Dakar', 'match'],
  ['Ho', 'Lomé', 'hire'],
  ['Accra', 'Addis Ababa', 'match'],
  ['Cape Coast', 'Cape Town', 'match'],
  ['Accra', 'London', 'match'],
  ['Kumasi', 'Amsterdam', 'match'],
  ['Accra', 'Berlin', 'hire'],
  ['Accra', 'Dubai', 'match'],
  ['Kumasi', 'Lisbon', 'match'],
  ['Accra', 'Paris', 'match'],
  ['Tamale', 'Kampala', 'match'],
  ['Accra', 'Lusaka', 'hire'],
  ['Kumasi', 'Dar es Salaam', 'match'],
  ['Accra', 'Luanda', 'match'],
  ['Takoradi', 'Douala', 'hire'],
  ['Accra', 'Freetown', 'match'],
  ['Wa', 'Tunis', 'match'],
  ['Accra', 'New York', 'match'],
  ['Kumasi', 'Toronto', 'hire'],
  ['Kumasi', 'Doha', 'match'],
  ['Accra', 'Riyadh', 'hire'],
  ['Accra', 'São Paulo', 'match'],
  ['Accra', 'Mumbai', 'match'],
  ['Kumasi', 'Singapore', 'match'],
];

/* Arcs drawn inside Ghana once the map is focused on it. */
export const GHANA_BEAMS = [
  ['Tamale', 'Accra', 'match'],
  ['Bolgatanga', 'Tamale', 'match'],
  ['Wa', 'Kumasi', 'match'],
  ['Techiman', 'Accra', 'match'],
  ['Sunyani', 'Kumasi', 'match'],
  ['Kumasi', 'Accra', 'hire'],
  ['Takoradi', 'Kumasi', 'match'],
  ['Kumasi', 'Abidjan', 'match'],
  ['Accra', 'Lomé', 'hire'],
];

export const PULSE_CITIES = ['Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Ho', 'Wa'];

/* City dot colour inside Ghana. */
export const GHANA_DOT = {
  Tamale: 'assess',
  Wa: 'assess',
  Bolgatanga: 'assess',
  'Cape Coast': 'assess',
};

/* Open roles by city */
export const DEMAND = {
  Accra: 412,
  Kumasi: 268,
  Lagos: 180,
  London: 120,
  Nairobi: 96,
  Johannesburg: 74,
  Abidjan: 70,
  Dubai: 60,
  Cairo: 44,
  Riyadh: 42,
  Berlin: 40,
  Kigali: 38,
  Doha: 36,
  'New York': 34,
  Casablanca: 30,
  Dakar: 26,
  Kinshasa: 22,
  Toronto: 20,
  Tamale: 131,
  Takoradi: 154,
};

/* Talents matched from Ghana to [city, count] this month */
export const FLOWS = [
  ['Lagos', 52],
  ['London', 38],
  ['Nairobi', 38],
  ['Abidjan', 31],
  ['Johannesburg', 19],
  ['Dubai', 11],
  ['Berlin', 9],
  ['Kigali', 8],
  ['Doha', 8],
  ['New York', 6],
];

/* Verified skills per Ghanaian city */
export const HEAT = {
  Accra: 150,
  Kumasi: 120,
  Tamale: 80,
  Takoradi: 60,
  Ho: 44,
  'Cape Coast': 50,
  Sunyani: 46,
  Bolgatanga: 36,
  Wa: 32,
  Techiman: 34,
  Koforidua: 40,
};

/* Totals shown around the globe at the smallest zoom */
export const WORLD_MOVES = [
  { id: 'africa', label: 'Africa', value: '1,906 moves', at: [483, 383] },
  { id: 'europe', label: 'Europe', value: '612 moves', at: [1163, 333] },
  { id: 'middle-east', label: 'Middle East', value: '288 moves', at: [1213, 693] },
  { id: 'americas', label: 'Americas', value: '241 moves', at: [433, 723] },
];

export const TOP_JOBS = [
  ['Software developer', 412, '+18%'],
  ['Registered nurse', 356, '+6%'],
  ['Electrician', 301, '+22%'],
  ['Customer support', 288, '+9%'],
  ['Solar technician', 241, '+41%'],
];

export const TICKER = [
  ['verify', 'A talent in Tamale verified Data analysis', '2 min'],
  ['match', 'Junior data analyst · Kumasi → Lagos', '4 min'],
  ['hire', 'A talent from Ho started as an electrician in Accra', '6 min'],
  ['assess', 'A talent in Wa finished MyAssessment', '9 min'],
  ['match', 'Customer support agent · Accra → Nairobi', '11 min'],
  ['match', 'Nurse · Cape Coast → London', '12 min'],
  ['verify', 'A talent in Kumasi verified Solar PV installation', '14 min'],
];

export const TOUR_STEP_MS = 6000;

export const TOUR = [
  {
    view: 'beams',
    center: [16, 14],
    zoom: 1,
    tag: 'Live across Africa',
    color: EVENT_COLORS.match,
    title: ['Accra to Lagos is the', 'busiest talent corridor.'],
    sub: '412 matches this week, mostly software and nursing roles.',
    stats: [
      ['1,284', 'Skills verified', EVENT_COLORS.verify],
      ['412', 'Accra → Lagos matches', EVENT_COLORS.match],
      ['41', 'First jobs today', EVENT_COLORS.hire],
    ],
  },
  {
    view: 'beams',
    center: [34, 18],
    zoom: 1,
    tag: 'Beyond the continent',
    color: EVENT_COLORS.assess,
    title: ['The Gulf is hiring', 'Ghanaian technicians.'],
    sub: 'Dubai, Doha and Riyadh lead demand for electricians and nurses.',
    stats: [
      ['288', 'Gulf matches', EVENT_COLORS.match],
      ['+23%', 'Electrician demand', EVENT_COLORS.verify],
      ['9', 'Countries hiring', EVENT_COLORS.assess],
    ],
  },
  {
    view: 'beams',
    ghana: true,
    city: 'Kumasi',
    tag: 'Inside Ghana',
    color: EVENT_COLORS.verify,
    title: ['Kumasi leads in', 'skilled trades.'],
    sub: 'Ashanti region verified 640 skills this week. Tamale is rising fast.',
    stats: [
      ['640', 'Ashanti skills verified', EVENT_COLORS.verify],
      ['16', 'Regions active', EVENT_COLORS.assess],
      ['+41%', 'Tamale growth', EVENT_COLORS.match],
    ],
  },
];

export const LAYERS = [
  {
    id: 'beams',
    group: 'Activity',
    label: 'Talent beams',
    sub: 'Every match, hire or verified skill',
    color: EVENT_COLORS.verify,
    on: true,
  },
  {
    id: 'rings',
    group: 'Activity',
    label: 'Arrival rings',
    sub: 'Pulse where a beam lands',
    color: EVENT_COLORS.assess,
    on: true,
  },
  {
    id: 'pulses',
    group: 'Activity',
    label: 'Ghana pulses',
    sub: 'Live activity inside Ghana',
    color: EVENT_COLORS.match,
    on: true,
  },
  {
    id: 'bubbles',
    group: 'Activity',
    label: 'Demand bubbles',
    sub: 'Open roles by city',
    color: EVENT_COLORS.hire,
    on: false,
  },
  {
    id: 'labels',
    group: 'Map',
    label: 'City labels',
    sub: 'Names for active cities',
    color: '#ffffff',
    on: true,
  },
  {
    id: 'borders',
    group: 'Map',
    label: 'Country borders',
    sub: 'Outlines for every country',
    color: '#ffffff',
    on: false,
  },
  {
    id: 'graticule',
    group: 'Map',
    label: 'Graticule',
    sub: 'Latitude and longitude grid',
    color: '#ffffff',
    on: true,
  },
  {
    id: 'night',
    group: 'Map',
    label: 'Day and night',
    sub: 'Shade the side of Earth in night',
    color: '#ffffff',
    on: true,
  },
];

export const defaultLayers = () => Object.fromEntries(LAYERS.map((l) => [l.id, l.on]));

/* ── Rankings ─────────────────────────────────────────────────────────── */
const JOBS = [
  ['Software developer', 412, 18],
  ['Registered nurse', 356, 6],
  ['Electrician', 301, 22],
  ['Customer support agent', 288, 9],
  ['Solar technician', 241, 41],
  ['Accounts assistant', 198, 4],
  ['Data analyst', 176, 33],
  ['Sales representative', 164, 7],
  ['Graphic designer', 121, 11],
  ['Teaching assistant', 109, 3],
];
const SKILLS = [
  ['Solar PV installation', 41],
  ['Data analysis', 33],
  ['Digital marketing', 24],
  ['Python', 22],
  ['Electrical wiring', 19],
  ['Customer care', 12],
  ['Graphic design', 9],
  ['Bookkeeping', 8],
  ['Welding', 6],
  ['Public speaking', 5],
];
const REGIONS = [
  ['Greater Accra', 5120],
  ['Ashanti', 3870],
  ['Northern', 1910],
  ['Western', 1640],
  ['Central', 1210],
  ['Volta', 990],
  ['Eastern', 940],
  ['Bono', 610],
  ['Upper East', 480],
  ['Upper West', 390],
];

const spark = (growth, seed) =>
  Array.from({ length: 8 }, (_, i) => 40 + i * growth * 0.5 + 6 * Math.sin(i * 1.7 + seed));

const period = (mult, growth) => ({
  jobs: JOBS.map(([name, open, change]) => ({
    name,
    value: Math.round(open * mult),
    change: `+${Math.max(1, Math.round(change * growth))}%`,
  })),
  skills: SKILLS.map(([name, change], i) => ({
    name,
    change: `+${Math.max(1, Math.round(change * growth))}%`,
    spark: spark(change * growth, i),
  })),
  regions: REGIONS.map(([name, value]) => ({ name, value: Math.round(value * mult) })),
});

export const RANKINGS = {
  week: { label: 'This week', words: 'this week', previous: 'week', ...period(1, 1) },
  month: { label: 'This month', words: 'this month', previous: 'month', ...period(4.2, 1.6) },
  year: { label: 'This year', words: 'this year', previous: 'year', ...period(49, 3.1) },
};

export const formatNumber = (n) => n.toLocaleString('en-GB');
