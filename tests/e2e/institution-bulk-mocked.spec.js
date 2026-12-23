/**
 * Institution sign-up and bulk upload with made-up data: contact code, activation, the template, the accreditation rule in front of the
 * upload, the upload dialog, and the validate / confirm / report steps. mockInstitution() answers every /api request, so nothing reaches
 * the staging backend. The live version is institution-bulk.spec.js (it creates real records).
 *
 *   E2E_PORT=5173 npx playwright test institution-bulk-mocked --project=chromium
 */
import { test, expect } from '@playwright/test';
import {
  mockInstitution,
  seedSession,
  meFor,
  fail,
  DRAFT,
  STUDENTS,
  TOKEN,
} from './helpers/institutionMock.js';

test.use({ viewport: { width: 1440, height: 1000 } });

const FLOW = '/onboarding/institution';
const SEND = 'POST /auth/contact-verification/send';
const VERIFY = 'POST /auth/contact-verification/verify';
const REGISTER = 'POST /auth/register-organization-with-contact';
const IMPORT = 'POST /institution/students/import';
const SUBMIT = 'POST /users/upload-bulk-csv-with-grouping';
const STATUS = 'GET /users/bulk-operation-status/op-1';
const CODE_OK = {
  [SEND]: { challengeToken: 'c', maskedEmail: 'r•••@example.com' },
  [VERIFY]: { verificationToken: 'v' },
};
const REFUSED = fail(422, 'NOT_POSSIBLE', 'The test backend refused this.');

/* ---- contact and activation ---- */

const fillContact = async (page) => {
  await page.goto(`${FLOW}/contact`);
  const submit = page.getByRole('button', { name: /fill in your contact details/i });
  await expect(submit).toBeDisabled({ timeout: 30_000 });
  await page.getByPlaceholder('Enter your full name').fill('Test Registrar');
  await page.getByPlaceholder('Enter your role title').fill('Registrar');
  await page.locator('input[type="tel"]').first().fill('240000000');
  await page.getByPlaceholder('you@example.com').fill('registrar@example.com');
  await page.getByPlaceholder('Create a password').fill('Sample123');
  await page.getByPlaceholder('Re-enter password').fill('Sample123');
  await submit.click();
  await expect(page.getByLabel('Digit 1 of 6')).toBeVisible();
};
const typeCode = async (page) => {
  await page.getByLabel('Digit 1 of 6').click();
  await page.keyboard.type('123456');
};
const agreeToAll = async (page) => {
  for (const name of [/terms & conditions/i, /i consent to ghana/i, /i am authorised/i])
    await page.getByRole('checkbox', { name }).check({ force: true });
};

test('the institution step stays unavailable until it is filled in', async ({ page }) => {
  await mockInstitution(page, {}, { signedIn: false });
  await page.goto(`${FLOW}/your-institution`);
  await expect(page.getByRole('button', { name: /fill in your institutional/i })).toBeDisabled({
    timeout: 30_000,
  });
  await expect(page.getByText('Select a region first')).toBeVisible();
});

test('contact code: a wrong code is refused until it is changed', async ({ page }) => {
  await mockInstitution(
    page,
    { ...CODE_OK, [VERIFY]: fail(400, 'OTP_INVALID', 'Wrong code') },
    { signedIn: false }
  );
  await fillContact(page);
  await typeCode(page);
  const verify = page.getByRole('button', { name: /verify email/i });
  await verify.click();
  await expect(page.getByTestId('api-error')).toBeVisible();
  await expect(verify).toBeDisabled();
  await page.getByLabel('Digit 6 of 6').fill('7');
  await expect(page.getByTestId('api-error')).toHaveCount(0);
  await expect(verify).toBeEnabled();
});

