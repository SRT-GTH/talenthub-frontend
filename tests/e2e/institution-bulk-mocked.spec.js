/**
 * School (institution) sign-up and class-list upload with made-up data: the consent boxes, the email code, registration, the accreditation rule in
 * front of the upload, the upload dialog (problems by type, the failed-rows file, fixing rows in place), the old /onboarding/institution addresses and
 * every link to the sign-up. mockInstitution() answers every /api request, so nothing reaches the staging backend. The live versions are
 * institution-register.spec.js and institution-bulk.spec.js (they create real records).
 *
 *   E2E_PORT=5215 npx playwright test institution-bulk-mocked --project=chromium
 */
import { test, expect } from '@playwright/test';
import { mockInstitution, meFor, fail } from './helpers/institutionMock.js';
import {
  downloadText,
  fillContact,
  fillInstitution,
  tickConsents,
  typeCode,
} from './helpers/institution.js';

test.use({ viewport: { width: 1440, height: 1000 } });

const OLD = '/onboarding/institution';
const SIGN_UP = '/institution/sign-up';
const UPLOAD = '/institution/students?modal=upload';
const CHECK = 'POST /institution-signup/check';
const SEND = 'POST /auth/contact-verification/send';
const VERIFY = 'POST /auth/contact-verification/verify';
const REGISTER = 'POST /auth/register-organization-with-contact';
const IMPORT = 'POST /institution/students/import';
const REFUSED = fail(422, 'NOT_POSSIBLE', 'The test backend refused this.');
const SIGN_UP_OK = {
  [CHECK]: { taken: null },
  [SEND]: { challengeToken: 'c', maskedEmail: 'r•••@example.com' },
  [VERIFY]: { verificationToken: 'v' },
  [REGISTER]: { organization: { id: 'org-test' }, session: { accessToken: 'x.y.z', user: {} } },
  'GET /institution/me': meFor('none'),
};
const SCHOOL = {
  name: 'Sample Test College',
  short: 'STC',
  gesNumber: 'GES/AR/SHS/0001',
  contactName: 'Test Registrar',
  title: 'Registrar',
  email: 'registrar@example.com',
  phone: '240000000',
};
const toStep4 = async (page) => {
  await page.goto(SIGN_UP);
  await fillInstitution(page, SCHOOL);
  await expect(page.getByRole('heading', { name: 'Confirm your email.' })).toBeVisible();
};
const send = (page) => page.getByRole('button', { name: 'Send verification code' });
const verify = (page) => page.getByRole('button', { name: 'Verify & Continue' });
const noSideScroll = async (page) =>
  expect(
    await page.evaluate(() => {
      const box = document.querySelector('[data-share-dialog]') || document.documentElement;
      return box.scrollWidth - box.clientWidth;
    })
  ).toBeLessThanOrEqual(1);

/* ---- sign-up ---- */

test('the institution step stays inert until it is filled in', async ({ page }) => {
  const api = await mockInstitution(page, SIGN_UP_OK, { signedIn: false });
  await page.goto(SIGN_UP);
  const go = page.getByRole('button', { name: 'Continue to verification' });
  await expect(go).toHaveAttribute('aria-disabled', 'true', { timeout: 30_000 });
  await go.click({ force: true });
  await expect(page).toHaveURL(new RegExp(`${SIGN_UP}$`));
  expect(api.calls).toEqual([]);
  await expect(page.getByRole('link', { name: 'Log In', exact: true })).toHaveAttribute(
    'href',
    '/login'
  );
});

test('no code is sent until all three boxes are really ticked', async ({ page }) => {
  const api = await mockInstitution(page, SIGN_UP_OK, { signedIn: false });
  await toStep4(page);
  await fillContact(page, SCHOOL);
  const boxes = page.getByRole('checkbox');
  await expect(boxes).toHaveCount(3);
  for (let i = 0; i < 3; i += 1) await expect(boxes.nth(i)).not.toBeChecked();
  await expect(page.getByRole('link', { name: /privacy policy/i })).toHaveAttribute(
    'href',
    '/privacy'
  );
  await expect(page.locator('main')).not.toContainText(/terms/i);

  await send(page).click();
  await expect(page.getByText('Tick this box to continue.')).toHaveCount(3);
  await expect(boxes.first()).toBeFocused();
  for (let leave = 0; leave < 3; leave += 1) {
    for (let i = 0; i < 3; i += 1) await boxes.nth(i).setChecked(i !== leave, { force: true });
    await send(page).click();
    await expect(page.getByText('Tick this box to continue.')).toHaveCount(1);
  }
  expect(api.sent(SEND)).toEqual([]);
  expect(api.sent(REGISTER)).toEqual([]);
});

