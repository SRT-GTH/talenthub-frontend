/**
 * School registration against staging, on /institution/sign-up: details, contact, the three consent boxes, the emailed code (staging bypass 123456).
 * Ends logged in as the new school's admin on the accreditation page. The steps live in helpers/institution.js.
 *
 * NOT RUN SINCE THE REWRITE (2026-12-24, when the first sign-up flow was retired). It creates real records on staging: run it on purpose only.
 *
 *   npx playwright test tests/e2e/institution-register.spec.js --project=chromium --headed
 */
import { test } from '@playwright/test';
import { watchApi } from './helpers/onboarding.js';
import { registerInstitution } from './helpers/institution.js';

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { slowMo: 300 },
  video: 'on',
  actionTimeout: 45_000,
});

test('institution registers, verifies the contact email and opens the accreditation page', async ({
  page,
}) => {
  test.setTimeout(5 * 60_000);
  watchApi(page);
  await registerInstitution(page);
});
