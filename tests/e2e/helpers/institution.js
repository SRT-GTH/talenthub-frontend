/**
 * Shared steps for the institution sign-up (/institution/sign-up) and upload specs. The form steps run in the mocked spec too;
 * registerInstitution() talks to staging and creates real records.
 */
import { expect } from '@playwright/test';
import { pickOption, uniqueSuffix, uniquePhone, OTP_BYPASS } from './onboarding.js';

const PASSWORD = 'Inst@12345!';

/** Step 03: the institution, its contact and the password; continues to step 04. */
export async function fillInstitution(page, s) {
  await page.getByLabel(/^institution name/i).fill(s.name);
  await page.getByLabel(/^short name/i).fill(s.short);
  await page.getByLabel(/^GES \/ accreditation number/i).fill(s.gesNumber);
  await pickOption(page, 'JHS, SHS, university, technical or vocational', s.type ?? 'University');
  await page.getByLabel(/^digital address/i).fill('AK-0123-4567');
  await pickOption(page, 'Choose your region', 'Ashanti');
  await page.getByLabel(/^your full name/i).fill(s.contactName);
  await page.getByLabel(/^your title/i).fill(s.title);
  await page.getByLabel(/^work email/i).fill(s.email);
  await page.getByPlaceholder('Create a password').first().fill(PASSWORD);
  await page.getByPlaceholder('Create a password').last().fill(PASSWORD);
  await page.getByRole('button', { name: 'Continue to verification' }).click();
}

/** Step 04: the contact phone (the email comes from step 03). */
export const fillContact = (page, s) =>
  page.locator('input[type="tel"]').first().pressSequentially(s.phone, { delay: 20 });

/** Step 04: privacy policy, data processing, authority to register. */
export async function tickConsents(page) {
  for (const name of [/privacy policy/i, /act 843/i, /i am authorised/i])
    await page.getByRole('checkbox', { name }).check({ force: true });
}

export async function typeCode(page, code = OTP_BYPASS) {
  await page.getByRole('dialog').locator('input').first().click();
  await page.keyboard.type(code, { delay: 40 });
}

/**
 * Registers a new institution on staging (code bypass 123456). Ends logged in as its admin on the accreditation page: uploads open
 * only after GTH staff approve the documents.
 */
export async function registerInstitution(page) {
  const id = uniqueSuffix().slice(-7);
  const legalName = `E2E Test College ${id}`;
  const email = `e2e.institution.${id}@example.com`;
  await page.goto('/institution/sign-up');
  await fillInstitution(page, {
    name: legalName,
    short: `ETC ${id}`,
    gesNumber: `E2E/${id}`,
    contactName: 'Kwame Registrar',
    title: 'Registrar',
    email,
  });
  await expect(page.getByRole('heading', { name: 'Confirm your email.' })).toBeVisible({
    timeout: 60_000,
  });
  await fillContact(page, { phone: uniquePhone('24') });
  await tickConsents(page);
  await page.getByRole('button', { name: 'Send verification code' }).click();
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 90_000 });
  await typeCode(page);
  const registered = page.waitForResponse(
    (r) => r.url().includes('/auth/register-organization-with-contact'),
    { timeout: 120_000 }
  );
  await page.getByRole('button', { name: 'Verify & Continue' }).click();
  const res = await registered;
  const body = await res.json().catch(() => ({}));
  expect(res.status(), JSON.stringify(body).slice(0, 300)).toBeLessThan(300);
  expect(body.session?.accessToken, 'login session returned').toBeTruthy();
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: 'Email verified' })
  ).toBeVisible({
    timeout: 60_000,
  });
  await page.getByRole('dialog').getByRole('button').last().click();
  await page.waitForURL(/\/institution(\/accreditation)?$/);
  const token = await page.evaluate(() => localStorage.getItem('th:auth-token'));
  expect(token, 'admin logged in').toBeTruthy();
  return { id, legalName, email, org: body.organization };
}

/** Reads a Playwright download as text. */
export async function downloadText(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks)
    .toString('utf8')
    .replace(/^\uFEFF/, '');
}
