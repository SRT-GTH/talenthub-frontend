import { test, expect as baseExpect } from '@playwright/test';

/*
 * Career Buddy for a signed-in talent. The other suites draw the demo persona; a signed-in talent must see their own
 * start of the chat and none of the sample content. GET answers are mocked in the backend's shapes, writes are blocked.
 */
const expect = baseExpect.configure({ timeout: 30_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 't1', entityType: 'talent', entityId: 'te1', exp: 4102444800 })}.x`;
const PROFILE = {
  id: 't1',
  firstName: 'Yaw',
  lastName: 'Tester',
  entityType: 'talent',
  entityId: 'te1',
  entities: [{ entityType: 'talent', entityId: 'te1' }],
  roles: ['talent'],
};
const DATA = {
  '/profiles/me': { id: 't1', firstName: 'Yaw', lastName: 'Tester' },
  '/profiles/journey': { percent: 0, stages: [] },
};

const open = async (page, style) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([token, profile, ui]) => {
      localStorage.setItem('th:auth-token', token);
      localStorage.setItem('th:user-profile', JSON.stringify(profile));
      localStorage.setItem('gth:ui-style', ui);
      localStorage.setItem('gth:ui-style-chosen', '1');
    },
    [TOKEN, PROFILE, style]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/') || url.pathname.startsWith('/agent/'),
    (route) => {
      if (route.request().method() !== 'GET') return route.abort();
      const path = new URL(route.request().url()).pathname.replace(/^\/(api|agent)/, '');
      return route.fulfill({ json: { success: true, data: DATA[path] ?? {} } });
    }
  );
  await page.goto('/profile/filling/career-buddy');
  return errors;
};

test.beforeEach(() => test.slow());

for (const style of ['focused', 'playful']) {
  test(`${style}, signed in: the chat opens with its composer and no sample content`, async ({
    page,
  }) => {
    const errors = await open(page, style);
    await expect(page.getByPlaceholder('Write a message…')).toBeVisible();
    await expect(page.getByText('your personal career mentor').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText(/Emma|University of Cape Coast|CodeBase Ghana/)).toHaveCount(0);
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `horizontal scroll at ${width}`).toBeLessThanOrEqual(0);
    }
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${style}.png` });
    expect(errors).toEqual([]);
  });
}
