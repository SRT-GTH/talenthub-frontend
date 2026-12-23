/**
 * Made-up institution data for the institution specs. mockInstitution() answers EVERY /api request from this file:
 * nothing is read from or written to the staging backend behind the dev server. A path with no answer gets a 404,
 * so a page can never fall through to the network.
 */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
export const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 'i1', entityType: 'staff', exp: 4102444800 })}.x`;

const ORG = { id: 'org-test', name: 'Sample Test College', slug: 'sample-test-college' };

export const meFor = (status = 'approved', over = {}) => ({
  institution: {
    id: ORG.id,
    name: ORG.name,
    short: 'STC',
    type: 'Senior High School (SHS)',
    region: 'Ashanti',
    town: 'Sampletown',
    accreditationNumber: '',
    crestUrl: '',
    slug: ORG.slug,
    publicUrl: '',
    publicPath: `/institutions/${ORG.slug}`,
  },
  admin: {
    id: 'staff-1',
    name: 'Test Registrar',
    firstName: 'Test',
    shortName: 'Test R.',
    monogram: 'TR',
    role: 'Admin',
    roleKey: 'admin',
    title: 'Registrar',
    email: 'registrar@example.com',
    welcomeSeen: true,
  },
  head: null,
  verify: {
    status,
    reference: status === 'none' ? null : 'GTH-VER-TEST-1',
    submittedAt: status === 'none' ? null : '2026-12-01T09:00:00.000Z',
    reviewStartedAt: null,
    decidedAt: null,
    renewalDue: null,
    note: '',
    required: true,
    portalOpen: status === 'approved',
    ...over,
  },
  readiness: { pct: 11 },
  stats: { students: 3, pending: 0, credentials: 1 },
  roster: { total: 3, linked: 1, notLinked: 2, consentNeeded: 1 },
  counts: { scholarshipsLive: 0 },
  badges: { notifications: 0, messages: 0 },
  studentData: { mode: 'identifiable', source: 'institution', minGroup: 5 },
});

const student = (id, name, over = {}) => ({
  id,
  name,
  initials: name
    .split(' ')
    .map((w) => w[0])
    .join(''),
  form: '3',
  programme: 'General Science',
  profile: 0,
  last: '',
  linked: false,
  status: 'invited',
  cardOnFile: false,
  cardVerified: false,
  note: 'invite sent 1 Dec',
  pill: null,
  chips: ['SHS 3', 'General Science'],
  more: 0,
  under18: false,
  consent: { status: 'not-needed', date: '', basis: null },
  yearGroup: 'SHS 3',
  level: 'shs',
  guardianLine: '',
  guardianContact: false,
  age: 19,
  ...over,
});
export const STUDENTS = [
  student('st-1', 'Ama Sample', { linked: true, status: 'linked', profile: 40, note: '' }),
  student('st-2', 'Kofi Sample'),
  student('st-3', 'Esi Sample', {
    under18: true,
    age: 16,
    guardianLine: 'guardian@example.com',
    guardianContact: true,
    consent: { status: 'none', date: '', basis: 'opt-out' },
  }),
];

const column = (key, header) => ({ key, header, label: header, example: '' });
export const UPLOAD_RULES = {
  maxRows: 10000,
  identity: { ghanaCard: 'optional', studentIdAlternative: true },
  contactRule: 'email_or_phone',
  optOutWindowDays: 14,
  suggestedLevel: 'shs',
  levels: [
    {
      key: 'shs',
      label: 'SHS',
      parentContact: 'recommended',
      grades: [
        { key: 'shs-1', label: 'SHS 1' },
        { key: 'shs-2', label: 'SHS 2' },
        { key: 'shs-3', label: 'SHS 3' },
      ],
    },
  ],
  templates: {
    default: {
      fileName: 'GTH_Student_Upload_Template.csv',
      instructions: '',
      columns: [
        column('firstName', 'First Name'),
        column('lastName', 'Last Name'),
        column('dob', 'Date of Birth'),
        column('email', 'Email'),
        column('phone', 'Phone'),
        column('level', 'Level'),
        column('grade', 'Grade'),
      ],
    },
  },
  smsAvailable: true,
};

export const CREDENTIAL = {
  id: 'cred-1',
  number: 'GTH-TEST-0001',
  version: 1,
  status: 'valid',
  student: 'Ama Sample',
  initials: 'AS',
  title: 'Sample completion certificate',
  type: 'completion',
  kind: 'completion',
  kindLabel: 'Certificate',
  sub: 'Sample completion certificate',
  issuedOn: '2026-07-10T00:00:00.000Z',
  issuedLabel: '10 Jul',
  issuedLong: '10 July 2026',
  linked: true,
  corrected: false,
  signedBy: 'Test Registrar, Admin',
  second: '',
  issuer: { name: ORG.name, short: 'STC', town: 'Sampletown', region: 'Ashanti' },
};

const ACCREDITATION = {
  status: 'none',
  required: [],
  docs: [],
  missing: ['Operating licence'],
  canSubmit: false,
  inReview: false,
  accreditationRequired: true,
  portalOpen: false,
};

const OUTCOMES = {
  period: 'year',
  periodLabel: 'Last 12 months',
  kpis: {
    students: 40,
    applications: 12,
    applicants: 9,
    placements: 6,
    withSkills: 10,
    skillsShare: 25,
    games: 8,
    gamePlayers: 7,
    organisations: 5,
  },
  perMonth: [{ key: '2026-11', label: 'Dec', value: 12 }],
  byType: [{ key: 'jobs', label: 'Jobs', count: 12, ratio: 1 }],
  skills: { count: 10, students: 40, sources: [] },
  organisations: [],
  readiness: [],
};

export const DEFAULTS = {
  'GET /institution/me': meFor('approved'),
  'GET /institution/students': {
    items: STUDENTS,
    counts: {
      total: 3,
      linked: 1,
      notLinked: 2,
      consentNeeded: 1,
      tabs: { 1: 0, 2: 0, 3: 3, graduates: 0 },
    },
    programmes: ['General Science'],
  },
  'GET /institution/roster/upload-rules': UPLOAD_RULES,
  'GET /institution/credentials': {
    counts: { valid: 1, revoked: 0, all: 1, drafts: 0, completion: 1, awards: 0 },
    items: [CREDENTIAL],
    waiting: { revocations: [], batches: [] },
  },
  'GET /institution/credentials/options': {
    issuer: CREDENTIAL.issuer,
    students: STUDENTS.map((s) => ({ id: s.id, name: s.name, label: s.name, linked: s.linked })),
    forms: [{ id: '3', label: 'Form 3', students: 3, linked: 1 }],
    signedBy: 'Test Registrar, Admin',
    templates: ['STC · green seal'],
    secondApproverOver: 50,
  },
  'GET /institution/credentials/cred-1': CREDENTIAL,
  'GET /institution/accreditation': ACCREDITATION,
  'GET /institution/progress/outcomes': OUTCOMES,
};

/** A failed answer in the backend's shape: `fail(422, 'BAD_ROW', 'Say why')`. */
export const fail = (status, type, message) => ({
  __fail: { status, json: { code: status, type, message, name: 'MoleculerClientError' } },
});

/**
 * Answers /api from DEFAULTS + `answers` ({ 'GET /path': value | (body, url) => value }).
 * Returns { calls }: every write the page asked for, as { key, body }. Signed in unless `signedIn: false`.
 */
export const mockInstitution = async (page, answers = {}, { signedIn = true } = {}) => {
  const table = { ...DEFAULTS, ...answers };
  const calls = [];
  await page.addInitScript(
    ([token, on]) => {
      localStorage.setItem('gth:hide-demo', '1');
      if (on && !sessionStorage.getItem('test:signed-in')) {
        sessionStorage.setItem('test:signed-in', '1');
        localStorage.setItem('th:auth-token', token);
        localStorage.setItem(
          'th:user-profile',
          JSON.stringify({ id: 'i1', firstName: 'Test', lastName: 'Registrar' })
        );
      }
    },
    [TOKEN, signedIn]
  );
  // nothing may be sent to another host either (analytics, the chat agent, uploads)
  await page.route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) => (route.request().method() === 'GET' ? route.continue() : route.abort())
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const key = `${req.method()} ${url.pathname.replace(/^\/api/, '')}`;
      let sent = null;
      try {
        sent = req.postDataJSON();
      } catch {
        /* not JSON */
      }
      if (req.method() !== 'GET') calls.push({ key, body: sent });
      let out = table[key];
      if (typeof out === 'function') out = await out(sent, url);
      if (out === undefined)
        return route.fulfill({
          status: 404,
          json: { code: 404, type: 'NOT_MOCKED', message: 'Not mocked' },
        });
      if (out.__fail) return route.fulfill(out.__fail);
      return route.fulfill({ json: out });
    }
  );
  return { calls, sent: (key) => calls.filter((c) => c.key === key).map((c) => c.body) };
};

/* ---- The bulk sign-up flow (/onboarding/institution/*) ---- */

export const DRAFT = {
  institution: {
    legalName: 'Sample Test College',
    tradingName: 'STC',
    institutionType: 'Senior High School (SHS)',
    region: 'Ashanti',
    district: 'Kumasi Metropolitan',
  },
  contact: {
    fullName: 'Test Registrar',
    roleTitle: 'Registrar',
    phoneNumber: '240000000',
    email: 'registrar@example.com',
  },
};

/** Puts values in this tab's sessionStorage before the page loads (once: a reload keeps what the page changed). */
export const seedSession = (page, entries) =>
  page.addInitScript((e) => {
    for (const [k, v] of Object.entries(e)) {
      if (sessionStorage.getItem(k) === null) sessionStorage.setItem(k, JSON.stringify(v));
    }
  }, entries);
