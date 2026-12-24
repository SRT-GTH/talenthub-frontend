/**
 * Invited parent (flow B) with made-up data: every /api request is answered here, so nothing reaches the staging backend. Walks the notice link → done
 * and checks what create-account is sent. The live version is parent-invited.spec.js (it creates real accounts).
 *
 *   E2E_PORT=5215 npx playwright test parent-invited-mocked --project=chromium
 */
import { test, expect } from '@playwright/test';
import { pickOption } from './helpers/onboarding.js';

const SHOTS = process.env.SHOTS_DIR;
const WARD = {
  firstName: 'Efua',
  lastName: 'Sample',
  school: 'Sample Test College',
  status: 'active',
};
const shot = async (page, name) => {
  if (!SHOTS) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

test.use({ viewport: { width: 1728, height: 1030 }, actionTimeout: 12_000 });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = '[data-demo-navigator]{display:none!important}';
      document.head.appendChild(s);
    });
  });
});

test('invited parent: the notice link to an account, with the real ward throughout', async ({
  page,
}) => {
  test.setTimeout(80_000);
  const created = [];
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const json = (data) => route.fulfill({ json: { success: true, data } });
    if (url.pathname.endsWith('/parent-ward/invite'))
      return json({
        ward: WARD,
        parent: { name: 'Kojo Sample', emailMasked: 'k•••@example.com' },
        parentAccountExists: false,
      });
    if (url.pathname.endsWith('/parent-ward/create-account')) {
      created.push(route.request().postDataJSON());
      return json({ loginRequired: true });
    }
    return route.fulfill({ status: 503, json: { success: false } });
  });

  await page.goto('/onboarding/parent-invited?token=test-token');
  await expect(page.getByTestId('invite-ward-name')).toHaveText('Efua Sample', { timeout: 30_000 });
  await expect(page).toHaveURL(/\/onboarding\/parent-invited$/);
  await shot(page, '1-welcome');
  await page.getByTestId('create-parent-account').click();

  await page.waitForURL('**/parent-invited-identity');
  await expect(page.getByPlaceholder('Enter your first name')).toHaveValue('Kojo');
  await expect(page.getByPlaceholder('Enter your last name')).toHaveValue('Sample');
  await pickOption(page, 'Select your relationship', 'Father');
  await pickOption(page, 'Select your Gender', 'Male');
  await pickOption(page, 'Select your Nationality', 'Ghanaian');
  await page.getByPlaceholder('DD-MM-YYYY').pressSequentially('04041980');
  await expect(page.getByPlaceholder('DD-MM-YYYY')).toHaveValue('04-04-1980');
  await shot(page, '2-identity');
  await page.locator('form button[type="submit"]').last().click();
  await expect(page.getByRole('dialog')).toContainText('Kojo');
  await shot(page, '3-identity-saved');
  await page.getByRole('dialog').getByRole('button').last().click();

  await page.waitForURL('**/parent-invited-contact');
  await expect(page.getByText(/your notice was sent to k•••@example.com/i)).toBeVisible();
  await page.locator('input[type="tel"]').first().pressSequentially('240000000');
  await page.getByTestId('parent-email').fill('kojo@example.com');
  await shot(page, '4-contact');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.waitForURL('**/parent-invited-security');
  await expect(page.getByPlaceholder('Create a password')).toHaveCount(2);
  for (const i of [0, 1])
    await page.getByPlaceholder('Create a password').nth(i).fill('Sample@1234');
  await shot(page, '5-security');
  await page.locator('main button[type="submit"]').click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /continue to link ward/i })
    .click();

  await page.waitForURL('**/parent-invited-link-ward');
  await expect(page.getByTestId('link-ward-name')).toHaveText('Efua Sample');
  await expect(page.getByText('Sample Test College').first()).toBeVisible();
  await shot(page, '6-link-ward');
  await page.getByRole('button', { name: /confirm|continue/i }).click();

  await page.waitForURL('**/parent-invited-consent');
  await expect(page.locator('main')).toContainText('Efua Sample');
  await expect(page.locator('main')).toContainText('4 April 1980');
  const activate = page.getByTestId('activate-parent');
  await expect(activate).toHaveCount(0); // a grey bar until all three boxes are ticked
  const boxes = page.getByRole('checkbox');
  await expect(boxes).toHaveCount(3);
  for (const box of await boxes.all()) await box.setChecked(true, { force: true });
  await shot(page, '7-consent');
  await activate.click();

  await page.waitForURL('**/parent-done');
  await expect(page.getByTestId('done-ward-name')).toHaveText('Efua Sample');
  // Nothing the notice link does not say (an age, a nationality) and only the steps this parent took.
  await expect(page.locator('main')).not.toContainText(/Age 16|Ghanaian|Kofi/);
  await expect(page.getByText('Verification', { exact: true })).toHaveCount(0);
  await shot(page, '8-done');
  expect(created).toHaveLength(1);
  expect(created[0]).toMatchObject({
    wardToken: 'test-token',
    firstName: 'Kojo',
    lastName: 'Sample',
    relationship: 'father',
    gender: 'Male',
    dateOfBirth: '1980-04-04',
    nationality: 'Ghanaian',
    email: 'kojo@example.com',
    phoneNumber: '+233240000000',
    password: 'Sample@1234',
    consentAccepted: true,
  });
  await expect(page.getByTestId('done-login-note')).toContainText('kojo@example.com');
});

test('self-serve parent: Done names no made-up ward', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('gth:demo'));
  await page.goto('/onboarding/parent-done');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('activated', {
    timeout: 30_000,
  });
  await expect(page.locator('main')).not.toContainText(/Kofi|Age 16|WARD_AUTO_LINKED/);
});
