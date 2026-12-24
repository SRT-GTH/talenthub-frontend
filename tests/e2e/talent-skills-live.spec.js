import { test, expect as baseExpect } from '@playwright/test';

/*
 * Skills Lab, Games and My Assessment for a signed-in talent. The other suites draw the demo persona (Kofi's labs);
 * a signed-in talent sees only what the API returns. GET answers are mocked in the backend's shapes and every write is
 * blocked.
 */
const expect = baseExpect.configure({ timeout: 120_000 });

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
const card = {
  id: 'python',
  title: 'Python Lab',
  icon: 'function',
  categories: ['tech'],
  unit: 'challenges',
  count: 8,
  minutes: 12,
  passMark: 6,
  description: 'Short Python challenges.',
  notes: {},
  status: 'explore',
};
const DATA = {
  '/streak': { status: 'new', summary: { current: 0, longest: 0 } },
  '/skills-lab/labs': {
    success: true,
    labs: [card],
    summary: {
      verified: 0,
      total: 0,
      xp: 0,
      topLine: null,
      labsTotal: 1,
      inProgress: 0,
      games: 0,
      bestResult: '—',
      bestResultLab: 'none yet',
      labsTaken: 0,
    },
    weekly: null,
    nudge: null,
    popularForNewTalent: [{ id: 'python', badge: '8 challenges · 12 min' }],
    closeMatches: ['python'],
  },
  '/skills-lab/attempts': { success: true, attempts: [] },
  '/skills-lab/profile-scores': { success: true, scores: [] },
  '/skills-lab/games': { success: true, games: [] },
  '/games/catalogue': { games: [{ key: 'memory_match', rankedAvailable: true }] },
  '/games/history': { sessions: [] },
  '/engagement/assessments/templates': {
    rows: [
      {
        assessmentType: 'big_five',
        displayName: 'Big Five',
        description: 'Personality',
        estimatedMinutes: 10,
        questions: [{ key: 'q1', text: 'I enjoy meeting people', scale: 5 }],
      },
    ],
  },
  '/engagement/assessments/results/me': { rows: [], required: [] },
};

const open = async (page, path) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([token, profile]) => {
      localStorage.removeItem('gth:demo');
      localStorage.setItem('th:auth-token', token);
      localStorage.setItem('th:user-profile', JSON.stringify(profile));
    },
    [TOKEN, PROFILE]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      if (route.request().method() !== 'GET') return route.abort();
      const key = new URL(route.request().url()).pathname.replace(/^\/api/, '');
      const data = DATA[key];
      return route.fulfill({ json: { success: true, data: data ?? {} } });
    }
  );
  await page.goto(path);
  return errors;
};

// A cold dev server compiles these lazy pages on first visit, which can take a minute.
test.beforeEach(() => test.setTimeout(300_000));

// [path, text a signed-in talent must see]
const PAGES = [
  ['/skills-lab', /Python Lab/],
  ['/skills-lab?tab=progress', /Skills Lab/],
  ['/skills-lab?tab=verified', /Skills Lab/],
  ['/skills-lab?tab=history', /Skills Lab/],
  ['/skills-lab?tab=games', /Memory Match/],
  ['/skills-lab/lab/python', /Python/],
  ['/skills-lab/lab/python/play', /./],
  ['/skills-lab/play/memory-match?mode=practice', /Memory Match/],
  ['/skills-lab/games/bug-hunt', /Bug Hunt/],
  ['/my-assessment', /Assessment/],
  ['/my-assessment/library', /Big Five/],
  ['/my-assessment/personality', /./],
  ['/my-assessment/full/big-five', /Big Five/],
  ['/my-assessment/skills/python', /./],
];
// The drawn persona and sample numbers must never reach a signed-in session.
const SAMPLE = /Kofi|240 XP|7-day streak|Played · \+50/;

for (const [path, text] of PAGES) {
  test(`signed in: ${path}`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.locator('body')).toContainText(text);
    await page.waitForLoadState('networkidle');
    const body = await page.locator('body').innerText();
    expect.soft(body.match(SAMPLE)?.[0] ?? null).toBeNull();
    expect(body.length).toBeGreaterThan(40);
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect.soft(over, `horizontal scroll at ${width}`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}
