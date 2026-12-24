import { test, expect as baseExpect } from '@playwright/test';

/*
 * Home, Wallet and Streak for a signed-in talent. The other suites draw the demo persona (Kofi); a signed-in talent sees
 * only what the API returns, and the wallet (no API yet) says it is coming. GET answers are mocked in the backend's
 * shapes and every write is blocked.
 */
const expect = baseExpect.configure({ timeout: 60_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 't1', entityType: 'talent', entityId: 'te1', exp: 4102444800 })}.x`;
const PROFILE = {
  id: 't1',
  firstName: 'Test',
  lastName: 'Talent',
  entityType: 'talent',
  entities: [{ entityType: 'talent', entityId: 'te1' }],
  roles: ['talent'],
};
const week = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => ({
  day,
  state: i < 2 ? 'lit' : i === 2 ? 'today' : 'future',
}));
const DATA = {
  '/profiles/me': { id: 'te1', firstName: 'Test', lastName: 'Talent' },
  '/applications/my-applications': [],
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
    popover: {
      kind: 'active',
      count: '4',
      week,
      sticker: { label: 'keep it going', tone: 'white' },
      header: 'cream',
      message: 'Do 1 lesson or 1 Skills Lab game today to make it 5',
      flame: true,
      info: 'Next: 7 days',
      actions: [{ id: 'primary', label: 'Do a 5-min lesson', intent: 'learn' }],
    },
    counting: [],
    repair: null,
    month: {
      year: 2026,
      month: 12,
      today: '2026-12-23',
      since: '2026-12-01',
      litDates: ['2026-12-21', '2026-12-22'],
      freezeDates: [],
      goalDate: '2026-12-26',
    },
    milestones: [],
    milestoneModal: null,
    reminders: [
      { id: 'daily', label: 'Daily nudge at', time: '18:00', enabled: true },
      { id: 'warn', label: 'Warn me before my streak ends', time: null, enabled: false },
    ],
    leaderboard: { title: 'Community leaderboard', hidden: true, notice: null, rows: [] },
  },
};

const open = async (page, path) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([token, profile]) => {
      localStorage.removeItem('gth:demo');
      localStorage.setItem('th:home-welcomed', '1');
      localStorage.setItem('th:auth-token', token);
      localStorage.setItem('th:user-profile', JSON.stringify(profile));
    },
    [TOKEN, PROFILE]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      if (route.request().method() !== 'GET') return route.abort();
      const path = new URL(route.request().url()).pathname.replace(/^\/api/, '');
      return route.fulfill({ json: { success: true, data: DATA[path] ?? {} } });
    }
  );
  await page.goto(path);
  return errors;
};

const noSideScroll = async (page) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(300);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(over, `horizontal scroll at ${width}`).toBeLessThanOrEqual(0);
  }
};

test.beforeEach(() => test.slow());

const PAGES = [
  ['/home', /Test/],
  ['/home?tab=assessment', /assessment/i],
  ['/home?tab=recruiter', /recruiter/i],
  ['/wallet', /Your wallet isn’t open yet/],
  ['/wallet?view=topup', /Your wallet isn’t open yet/],
  ['/streak', /Daily nudge/],
  ['/learning?streak=open', /Do a 5-min lesson/],
];
for (const [path, text] of PAGES) {
  test(`${path}, signed in: real content, no error, no sideways scroll`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.getByText(text).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Kofi')).toHaveCount(0);
    await expect(page.getByText('1,240.50')).toHaveCount(0);
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });
}