test('sign-up: registers with the times the boxes were ticked, and no terms', async ({ page }) => {
  const api = await mockInstitution(page, SIGN_UP_OK, { signedIn: false });
  await toStep4(page);
  await fillContact(page, SCHOOL);
  const before = Date.now();
  await tickConsents(page);
  const after = Date.now();
  await send(page).click();
  await expect(page.getByText('5 attempts remaining')).toBeVisible();
  await expect(page.getByText(/^1[45]:\d\d$/)).toBeVisible();
  await page.waitForTimeout(1200);
  await typeCode(page);
  await verify(page).click();
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: 'Email verified' })
  ).toBeVisible();

  const [{ orgPayload, contactUser, contactVerificationToken }] = api.sent(REGISTER);
  expect(contactVerificationToken).toBe('v');
  expect(orgPayload.slug).toMatch(/^stc-[a-z0-9]{4}$/);
  expect(orgPayload.uid).toBe(orgPayload.slug);
  expect(contactUser).toMatchObject({
    email: SCHOOL.email,
    firstName: 'Test',
    lastName: 'Registrar',
    phoneNumber: '+233240000000',
    roleAtOrganization: 'Registrar',
  });
  const meta = orgPayload.metadata;
  for (const k of ['privacyAcceptedAt', 'dataProcessingAcceptedAt', 'authorisationConfirmedAt']) {
    expect(Date.parse(meta[k]), k).toBeGreaterThanOrEqual(before);
    expect(Date.parse(meta[k]), k).toBeLessThanOrEqual(after);
  }
  expect(meta).not.toHaveProperty('termsAcceptedAt');
  expect(meta).not.toHaveProperty('termsVersion');

  await page.getByRole('dialog').getByRole('button').last().click();
  await page.waitForURL(/\/institution\/accreditation$/);
});

test('a wrong code is refused until it is changed, and a taken email is explained', async ({
  page,
}) => {
  let tries = 0;
  const api = await mockInstitution(
    page,
    {
      ...SIGN_UP_OK,
      [VERIFY]: () => {
        tries += 1;
        return tries === 1 ? fail(400, 'OTP_INVALID', 'Wrong code') : { verificationToken: 'v' };
      },
      [REGISTER]: fail(409, 'USER_EXISTS', 'User with this email already exists'),
    },
    { signedIn: false }
  );
  await toStep4(page);
  await fillContact(page, SCHOOL);
  await tickConsents(page);
  await send(page).click();
  await typeCode(page);
  await verify(page).click();
  await expect(page.getByText('4 attempts remaining')).toBeVisible();
  await expect(verify(page)).toBeDisabled();
  expect(api.sent(REGISTER)).toEqual([]);
  await page.getByLabel('Digit 6 of 6').click();
  await page.keyboard.type('7');
  await verify(page).click();
  await expect(page.getByText(/an account already uses this email/i)).toBeVisible();
});

test("a new code for another email drops the first email's proof", async ({ page }) => {
  let n = 0;
  const api = await mockInstitution(
    page,
    {
      ...SIGN_UP_OK,
      [VERIFY]: () => ({ verificationToken: `v${(n += 1)}` }),
      [REGISTER]: () => (n === 1 ? REFUSED : SIGN_UP_OK[REGISTER]),
    },
    { signedIn: false }
  );
  await toStep4(page);
  await fillContact(page, SCHOOL);
  await tickConsents(page);
  await send(page).click();
  await typeCode(page);
  await verify(page).click();
  await expect(page.getByText('The test backend refused this.')).toBeVisible();
  await page.getByRole('button', { name: 'Change email' }).click();
  await page.getByLabel(/work email/i).fill('head@example.com');
  await send(page).click();
  await typeCode(page);
  await verify(page).click();
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: 'Email verified' })
  ).toBeVisible();
  expect(api.sent(REGISTER).map((b) => b.contactVerificationToken)).toEqual(['v1', 'v2']);
});

