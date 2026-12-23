import { test, expect as baseExpect } from '@playwright/test';

/*
 * Profile, Job Postings, My Learning and Notifications for a signed-in talent. The frame suites draw the demo persona;
 * here GET answers are mocked in the backend's shapes, every write is blocked, and each screen must show the talent's
 * own data with no page errors and no sideways scroll.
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
const JOB = {
  id: 'j1',
  title: 'Mock Field Technician',
  company: { name: 'Mock Works', industry: 'Energy' },
  location: 'Tema',
  typeLabel: 'Full-time',
  pay: 'GHS 2,000',
  match: 84,
  matched: true,
  isNew: true,
  why: ['Solar wiring'],
  have: ['Solar wiring'],
  missing: [],
  posted: '2026-03-01T09:00:00Z',
  saved: null,
  application: null,
  closed: false,
};
const COURSE = {
  _id: 'co1',
  title: 'Mock Solar Basics',
  provider: 'Mock Academy',
  providerType: 'gth_native',
  level: 'beginner',
  duration: '3 hours',
  cost: 0,
  totalModules: 4,
  skillsAddressed: ['Solar wiring'],
  categories: ['energy'],
};
const DATA = {
  '/profiles/journey': { stages: [], total: 9, doneCount: 0, percent: 0 },
  '/streak': { summary: { current: 3 } },
  '/profiles/me': {
    profile: {
      firstName: 'Esi',
      lastName: 'Owusu',
      headline: 'Mock solar installer',
      about: 'I wire panels.',
      education: [],
      skills: [],
    },
  },
  '/guidance/jobs': { jobs: [JOB], counts: { newMatches: 1 } },
  '/guidance/jobs/j1': { ...JOB, about: 'Install panels in Tema.', requirements: [] },
  '/guidance/training/courses': { courses: [COURSE], total: 1 },
  '/guidance/training/history': { enrolments: [] },
  '/guidance/bookmarks': { items: [] },
  '/notifications': {
    notifications: [
      {
        _id: 'n1',
        type: 'message',
        title: 'Ato Recruiter sent you a message',
        message: 'Mock Works',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ],
    unreadCount: 1,
    total: 1,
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
      const key = new URL(route.request().url()).pathname.replace(/^\/api/, '');
      return route.fulfill({ json: { success: true, data: DATA[key] ?? {} } });
    }
  );
  await page.goto(path);
  return errors;
};

const SCREENS = [
  ['/profile', /Esi Owusu/],
  ['/profile?tab=skills', /Esi Owusu/],
  ['/profile?tab=experience', /Esi Owusu/],
  ['/profile?tab=portfolio', /Esi Owusu/],
  ['/profile?tab=certs', /Esi Owusu/],
  ['/profile?tab=about', /Esi Owusu/],
  ['/profile?view=recruiter', /Esi/],
  ['/job-postings', /Mock Field Technician/],
  ['/job-postings?tab=browse', /Mock Field Technician/],
  ['/job-postings?tab=saved', /Saved/],
  ['/job-postings?tab=applied', /Applied/],
  ['/job-postings?job=j1', /Mock Field Technician/],
  ['/learning', /Mock Solar Basics/],
  ['/learning?view=recommended', /Mock Solar Basics/],
  ['/learning?view=explore', /Mock Solar Basics/],
  ['/learning?view=certificates', /Certificates/],
  ['/learning?tab=saved', /Saved/],
  ['/notifications', /Ato Recruiter sent you a message/],
];

test.beforeEach(() => test.slow());

for (const [path, text] of SCREENS) {
  test(`${path}, signed in: own data, no error, no sideways scroll`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.locator('body')).toContainText(text);
    await page.waitForLoadState('networkidle');
    for (const [width, height] of [
      [1440, 900],
      [768, 1024],
      [375, 812],
    ]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
        .toBeLessThanOrEqual(0);
    }
    await expect(page.locator('body')).not.toContainText(/Kofi|Accra Tech/);
    expect(errors).toEqual([]);
  });
}
