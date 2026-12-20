/**
 * Password rule from the onboarding user stories (min 8 chars, 1 upper, 1 lower, 1 number),
 * checked on the parent security step. Client-side only: nothing is submitted.
 *
 *   E2E_PORT=5204 npx playwright test tests/e2e/password-rule.spec.js
 */
import { test, expect } from '@playwright/test';

test('parent security step enforces the documented password rule', async ({ page }) => {
  await page.goto('/onboarding/parent-security');
  const fields = page.locator('input[type="password"]');
  await fields.nth(0).fill('alllowercase1');
  await fields.nth(1).fill('alllowercase1');
  const submit = page.getByRole('button', { name: /create a new password/i });
  await expect(submit).toBeDisabled();
  await fields.nth(0).fill('Alllowercase1');
  await fields.nth(1).fill('Alllowercase1');
  await expect(submit).toBeEnabled();
});