/* ---- not accredited yet ---- */

test('no documents yet: explains why the upload waits, and the template can be downloaded', async ({
  page,
}) => {
  const api = await mockInstitution(page, { 'GET /institution/me': meFor('none') });
  await page.goto(UPLOAD);
  await page.waitForURL(/\/institution\/accreditation$/, { timeout: 30_000 });
  await expect(page.getByText('Send your accreditation documents first')).toBeVisible();
  await expect(
    page.getByText(/uploading your class list opens once your institution is approved/i)
  ).toBeVisible();
  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download the template' }).click();
  const file = await saved;
  expect(file.suggestedFilename()).toBe('GTH_Student_Upload_Template.csv');
  expect((await downloadText(file)).split('\n')[0]).toBe(
    'First Name,Last Name,Date of Birth,Email,Phone,Level,Grade'
  );
  expect(api.calls).toEqual([]);
});

test('documents under review: says the check is still going', async ({ page }) => {
  await mockInstitution(page, { 'GET /institution/me': meFor('under-review') });
  await page.goto(UPLOAD);
  await page.waitForURL(/\/institution\/accreditation\/status$/, { timeout: 30_000 });
  await expect(page.getByText('We are still checking your documents')).toBeVisible();
  await expect(page.getByText(/uploading your class list opens as soon as/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download the template' })).toBeVisible();
});

test('another page keeps its own name and gets no template download', async ({ page }) => {
  await mockInstitution(page, { 'GET /institution/me': meFor('none') });
  await page.goto('/institution/records');
  await expect(page.getByText(/^records opens once your institution is approved/i)).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole('button', { name: 'Download the template' })).toHaveCount(0);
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
  await page.goto(`${OLD}/template`);
  await page.waitForURL(/\/institution\/students\?modal=upload/, { timeout: 30_000 });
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

test('approved: a refused add says so and can be sent again', async ({ page }) => {
  let adds = 0;
  const api = await mockInstitution(page, {
    [IMPORT]: (body) => {
      if (!body.commit) return checked();
      adds += 1;
      return adds === 1
        ? REFUSED
        : {
            imported: 2,
            importId: 'i',
            result: { id: 'i', status: 'done', counts: { added: 2 }, rows: [] },
          };
    },
  });
  await page.goto(UPLOAD);
  await chooseFile(page, 2);
  const add = page.getByRole('button', { name: 'Add 2 students' });
  await add.click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('refused');
  await add.click();
  await expect(page.getByRole('dialog', { name: 'Upload summary' })).toBeVisible();
  expect(api.sent(IMPORT).map((b) => b.commit)).toEqual([false, true, true]);
});

test('a review address without a checked file starts at the file', async ({ page }) => {
  await mockInstitution(page);
  await page.goto(`${UPLOAD}&state=review`);
  await expect(page.getByRole('dialog', { name: 'Upload a class list' })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page).not.toHaveURL(/state=/);
});

/* ---- problems by type, the failed-rows file, fixing in place ---- */

const HEAD = 'Surname,Given Name,Date of Birth,Email,Mobile,Boarding';
const upload = async (page, lines) => {
  await page.getByTestId('roster-csv-input').setInputFiles({
    name: 'students.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from([HEAD, ...lines].join('\n')),
  });
  await page.getByRole('button', { name: 'Check file' }).click();
};
const bad = (row, ...problems) => ({ row, student: 'x', problems, problem: problems.join('; ') });
const NEW_TEXT = 'A rule the page has never heard of';

for (const [stage, failing] of [
  ['review', 3],
  ['errors', 7],
]) {
  test(`${stage}: problems by type, and the failed rows go round unchanged`, async ({ page }) => {
    const fixes = [
      bad(2, 'Email “no” isn’t valid', NEW_TEXT),
      ...Array.from({ length: failing - 1 }, (_, i) =>
        bad(i + 3, 'Phone “1” isn’t a valid number')
      ),
    ];
    const api = await mockInstitution(page, {
      [IMPORT]: () => checked({ rows: failing + 1, ready: 1, failing, fixes }),
    });
    await page.goto(UPLOAD);
    await upload(page, [
      'Sample,=1+1,10/05/2004,no,+233241234567,Yes',
      ...Array.from(
        { length: failing - 1 },
        (_, i) => `Sample,Ama,10/05/2004,a${i}@example.com,1,No`
      ),
      'Good,Kofi,10/05/2004,k@example.com,,No',
    ]);
    const what = page.getByRole('region', { name: 'What to fix' });
    const items = what.getByRole('listitem');
    await expect(items).toHaveCount(3);
    await expect(items.nth(0)).toContainText(`Phone number not valid${failing - 1} rows`);
    await expect(items.nth(0)).toContainText('024 123 4567');
    await expect(items.nth(1)).toContainText('Email not valid1 row');
    await expect(items.nth(2)).toContainText('Other problems1 row');
    await expect(items.nth(2)).toContainText(NEW_TEXT);
    await expect(what).toContainText('counted under each');

    const saved = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download failed rows' }).click();
    const file = await saved;
    expect(file.suggestedFilename()).toBe('students_failed-rows.csv');
    const text = await downloadText(file);
    const lines = text.trim().split('\r\n');
    expect(lines).toHaveLength(failing + 1);
    expect(lines[0]).toBe(
      '"First Name","Last Name","Date of Birth","Email","Phone","Level","Grade","Boarding","Problems"'
    );
    expect(lines[1]).toBe(
      `"'=1+1","Sample","10/05/2004","no","'+233241234567","SHS","SHS 1","Yes","Email “no” isn’t valid; ${NEW_TEXT}"`
    );

    // the same file goes back in, untouched
    await page
      .getByRole('button', { name: stage === 'review' ? 'Fix the file' : 'Re-upload' })
      .click();
    await page.getByTestId('roster-csv-input').setInputFiles({
      name: file.suggestedFilename(),
      mimeType: 'text/csv',
      buffer: Buffer.from(`\uFEFF${text}`),
    });
    await page.getByRole('button', { name: 'Check file' }).click();
    await expect(what).toBeVisible();
    const [first, second] = api.sent(IMPORT);
    expect(second.rows).toEqual(
      first.rows.slice(0, failing).map((r) => ({ ...r, level: 'SHS', grade: 'SHS 1' }))
    );
    expect(second.rows[0]).toMatchObject({ firstName: '=1+1', phone: '+233241234567' });
  });
}

test('errors: a missing contact and an incomplete name are really fixed in place', async ({
  page,
}) => {
  const one = (row, field, problem) => ({ ...bad(row, problem), field });
  let checks = 0;
  const api = await mockInstitution(page, {
    [IMPORT]: () => {
      checks += 1;
      if (checks > 1) return checked({ rows: 6, ready: 6 });
      return checked({
        rows: 6,
        ready: 0,
        failing: 6,
        fixes: [
          one(2, 'contact', 'Add an email or a phone number'),
          one(3, 'name', 'Add the student’s first and last name'),
          ...[4, 5, 6, 7].map((r) => one(r, 'contact', 'Add an email or a phone number')),
        ],
      });
    },
  });
  await page.goto(UPLOAD);
  await upload(page, [
    'Sample,Ama,10/05/2004,,,',
    ',Kofi,10/05/2004,k@example.com,,',
    ...Array.from({ length: 4 }, () => 'Sample,Esi,10/05/2004,,,'),
  ]);
  const d = page.getByRole('dialog');
  await d.getByLabel('Row 2 · Email or phone').fill('0241234567');
  await d.getByLabel('Row 3 · Full name').fill('Kofi Sample');
  await d.getByLabel('Row 4 · Email or phone').fill('esi@example.com');
  await d.getByRole('button', { name: 'Check again' }).click();
  await expect(d.getByRole('button', { name: 'Add 6 students' })).toBeVisible();
  const { rows } = api.sent(IMPORT)[1];
  expect(rows[0].phone).toBe('0241234567');
  expect(rows[1]).toMatchObject({ firstName: 'Kofi', lastName: 'Sample' });
  expect(rows[2].email).toBe('esi@example.com');
});

for (const width of [320, 375, 390, 768, 1280, 1440]) {
  test(`layout at ${width}: sign-up boxes and both upload stages fit`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    let failing = 3;
    await mockInstitution(page, {
      ...SIGN_UP_OK,
      'GET /institution/me': meFor('approved'),
      [IMPORT]: () =>
        checked({
          rows: 20,
          ready: 20 - failing,
          failing,
          fixes: Array.from({ length: failing }, (_, i) =>
            bad(i + 2, i ? 'Phone “1” isn’t a valid number' : 'Email “no” isn’t valid', NEW_TEXT)
          ),
        }),
    });
    const shot = async (name) => {
      await noSideScroll(page);
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/${name}-${width}.png`,
          fullPage: true,
        });
    };
    await toStep4(page);
    await send(page).click();
    await expect(page.getByText('Tick this box to continue.')).toHaveCount(3);
    await shot('sign-up');
    for (const [name, n] of [
      ['review', 3],
      ['errors', 14],
    ]) {
      failing = n;
      await page.goto(UPLOAD);
      await upload(
        page,
        Array.from({ length: 20 }, () => 'Sample,Ama,10/05/2004,no,1,')
      );
      await expect(page.getByRole('region', { name: 'What to fix' })).toBeVisible();
      const link = page.getByRole('button', { name: 'Download failed rows' });
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      await shot(name);
    }
  });
}

/* ---- old addresses and every way in ---- */

const TO_SIGN_UP = ['', '/guidelines', '/your-institution', '/contact', '/activate', '/unknown'];
const TO_UPLOAD = ['/template-guide', '/template', '/upload', '/validate', '/confirm', '/report'];

test('old sign-up addresses open the new sign-up', async ({ page }) => {
  await mockInstitution(page, {}, { signedIn: false });
  for (const step of TO_SIGN_UP) {
    await page.goto(`${OLD}${step}`);
    await page.waitForURL(`**${SIGN_UP}`, { timeout: 30_000 });
    await expect(page.getByRole('form', { name: 'Institution sign-up' })).toBeVisible();
  }
});

test('old sign-up addresses take signed-in school staff to their portal', async ({ page }) => {
  await mockInstitution(page);
  await page.addInitScript(() =>
    localStorage.setItem(
      'th:user-profile',
      JSON.stringify({ id: 'i1', metadata: { isPrimaryContact: true } })
    )
  );
  for (const step of TO_SIGN_UP) {
    await page.goto(`${OLD}${step}`);
    await page.waitForURL(/\/institution\/?$/, { timeout: 30_000 });
  }
});

test('old upload addresses open the class-list dialog', async ({ page }) => {
  await mockInstitution(page);
  for (const step of TO_UPLOAD) {
    await page.goto(`${OLD}${step}`);
    await page.waitForURL(`**${UPLOAD}`, { timeout: 30_000 });
    await expect(page.getByRole('dialog', { name: 'Upload a class list' })).toBeVisible();
  }
});

test('an old upload address asks a signed-out visitor to log in first', async ({ page }) => {
  await mockInstitution(
    page,
    { 'GET /institution/me': fail(401, 'UNAUTHORIZED', 'Sign in') },
    { signedIn: false }
  );
  await page.addInitScript(() => localStorage.removeItem('gth:demo'));
  await page.goto(`${OLD}/upload`);
  await page.waitForURL(/\/login/, { timeout: 30_000 });
});

test('the demo navigator and the role routes lead to the new sign-up', async ({ page }) => {
  await mockInstitution(page, {}, { signedIn: false });
  await page.addInitScript(() => localStorage.removeItem('gth:hide-demo'));
  await page.goto('/onboarding/talent/welcome');
  await page.getByRole('button', { name: 'institution', exact: true }).click();
  await page.waitForURL(`**${SIGN_UP}`, { timeout: 30_000 });
  const routes = await page.evaluate(async () => {
    const m = await import('/src/constants/authRoutes.js');
    return [m.AUTH_ROUTES.institution.signUp, m.getNavAuthCta('/institution/sign-up')];
  });
  expect(routes).toEqual([SIGN_UP, { label: 'Log In', to: '/login', mode: 'signup' }]);
});
