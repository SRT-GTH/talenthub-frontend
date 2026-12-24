import { test, expect as baseExpect } from '@playwright/test';

/*
 * Messages, Clubs, My crew and Settings for a signed-in talent. The frame suites draw the demo persona; here GET answers
 * are mocked in the backend's shapes, every write is blocked, and each screen must show the talent's own data.
 */
const expect = baseExpect.configure({ timeout: 30_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 't1', entityType: 'talent', entityId: 'te1', exp: 4102444800 })}.x`;
const USER = {
  id: 't1',
  firstName: 'Esi',
  lastName: 'Owusu',
  entityType: 'talent',
  entities: [{ entityType: 'talent', entityId: 'te1' }],
  roles: ['talent'],
};
const CLUB = {
  id: 'c1',
  slug: 'mock-solar-club',
  name: 'Mock Solar Club',
  memberCount: 31,
  description: 'People who build with solar power.',
  categories: ['software-engineering'],
  topics: ['Solar'],
  isMember: true,
  visibility: 'public',
  membersPreview: [],
  moderators: [],
  rules: [],
};
const PERSON = {
  id: 'p2',
  name: 'Yaa Mock',
  firstName: 'Yaa',
  headline: 'Electrician',
  town: 'Tema',
  mutual: 0,
  shares: [],
};
const ROW = {
  id: 'conv1',
  name: 'Ato Recruiter',
  role: 'HR Lead · Mock Works',
  lastMessageAt: '2026-03-01T09:00:00Z',
  preview: 'Are you free on Friday?',
  unread: 0,
  request: false,
  verified: true,
};
const DATA = {
  // The top bar reads the streak on every signed-in screen (shape of the backend's streaks overview).
  '/streak': {
    success: true,
    today: '2026-12-23',
    status: 'active',
    summary: {
      current: 4,
      longest: 9,
      totalDays: 21,
      freezes: 1,
      points: 210,
      heroSticker: '3 days to Week strong',
      navStreak: '4',
      headerSticker: '4 days',
    },
    header: { week: '+40 XP this week', weekXp: 40, weekDays: 2 },
  },
  '/talent-messages/conversations': { conversations: [ROW], counts: { all: 1 } },
  '/talent-messages/conversations/conv1': {
    conversation: ROW,
    messages: [{ id: 'm1', from: 'them', text: 'Are you free on Friday?', at: ROW.lastMessageAt }],
    job: null,
  },
  '/community': { communities: [CLUB], total: 1, mine: [CLUB], basedOn: [] },
  '/community/mock-solar-club': { community: CLUB },
  '/community/mock-solar-club/posts': { posts: [], total: 0 },
  '/community/mock-solar-club/members': { members: [], total: 0 },
  '/community/proposals/mine': { proposals: [], clubCreation: { canStart: true } },
  '/circle/discover': {
    audience: 'adult',
    empty: false,
    suggestions: { title: 'People to link up with', items: [PERSON] },
  },
  '/circle/summary': { inCircle: 0, pendingInvitations: 0, sentPending: 0 },
  '/circle/invitations': { received: [], sent: [] },
  '/circle/connections': { total: 0, items: [] },
  '/settings/overview': {
    account: { firstName: 'Esi', lastName: 'Owusu', email: 'esi@example.test' },
    // As the backend normalises it: `see` is always filled.
    privacy: {
      see: { employer: true, salary: false, city: true, message: true },
      employerCompanies: [],
      blocked: [],
    },
    paused: false,
    preferences: {},
    passwordChangedAt: null,
    sessions: [{ id: 's1', kind: 'laptop', device: 'Chrome on Windows', thisDevice: true }],
    guardian: null,
  },
  // The backend always sends every talent row: [In GTH, Email, SMS, WhatsApp].
  '/settings/notifications': {
    notifications: {
      rows: {
        matches: [true, true, false, true],
        recruiter: [true, true, true, true],
        applications: [true, true, true, true],
        streak: [true, false, false, false],
        skills: [true, true, false, false],
        community: [true, false, false, false],
        news: [false, true, false, false],
      },
      quiet: { on: true, from: '10:00 pm', to: '6:00 am' },
      weekly: true,
      pausedUntil: null,
    },
  },
  '/security/mfa': {
    available: false,
    enabled: false,
    required: false,
    methods: [],
    backupCodesLeft: 0,
  },
};

const open = async (page, path) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([token, user]) => {
      localStorage.setItem('th:auth-token', token);
      localStorage.setItem('th:user-profile', JSON.stringify(user));
    },
    [TOKEN, USER]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      if (route.request().method() !== 'GET') return route.abort();
      const p = new URL(route.request().url()).pathname.replace(/^\/api/, '');
      return route.fulfill({ json: { success: true, data: DATA[p] ?? {} } });
    }
  );
  await page.goto(path);
  return errors;
};

test.beforeEach(() => test.slow());

const SCREENS = [
  ['/messages', 'Ato Recruiter'],
  ['/community', 'Mock Solar Club'],
  ['/community/mock-solar-club', 'People who build with solar power.'],
  ['/community?view=circle', 'Yaa Mock'],
  ['/settings/account', null],
  ['/settings/privacy', null],
  ['/settings/notifications', null],
  ['/settings/accessibility', null],
  ['/settings/language', null],
  ['/settings/security', 'Chrome on Windows'],
  ['/settings/data', null],
  ['/settings/guardian', null],
  ['/settings/appearance', null],
  ['/settings/help', null],
];

for (const [path, text] of SCREENS) {
  test(`${path}, signed in: real content and no error`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.locator('main').getByRole('heading').first()).toBeVisible();
    if (text) await expect(page.locator('main').getByText(text).first()).toBeVisible();
    if (path === '/settings/account')
      await expect(page.locator('input[value="esi@example.test"]')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Kofi Agyekum')).toHaveCount(0);
    await expect(page.getByText('Mr. Owura Asante')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
