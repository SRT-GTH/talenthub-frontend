/**
 * Talent contact code pop-up with a made-up backend: a wrong code says so and shows the real number of tries left; only the last one opens the
 * lockout pop-up.
 *
 *   E2E_PORT=5215 npx playwright test talent-code --project=chromium
 */
import { test, expect } from '@playwright/test';

test('a wrong code says try again until the attempts really run out', async ({ page }) => {
  test.slow();
  await page.route('**/api/**', (route) => {
    const url = route.request().url();
    if (/verify/.test(url))
      return route.fulfill({
        status: 400,
        json: { success: false, error: { type: 'OTP_INVALID', message: 'Wrong code' } },
      });
    return route.fulfill({ json: { success: true, data: { sessionToken: 't' } } });
  });
  await page.addInitScript(() => {
    sessionStorage.setItem('th:onboarding-session', 't');
    sessionStorage.setItem('th:onboarding-dob', JSON.stringify({ dob: '08-07-2001', age: 25 }));
  });
  await page.goto('/onboarding/talent/contact');
  await page.locator('#contact-phone').pressSequentially('240000000');
  await page.locator('#contact-email').fill('ama@example.com');
  await page.getByRole('button', { name: /send verification code|send my code/i }).click();
  const dialog = page.getByRole('dialog');
  const submit = async (last) => {
    for (let i = 1; i <= 6; i += 1)
      await page.getByLabel(`Digit ${i} of 6`).fill(i === 6 ? String(last) : String(i));
    await dialog.getByRole('button', { name: /^verify/i }).click();
  };
  for (const left of [2, 1]) {
    await submit(left);
    await expect(dialog.getByRole('heading', { name: 'That code was wrong.' })).toBeVisible();
    await expect(dialog).toContainText(`${left} attempt${left === 1 ? '' : 's'} remaining`);
    await expect(dialog).not.toContainText('Maximum attempts reached');
  }
  await submit(7);
  await expect(dialog).toContainText('Maximum attempts reached');
});
