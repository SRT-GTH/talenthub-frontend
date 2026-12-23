import { test, expect as baseExpect } from '@playwright/test';

/*
 * Talent sign-up and log-in against mocked answers in the backend's shapes (nothing reaches a server): each step draws real content
 * without a page error, the navbar sits under a dialog, and there is no sideways scroll at phone, tablet and laptop widths.
 */
const expect = baseExpect.configure({ timeout: 30_000 });

const SUMMARY = {
  dob: '2001-07-08',
  personal: { firstName: 'Kofi', lastName: 'Sample', gender: 'male', nationality: 'ghanaian' },
  identity: { ghanaCardMasked: 'GHA-****-***-0' },
  contact: { phoneMasked: '+233 24 ••• ••67', email: 'kofi@example.test', contactVerified: true },
  address: { region: 'Greater Accra', district: 'Accra Metropolitan', locality: 'Accra' },
  education: {
    educationLevel: 'tertiary',
    educationGrade: 'year-3',
    educationInstitution: 'Central University',
    expectedGraduationYear: 2027,
  },
  parent: null,
};

const open = async (page, path, { minor = false, style } = {}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(
    ([m, look]) => {
      sessionStorage.setItem('th:onboarding-session', 't');
      sessionStorage.setItem(
        'th:onboarding-dob',
        JSON.stringify({ dob: m ? '08-07-2010' : '08-07-2001', age: m ? 16 : 25 })
      );
      if (look) {
        localStorage.setItem('gth:ui-style', look);
        localStorage.setItem('gth:ui-style-chosen', '1');
      }
    },
    [minor, style]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/onboarding/status'))
        return route.fulfill({ json: { summary: SUMMARY } });
      if (url.pathname.endsWith('/location/hierarchy'))
        return route.fulfill({ json: { data: { items: [{ id: 1, name: 'Greater Accra' }] } } });
      if (route.request().method() !== 'GET') return route.abort();
      return route.fulfill({ json: {} });
    }
  );
  await page.goto(path);
  return errors;
};

const PAGES = [
  ['/get-started', /set things/i],
  ['/login', /log in to/i],
  ['/onboarding/talent/welcome', /welcome\. here/i],
  ['/onboarding/talent/dob', /when were you/i],
  ['/onboarding/talent/personal-info', /tell us about/i],
  ['/onboarding/talent/contact', /how do we/i],
  ['/onboarding/talent/address', /where are you/i],
  ['/onboarding/talent/education', /educational/i],
  ['/onboarding/talent/review', /almost/i],
  ['/onboarding/talent/done', /welcome to/i],
];

test.beforeEach(() => test.slow());

for (const [path, heading] of PAGES) {
  test(`${path}: draws without an error and without sideways scroll`, async ({ page }) => {
    const errors = await open(page, path);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
    if (path.endsWith('review')) await expect(page.getByText('Central University')).toBeVisible();
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(400);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(extra, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}

test('parent step for an under-18 draws without an error', async ({ page }) => {
  const errors = await open(page, '/onboarding/talent/parent-info', { minor: true });
  await expect(page.getByRole('heading', { name: /thing/i }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('a talent dialog covers the navbar; Playful shows its own button wording', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/onboarding/talent/contact', { style: 'playful' });
  await expect(page.getByRole('button', { name: 'Send my code' })).toBeVisible();
  await page.route('**/api/v1/onboarding/capture/contact', (r) => r.fulfill({ json: {} }));
  await page.locator('#contact-phone').fill('244123467');
  await page.locator('#contact-email').fill('kofi@example.test');
  await page.getByRole('button', { name: 'Send my code' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  // What is painted at the navbar's right end must be the dialog's scrim, not the navbar.
  const onTop = await page.evaluate(() =>
    Boolean(document.elementFromPoint(window.innerWidth - 100, 40)?.closest('[role="dialog"]'))
  );
  expect(onTop).toBe(true);
});
