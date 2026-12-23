import { test, expect as baseExpect } from '@playwright/test';

/*
 * Profile filling stages for a signed-in talent. The stage frame suites draw the demo persona; here GET answers are mocked
 * in the backend's shapes, every write is blocked, and each stage must show the talent's own data without an error.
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
const PROFILE = {
  firstName: 'Esi',
  lastName: 'Owusu',
  professionalBio: 'I repair phones and I am learning to code.',
  interests: [{ name: 'Technology', category: 'technology', metadata: { rank: 1 } }],
  technicalSkills: [{ _id: 'sk1', name: 'Soldering', proficiency: 'intermediate' }],
  softSkills: [],
  workExperience: [
    {
      _id: 'w1',
      position: 'Repair apprentice',
      company: 'Circle Phones',
      location: 'Accra, Ghana',
      startDate: '2025-02-01',
      isCurrent: true,
    },
  ],
  portfolio: [{ _id: 'p1', title: 'Solar phone charger', description: 'Built from scrap.' }],
  certifications: [
    { _id: 'c1', name: 'Electrical safety', issuingOrganization: 'NVTI', issueDate: '2025-03-01' },
  ],
  desiredCareers: [
    { careerName: 'Hardware technician', metadata: { title: 'Hardware technician' } },
  ],
  personalitySnapshot: null,
};
const STAGES = [
  'avatar',
  'interests',
  'personality',
  'skills',
  'work',
  'portfolio',
  'certs',
  'goals',
  'pitch',
];
const JOURNEY = {
  stages: STAGES.map((id) => ({ id, label: id, done: id === 'interests' })),
  doneCount: 1,
  total: 9,
  percent: 11,
  milestone: 'none',
  nextStage: 'avatar',
};
const DATA = {
  '/profiles/me': { profile: PROFILE },
  '/profiles/journey': JOURNEY,
  '/engagement/skills/verifications/me': [],
  '/engagement/assessments/results/me': [],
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

/* route -> text that only the signed-in talent's data (or the stage itself) puts on screen */
const ROUTES = [
  ['/profile/engagement', /Esi/],
  ['/profile/engagement/avatar', /Pick your vibe/],
  ['/profile/filling/interests?step=areas', /Technology/],
  ['/profile/filling/skills?state=list', /Soldering/],
  ['/profile/filling/work?state=list', /Circle Phones/],
  ['/profile/filling/portfolio?state=list', /Solar phone charger/],
  ['/profile/filling/certs?state=list', /Electrical safety/],
  ['/profile/filling/goals?state=list', /Hardware technician/],
  ['/profile/filling/personality', /personality/i],
  ['/profile/filling/personality/arcade', /Arcade/],
  ['/profile/filling/pitch', /pitch/i],
  ['/profile/filling/complete?state=ready', /Esi/],
  ['/profile/filling/cv', /CV/],
];

for (const [path, expected] of ROUTES) {
  test(`${path}, signed in: the stage shows the talent's data without an error`, async ({
    page,
  }) => {
    const errors = await open(page, path);
    await expect(page.locator('body')).toContainText(expected);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('body')).not.toContainText('Kofi A.');
    expect(errors).toEqual([]);
  });
}