test('sign-up: verify the email, accept, activate, open the template guide', async ({ page }) => {
  const api = await mockInstitution(
    page,
    {
      ...CODE_OK,
      [REGISTER]: {
        organization: { id: 'org-test', name: 'Sample Test College', slug: 'sample-test-college' },
        session: { accessToken: TOKEN },
      },
    },
    { signedIn: false }
  );
  await seedSession(page, { 'th:institution-draft': DRAFT });
  await fillContact(page);
  await typeCode(page);
  await page.getByRole('button', { name: /verify email/i }).click();
  await page.getByRole('button', { name: /continue to activate account/i }).click();
  await page.waitForURL(`**${FLOW}/activate`);

  const activate = page.getByRole('button', { name: /activate institution account/i });
  await expect(activate).toBeDisabled();
  await agreeToAll(page);
  await activate.click();
  await page.getByRole('button', { name: /i'm ready/i }).click();
  await page.waitForURL(`**${FLOW}/template-guide`);
  expect(api.sent(REGISTER)).toHaveLength(1);
  expect(JSON.stringify(api.sent(REGISTER)[0])).toContain('Sample Test College');
});

test('activation: without the password it asks for it again and sends nothing', async ({
  page,
}) => {
  const api = await mockInstitution(page, {}, { signedIn: false });
  await seedSession(page, { 'th:institution-draft': DRAFT });
  await page.goto(`${FLOW}/activate`);
  await expect(page.getByRole('button', { name: /activate institution account/i })).toBeVisible({
    timeout: 30_000,
  });
  await agreeToAll(page);
  await page.getByRole('button', { name: /activate institution account/i }).click();
  await expect(page.getByText(/re-enter your password on the contact step/i)).toBeVisible();
  expect(api.calls).toEqual([]);
});

test('legal summary: the full document is unavailable and says why', async ({ page }) => {
  await mockInstitution(page, {}, { signedIn: false });
  await seedSession(page, { 'th:institution-draft': DRAFT });
  await page.goto(`${FLOW}/activate`);
  await page.getByText('Terms & Conditions', { exact: true }).first().click({ timeout: 30_000 });
  const full = page.getByRole('button', { name: 'Read full document' });
  await expect(full).toHaveAttribute('aria-disabled', 'true');
  await expect(full).toHaveAttribute('title', 'The full legal text is not published yet.');
});

/* ---- "I have my file ready": accreditation comes before the upload ---- */

const readyWithFile = async (page) => {
  await page.goto(`${FLOW}/template`);
  await page.getByRole('button', { name: /i have my file ready/i }).click({ timeout: 30_000 });
};

test('no documents yet: explains why the upload waits, and leads back to the template', async ({
  page,
}) => {
  const api = await mockInstitution(page, { 'GET /institution/me': meFor('none') });
  await readyWithFile(page);
  await page.waitForURL(/\/institution\/accreditation$/);
  await expect(page.getByText('Send your accreditation documents first')).toBeVisible();
  await expect(
    page.getByText(/uploading your class list opens once your institution is approved/i)
  ).toBeVisible();
  await page.getByRole('link', { name: 'Back to the template' }).click();
  await page.waitForURL(`**${FLOW}/template`);
  await expect(page.getByRole('button', { name: /i have my file ready/i })).toBeVisible();
  expect(api.calls).toEqual([]);
});

test('documents under review: says the check is still going', async ({ page }) => {
  await mockInstitution(page, { 'GET /institution/me': meFor('under-review') });
  await readyWithFile(page);
  await page.waitForURL(/\/institution\/accreditation\/status$/);
  await expect(page.getByText('We are still checking your documents')).toBeVisible();
  await expect(page.getByText(/uploading your class list opens as soon as/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to the template' })).toBeVisible();
});

test('another page keeps its own name and gets no template link', async ({ page }) => {
  await mockInstitution(page, { 'GET /institution/me': meFor('none') });
  await page.goto('/institution/records');
  await expect(page.getByText(/^records opens once your institution is approved/i)).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole('link', { name: 'Back to the template' })).toHaveCount(0);
});

/* ---- approved: the upload dialog ---- */

const CSV = (n) =>
  [
    'First Name,Last Name,Date of Birth,Email,Phone,Level,Grade',
    ...Array.from({ length: n }, (_, i) => `Ama,Sample,10/05/2004,s${i}@example.com,,SHS,SHS 2`),
  ].join('\n');
const chooseFile = async (page, n) => {
  await page.getByTestId('roster-csv-input').setInputFiles({
    name: 'students.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(CSV(n)),
  });
  await page.getByRole('button', { name: 'Check file' }).click();
};
const checked = (over) => ({
  rows: 2,
  ready: 2,
  failing: 0,
  duplicates: 0,
  elsewhere: 0,
  newAccounts: 2,
  byEmail: 2,
  bySms: 0,
  links: 0,
  minors: 0,
  fixes: [],
  skipped: [],
  warnings: [],
  levels: { SHS: 2 },
  ...over,
});

test('approved: the upload opens, checks the file, then adds the students', async ({ page }) => {
  const api = await mockInstitution(page, {
    [IMPORT]: (body) =>
      body.commit
        ? {
            imported: 2,
            importId: 'imp-1',
            status: 'done',
            result: {
              id: 'imp-1',
              status: 'done',
              counts: { added: 2, created: 2, invited: 2 },
              rows: [],
            },
          }
        : checked(),
  });
  await readyWithFile(page);
  await page.waitForURL(/\/institution\/students\?modal=upload/);
  await expect(page.getByRole('button', { name: 'Check file' })).toBeDisabled();
  await chooseFile(page, 2);
  await page.getByRole('button', { name: 'Add 2 students' }).click();
  await expect(page.getByRole('dialog', { name: 'Upload summary' })).toBeVisible();
  const sent = api.sent(IMPORT);
  expect(sent.map((b) => b.commit)).toEqual([false, true]);
  expect(sent[1]).toMatchObject({ fileName: 'students.csv', invite: true, defaultLevel: 'shs' });
  expect(sent[1].rows).toHaveLength(2);
});

test('approved: a failed check goes back to the file and says so', async ({ page }) => {
  await mockInstitution(page, { [IMPORT]: REFUSED });
  await page.goto('/institution/students?modal=upload');
  await expect(page.getByRole('button', { name: 'Check file' })).toBeVisible({ timeout: 30_000 });
  await chooseFile(page, 2);
  await expect(page.getByRole('dialog').getByRole('alert')).not.toBeEmpty();
  await expect(page.getByRole('button', { name: 'Check file' })).toBeEnabled();
});

test('approved: many bad rows are fixed in the dialog and checked again', async ({ page }) => {
  let checks = 0;
  const api = await mockInstitution(page, {
    [IMPORT]: () => {
      checks += 1;
      if (checks > 1) return checked({ rows: 7, ready: 7, newAccounts: 7, byEmail: 7 });
      return checked({
        rows: 7,
        ready: 1,
        failing: 6,
        fixes: Array.from({ length: 6 }, (_, i) => ({
          row: i + 2,
          name: 'Ama Sample',
          field: 'email',
          problem: 'This email is not valid.',
          problems: ['This email is not valid.'],
        })),
      });
    },
  });
  await page.goto('/institution/students?modal=upload');
  await expect(page.getByRole('button', { name: 'Check file' })).toBeVisible({ timeout: 30_000 });
  await chooseFile(page, 7);
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Add 1 students' })).toBeEnabled();
  await dialog
    .locator('input[id^="fix-"]:not([readonly]):not([disabled])')
    .first()
    .fill('new@example.com');
  await dialog.getByRole('button', { name: 'Check again' }).click();
  await expect(dialog.getByRole('button', { name: 'Add 7 students' })).toBeVisible();
  expect(api.sent(IMPORT).map((b) => b.commit)).toEqual([false, false]);
  expect(JSON.stringify(api.sent(IMPORT)[1].rows)).toContain('new@example.com');
});

/* ---- validate, confirm, report ---- */

const ROWS = [
  ...STUDENTS.map((s, i) => ({
    row: i + 2,
    firstName: s.name.split(' ')[0],
    lastName: 'Sample',
    dob: '10/05/2004',
    dobDisplay: '10/05/2004',
    email: `s${i}@example.com`,
    phone: '0240000000',
    level: 'SHS',
    grade: 'SHS 2',
    isMinor: false,
    parentEmail: '',
    problems: [],
  })),
  {
    row: 5,
    firstName: 'Bad',
    lastName: 'Phone',
    dob: '10/05/2004',
    dobDisplay: '10/05/2004',
    email: 'bad@example.com',
    phone: '12345',
    level: 'SHS',
    grade: 'SHS 2',
    isMinor: false,
    parentEmail: '',
    problems: [{ check: 'phone', reason: 'Invalid phone: 12345' }],
  },
];
/** A checked file in this tab, the way the service stores it (its own buildReport makes the report). */
const seedChecked = async (page, over = {}) => {
  await page.goto(`${FLOW}/guidelines`);
  await page.evaluate(
    async ([rows, extra]) => {
      const { buildReport } = await import('/src/services/institutionBulk.js');
      const report = buildReport({ rows, fileName: 'students.csv' });
      sessionStorage.setItem(
        'th:institution-org',
        JSON.stringify({ id: 'org-test', name: 'Sample Test College', loggedIn: true })
      );
      sessionStorage.setItem(
        'th:institution-bulk',
        JSON.stringify({ fileName: 'students.csv', rows, report, ...extra })
      );
    },
    [ROWS, over]
  );
};

test('validate to report: only the good rows are sent, once', async ({ page }) => {
  const api = await mockInstitution(page, {
    [SUBMIT]: { success: true, bulkOperationId: 'op-1' },
    [STATUS]: {
      status: 'completed',
      totalItems: 3,
      processedItems: 3,
      successfulItems: 3,
      failedItems: 0,
      errors: [],
    },
  });
  await seedChecked(page);
  await page.goto(`${FLOW}/validate`);
  await page.getByRole('button', { name: /1 failed row/i }).click({ timeout: 30_000 });
  await expect(page.getByText(/invalid phone: 12345/i).first()).toBeVisible();
  await page.getByRole('button', { name: /proceed with 3 valid rows/i }).click();
  await page.waitForURL(`**${FLOW}/confirm`);
  await page.getByTestId('submit-bulk').click();
  await page.waitForURL(`**${FLOW}/report`);
  await page.getByRole('button', { name: /view upload report/i }).click();
  await expect(page.getByText(/3 students are/i)).toBeVisible();
  expect(api.sent(SUBMIT)).toHaveLength(1);
  const sent = JSON.stringify(api.sent(SUBMIT)[0]);
  expect(sent).toContain('s0@example.com');
  expect(sent).not.toContain('bad@example.com');
});

test('confirm: a refused upload says so and can be sent again', async ({ page }) => {
  await mockInstitution(page, { [SUBMIT]: REFUSED });
  await seedChecked(page);
  await page.goto(`${FLOW}/confirm`);
  await page.getByTestId('submit-bulk').click({ timeout: 30_000 });
  await expect(page.getByTestId('api-error')).toBeVisible();
  await expect(page.getByTestId('submit-bulk')).toBeEnabled();
  await expect(page).toHaveURL(new RegExp(`${FLOW}/confirm$`));
});

test('validate without a checked file starts at the upload', async ({ page }) => {
  await mockInstitution(page);
  await page.goto(`${FLOW}/validate`);
  await page.waitForURL(/\/institution\/students\?modal=upload/, { timeout: 30_000 });
});
