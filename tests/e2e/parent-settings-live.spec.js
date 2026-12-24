import { test, expect as baseExpect } from '@playwright/test';

/*
 * Parent Settings for a signed-in parent. The other parent suites draw the demo persona, which has a Google account and
 * sample devices; a signed-in parent has neither. GET answers are mocked in the backend's shapes and every write is blocked.
 */
const expect = baseExpect.configure({ timeout: 30_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 'p1', entityType: 'parent', entityId: 'pe1', exp: 4102444800 })}.x`;
const PROFILE = {
  id: 'p1',
  firstName: 'Test',
  lastName: 'Parent',
  entityType: 'parent',
  entities: [{ entityType: 'parent', entityId: 'pe1' }],
  roles: ['parent'],
};
const DATA = {
  '/parent/me': {
    parent: {
      id: 'p1',
      entityId: 'pe1',
      firstName: 'Test',
      lastName: 'Parent',
      name: 'Test Parent',
    },
    wards: [],
    counts: { wards: 0, active: 0, optedOut: 0, flagsOpen: 0, flagsToCheck: 0, toReview: 0 },
    activity: [],
  },
  '/settings/overview': {
    account: { firstName: 'Test', lastName: 'Parent', email: 'parent@example.test' },
    privacy: {},
    paused: false,
    preferences: {},
    passwordChangedAt: null,
    sessions: [{ id: 's1', kind: 'laptop', device: 'Chrome on Windows', thisDevice: true }],
    guardian: null,
  },
  '/settings/notifications': { notifications: { rows: {}, quiet: {}, weekly: {} } },
  '/security/mfa': {
    available: false,
    enabled: false,
    required: false,
    methods: [],
    backupCodesLeft: 0,
  },
};

const openTab = async (page, tab) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([token, profile]) => {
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
  await page.goto(`/parent/settings?tab=${tab}`);
  return errors;
};

test.beforeEach(() => test.slow());

test('Security, signed in: Google and two-step stay visible, disabled, each with its reason', async ({
  page,
}) => {
  const errors = await openTab(page, 'security');
  const section = page.locator('[data-settings-section="security"]');
  await expect(section.getByText('Sign in with Google', { exact: true })).toBeVisible();
  await expect(section.getByText(/Signing in with Google isn’t built/)).toBeVisible();
  await expect(section.getByRole('button', { name: 'Connect' })).toBeDisabled();
  await expect(section.getByText('2-step verification', { exact: true })).toBeVisible();
  await expect(section.getByRole('button', { name: 'Set up' })).toBeDisabled();
  await expect(section.getByText('Chrome on Windows')).toBeVisible();
  await expect(section.getByText('emma.mensah@gmail.com')).toHaveCount(0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  expect(errors).toEqual([]);
});

const TABS = {
  account: 'parent@example.test',
  roles: null,
  notifications: null,
  data: null,
  accessibility: null,
  language: null,
};
for (const [tab, value] of Object.entries(TABS)) {
  test(`${tab}, signed in: the tab renders without an error`, async ({ page }) => {
    const errors = await openTab(page, tab);
    await expect(page.locator('main').getByRole('heading').first()).toBeVisible();
    if (value) await expect(page.locator(`input[value="${value}"]`)).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}
