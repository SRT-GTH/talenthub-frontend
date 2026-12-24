/**
 * School class-list upload against staging, in the roster's upload dialog. Uploads open only after GTH staff approve a school, so a fresh sign-up is not
 * enough: this signs in as an APPROVED test school and uploads 3 good rows and 4 bad ones, checks the problems by type and the failed-rows file, adds
 * the good rows and waits for the summary.
 *
 * NOT RUN SINCE THE REWRITE (2026-12-24, when the first upload flow was retired). It creates real records on staging: run it on purpose only.
 * Dropped with the old flow: the check that another school's admin gets a 403 on an upload's status (it tested the retired endpoint).
 *
 *   SCHOOL_EMAIL=... SCHOOL_PASSWORD=... npx playwright test tests/e2e/institution-bulk.spec.js --project=chromium --headed
 */
import { test, expect } from '@playwright/test';
import { watchApi, uniquePhone, uniqueSuffix, OTP_BYPASS } from './helpers/onboarding.js';
import { downloadText } from './helpers/institution.js';

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { slowMo: 250 },
  video: 'on',
  actionTimeout: 45_000,
});

const EMAIL = process.env.SCHOOL_EMAIL;
const PASSWORD = process.env.SCHOOL_PASSWORD;

const HEADER =
  'First Name,Last Name,Date of Birth,Gender,Email,Phone,Level,Grade,Student ID,Parent Name,Parent Email,Parent Phone';

test('an approved school uploads students: check, failed rows, add, summary', async ({ page }) => {
  test.skip(!EMAIL || !PASSWORD, 'needs an approved test school: SCHOOL_EMAIL and SCHOOL_PASSWORD');
  test.setTimeout(8 * 60_000);
  watchApi(page);
  const id = uniqueSuffix().slice(-7);
  const mail = (who) => `e2e.bulk.${who}.${id}@example.com`;

  const login = await page.request.post('/api/auth/login', {
    data: { email: EMAIL, password: PASSWORD },
  });
  expect(login.status(), 'school login').toBeLessThan(300);
  const otp = await page.request.post('/api/auth/verify-otp', {
    data: { email: EMAIL, otp: OTP_BYPASS },
  });
  const body = await otp.json();
  const token = (body.data || body).accessToken;
  expect(token, 'school token').toBeTruthy();
  await page.addInitScript((t) => localStorage.setItem('th:auth-token', t), token);
  await page.goto('/institution/students?modal=upload');

  // 3 valid rows (one minor with a parent), 4 that need a fix.
  const csv = [
    HEADER,
    `Ama,Owusu,10/05/2004,Female,${mail('ama')},0${uniquePhone('24')},University,Level 200,CU-${id}-1,,,`,
    `Kofi,Mensah,15/03/2010,Male,${mail('kofi')},0${uniquePhone('20')},SHS,SHS 2,CU-${id}-2,Yaw Mensah,${mail('yaw')},0${uniquePhone('55')}`,
    `Yaw,Darko,2003-01-20,Male,${mail('darko')},${uniquePhone('27')},University,Level 300,CU-${id}-3,,,`,
    `Bad,Phone,01/01/2000,Male,${mail('badphone')},12345,University,Level 100,CU-${id}-4,,,`,
    `Bad,Email,02/02/2001,Female,not-an-email,,University,Level 100,CU-${id}-5,,,`,
    `No,Contact,03/03/2002,Male,,,University,Level 100,CU-${id}-6,,,`,
    `Bad,Date,31/02/2002,Male,${mail('baddate')},,University,Level 100,CU-${id}-7,,,`,
  ].join('\r\n');
  await page.getByTestId('roster-csv-input').setInputFiles({
    name: 'students.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv, 'utf8'),
  });
  await page.getByRole('button', { name: 'Check file' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Add 3 students' })).toBeEnabled({
    timeout: 90_000,
  });
  const what = dialog.getByRole('region', { name: 'What to fix' });
  for (const title of [
    'Phone number not valid',
    'Email not valid',
    'No email or phone',
    'Date of birth missing or not a real date',
  ])
    await expect(what.getByText(title)).toBeVisible();

  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download failed rows' }).click();
  const text = await downloadText(await download);
  const lines = text.trim().split(/\r?\n/);
  expect(lines).toHaveLength(5); // header + 4 rows
  expect(lines[0]).toContain('"Problems"');
  expect(text).toContain('"12345"');

  await dialog.getByRole('button', { name: 'Add 3 students' }).click();
  await expect(page.getByRole('dialog', { name: 'Upload summary' })).toBeVisible({
    timeout: 180_000,
  });
});
