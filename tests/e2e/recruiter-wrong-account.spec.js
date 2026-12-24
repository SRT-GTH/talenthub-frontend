import { test, expect } from '@playwright/test';

/* D07 (10068:41190): a signed-in talent on a recruiter page sees the "Recruiters only" card, then goes to their own home.
   Mocked data: a fake talent session, every /api GET answered with an empty body, writes aborted. */
test.setTimeout(120_000);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 't1', entityType: 'talent', entityId: 'ta1', exp: 4102444800 })}.x`;
const PROFILE = {
  id: 't1',
  firstName: 'Test',
  lastName: 'Talent',
  entityType: 'talent',
  roles: ['talent'],
};

const signInAsTalent = async (page) => {
  await page.addInitScript(
    ([token, profile]) => {
      localStorage.setItem('th:auth-token', token);
      localStorage.setItem('th:user-profile', JSON.stringify(profile));
      localStorage.setItem('gth:hide-demo', '1');
    },
    [TOKEN, PROFILE]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) =>
      route.request().method() !== 'GET'
        ? route.abort()
        : route.fulfill({ json: { success: true, data: {} } })
  );
};

test('a talent on /recruiter/home is told why, and the button goes to their own home', async ({
  page,
}) => {
  await signInAsTalent(page);
  await page.goto('/recruiter/home');
  await expect(page.getByRole('heading', { name: /This dashboard is for recruiters/ })).toBeVisible(
    { timeout: 60_000 }
  );
  await expect(page.getByText('403 · Recruiters only')).toBeVisible();
  await expect(page.getByText(/Redirecting in \d seconds?…/)).toBeVisible();
  await page.getByRole('button', { name: /Go to my dashboard/ }).click();
  await expect(page).not.toHaveURL(/\/recruiter/);
});

test('the countdown ends on its own and leaves the recruiter page', async ({ page }) => {
  await signInAsTalent(page);
  await page.goto('/recruiter/home');
  await expect(page.getByText('403 · Recruiters only')).toBeVisible({ timeout: 60_000 });
  await expect(page).not.toHaveURL(/\/recruiter/, { timeout: 15_000 });
});
