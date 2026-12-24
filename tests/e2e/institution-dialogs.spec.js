/**
 * The institution portal's dialogs with made-up data: open, cancel, save with the right request, a failed save, and controls that are
 * not available saying why. mockInstitution() answers every /api request, so nothing reaches the staging backend.
 *
 *   E2E_PORT=5173 npx playwright test institution-dialogs --project=chromium
 */
import { test, expect } from '@playwright/test';
import {
  mockInstitution,
  fail,
  CREDENTIAL,
  STUDENTS,
  DEFAULTS,
} from './helpers/institutionMock.js';

test.use({ viewport: { width: 1440, height: 1000 } });

const dialog = (page) => page.getByRole('dialog').or(page.getByRole('alertdialog'));
const button = (page, name) => dialog(page).getByRole('button', { name });
const nextStep = (page, name) => button(page, name).click();

const open = async (page, path, answers) => {
  const api = await mockInstitution(page, answers);
  await page.goto(path);
  await expect(dialog(page)).toBeVisible({ timeout: 30_000 });
  return api;
};

/** Cancel closes the dialog and asks the backend for nothing. */
const cancels = async (page, api, name = 'Cancel') => {
  await button(page, name).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(api.calls).toEqual([]);
};

const REFUSED = fail(422, 'NOT_POSSIBLE', 'The test backend refused this.');

test.describe('credentials', () => {
  const BULK = '/institution/credentials/new?mode=class';
  const POST_BULK = 'POST /institution/credentials/bulk';
  const fillBulk = async (page) => {
    await dialog(page)
      .getByLabel(/title on the certificate/i)
      .fill('Sample class of 2026');
    await nextStep(page, 'Review');
    await expect(dialog(page).getByText('Sample class of 2026')).toBeVisible();
  };

  test('bulk issue: cancel sends nothing', async ({ page }) => {
    const api = await open(page, BULK);
    await cancels(page, api);
    await expect(page).toHaveURL(/\/institution\/credentials$/);
  });

  test('bulk issue: reviews first, then sends the class once', async ({ page }) => {
    const api = await open(page, BULK, { [POST_BULK]: { issued: 3, linked: 1 } });
    await fillBulk(page);
    expect(api.calls).toEqual([]);
    await nextStep(page, 'Issue 3 certificates');
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.getByText('Issued 3 certificates · 1 on GTH now').first()).toBeVisible();
    expect(api.sent(POST_BULK)).toHaveLength(1);
    expect(api.sent(POST_BULK)[0]).toMatchObject({
      form: '3',
      title: 'Sample class of 2026',
      type: 'Certificate of completion',
      kind: 'completion',
      signedBy: 'Test Registrar, Admin',
    });
  });

  test('bulk issue: a failed save says so inside the dialog', async ({ page }) => {
    await open(page, BULK, { [POST_BULK]: REFUSED });
    await fillBulk(page);
    await nextStep(page, 'Issue 3 certificates');
    await expect(dialog(page).getByRole('alert')).not.toBeEmpty();
    await expect(button(page, 'Issue 3 certificates')).toBeEnabled();
  });

  const CORRECT = '/institution/credentials/cred-1?modal=corrected';
  const POST_CORRECT = 'POST /institution/credentials/cred-1/correct';
  const fixName = async (page) => {
    await dialog(page)
      .getByLabel(/student name/i)
      .fill('Ama Samples');
    await dialog(page).locator('button[type="submit"]').click();
    await expect(dialog(page).getByText('Ama Samples')).toBeVisible();
    await dialog(page).locator('button[type="submit"]').click();
  };

  test('corrected copy: sends only the changed field', async ({ page }) => {
    const api = await open(page, CORRECT, {
      [POST_CORRECT]: { ...CREDENTIAL, student: 'Ama Samples', version: 2, corrected: true },
    });
    await fixName(page);
    await expect(page.getByText(/corrected copy issued/i).first()).toBeVisible();
    expect(api.sent(POST_CORRECT)).toEqual([{ studentName: 'Ama Samples' }]);
  });

  test('corrected copy: a failed save keeps the dialog and says so', async ({ page }) => {
    await open(page, CORRECT, { [POST_CORRECT]: REFUSED });
    await fixName(page);
    await expect(dialog(page).getByRole('alert')).not.toBeEmpty();
  });

  const REVOKE = '/institution/credentials/cred-1?modal=revoke';
  const POST_REVOKE = 'POST /institution/credentials/cred-1/revoke';

  test('revoke: needs a reason, then sends it', async ({ page }) => {
    const api = await open(page, REVOKE, {
      [POST_REVOKE]: { ...CREDENTIAL, status: 'revoking' },
    });
    await nextStep(page, 'Revoke credential');
    await expect(dialog(page)).toBeVisible();
    expect(api.calls).toEqual([]);
    await dialog(page)
      .getByLabel(/reason/i)
      .fill('Issued to the wrong student');
    await nextStep(page, 'Revoke credential');
    await expect(dialog(page)).toHaveCount(0);
    expect(api.sent(POST_REVOKE)).toEqual([{ reason: 'Issued to the wrong student' }]);
  });

  test('revoke: a failed save keeps the reason', async ({ page }) => {
    await open(page, REVOKE, { [POST_REVOKE]: REFUSED });
    await dialog(page)
      .getByLabel(/reason/i)
      .fill('Issued to the wrong student');
    await nextStep(page, 'Revoke credential');
    await expect(dialog(page).getByRole('alert')).not.toBeEmpty();
    await expect(dialog(page).getByLabel(/reason/i)).toHaveValue('Issued to the wrong student');
  });

  test('revoke: Escape closes it and sends nothing', async ({ page }) => {
    const api = await open(page, REVOKE);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    expect(api.calls).toEqual([]);
  });
});

test.describe('class outcomes download', () => {
  const PATH = '/institution/progress/class-outcomes?modal=download';
  const EXPORT = 'POST /institution/progress/outcomes/export';

  test('alumni stories are unavailable and say why', async ({ page }) => {
    const api = await open(page, PATH);
    await expect(dialog(page).getByText('Alumni stories')).toBeVisible();
    await expect(dialog(page).getByText(/none are collected on gth yet/i)).toBeVisible();
    await expect(dialog(page).getByRole('checkbox', { name: /alumni stories/i })).toHaveCount(0);
    await cancels(page, api);
  });

  test('CSV: exports what was picked', async ({ page }) => {
    const api = await open(page, PATH, {
      [EXPORT]: {
        fileName: 'class-outcomes.csv',
        mime: 'text/csv',
        content: Buffer.from('a,b').toString('base64'),
      },
    });
    await dialog(page).getByRole('radio', { name: /csv/i }).click();
    const file = page.waitForEvent('download');
    await dialog(page)
      .getByRole('button', { name: /^(download|export)/i })
      .click();
    expect((await file).suggestedFilename()).toBe('class-outcomes.csv');
    expect(api.sent(EXPORT)).toHaveLength(1);
    expect(api.sent(EXPORT)[0]).toMatchObject({ period: 'year', readiness: true, names: false });
  });

  test('CSV: a failed export says so and can be tried again', async ({ page }) => {
    await open(page, PATH, { [EXPORT]: REFUSED });
    await dialog(page).getByRole('radio', { name: /csv/i }).click();
    const go = dialog(page).getByRole('button', { name: /^(download|export)/i });
    await go.click();
    await expect(dialog(page).getByText(/that didn’t work/i)).toBeVisible();
    await expect(go).toBeEnabled();
  });
});

test.describe('flag for coaching', () => {
  const DETAIL = {
    ...STUDENTS[0],
    status: 'on-track',
    first: 'Ama',
    formLabel: 'SHS 3',
    stream: 'General Science',
    meta: 'General Science',
    activity: 'Active today',
    skills: '0 skills',
    applications: 1,
    flag: null,
    school: 'Sample Test College',
    town: 'Sampletown',
    visible: true,
    hiddenReason: null,
    joinedAt: '2026-12-01T09:00:00.000Z',
    classAverage: 40,
    classSize: 3,
    evidence: [],
    profile: {
      completion: 40,
      about: '',
      goals: [],
      languages: [],
      location: '',
      interests: [],
      skills: [],
      experience: [],
      portfolio: [],
      certifications: 0,
    },
    stats: {
      skills: 0,
      evidence: 0,
      games: 0,
      gamesPassed: 0,
      applications: 1,
      placed: 0,
      activeDays30: 1,
      lastActive: '2026-12-20T09:00:00.000Z',
      inactiveDays: 1,
    },
  };
  const PATH = '/institution/progress/students/st-1?modal=flag';
  const GET = 'GET /institution/progress/students/st-1';
  const FLAG = 'POST /institution/progress/students/st-1/flag';

  test('cancel leaves the student unflagged', async ({ page }) => {
    const api = await open(page, PATH, { [GET]: DETAIL });
    await cancels(page, api);
  });

  test('confirm flags the student', async ({ page }) => {
    const api = await open(page, PATH, { [GET]: DETAIL, [FLAG]: { ok: true } });
    await nextStep(page, 'Flag for coaching');
    await expect(page.getByText('Ama is flagged for coaching.')).toBeVisible();
    expect(api.sent(FLAG)).toHaveLength(1);
  });

  test('a failed flag says so', async ({ page }) => {
    await open(page, PATH, { [GET]: DETAIL, [FLAG]: REFUSED });
    await nextStep(page, 'Flag for coaching');
    await expect(page.getByText(/that didn’t work/i)).toBeVisible();
  });
});

test.describe('records', () => {
  const RECORD = {
    id: 'rec-1',
    rosterId: 'st-1',
    student: 'Ama Sample',
    initials: 'AS',
    status: 'pending',
    kind: 'certificate',
    kindLabel: 'Certificate',
    title: 'Sample coding certificate',
    summary: 'Sample coding certificate',
    submittedOn: '18 Dec',
    askedOn: null,
    decidedOn: null,
    waitingDays: 4,
    file: null,
    profile: null,
    checks: [],
    others: [],
    history: [],
  };
  const GET = { 'GET /institution/records/rec-1': RECORD };
  const REJECT = 'POST /institution/records/rec-1/reject';
  const ASK = 'POST /institution/records/rec-1/ask';

  test('reject: cancel sends nothing', async ({ page }) => {
    const api = await open(page, '/institution/records/rec-1?modal=reject', GET);
    await cancels(page, api);
  });

  test('reject: sends the reason and the note', async ({ page }) => {
    const api = await open(page, '/institution/records/rec-1?modal=reject', {
      ...GET,
      [REJECT]: { ...RECORD, status: 'rejected' },
    });
    await dialog(page)
      .getByLabel(/^reason/i)
      .selectOption({ label: 'The file can’t be read' });
    await dialog(page)
      .getByLabel(/note to ama/i)
      .fill('Scan it again');
    await nextStep(page, 'Reject record');
    await page.waitForURL(/\/institution\/records$/);
    expect(api.sent(REJECT)).toEqual([{ reason: 'The file can’t be read', note: 'Scan it again' }]);
  });

  test('reject: a failed save keeps the dialog and the note', async ({ page }) => {
    await open(page, '/institution/records/rec-1?modal=reject', { ...GET, [REJECT]: REFUSED });
    await dialog(page)
      .getByLabel(/note to ama/i)
      .fill('Scan it again');
    await nextStep(page, 'Reject record');
    await expect(dialog(page).getByRole('alert')).not.toBeEmpty();
    await expect(dialog(page).getByLabel(/note to ama/i)).toHaveValue('Scan it again');
  });

  test('ask: needs a question, then sends it', async ({ page }) => {
    const api = await open(page, '/institution/records/rec-1?modal=ask', {
      ...GET,
      [ASK]: { ...RECORD, status: 'needs-info' },
    });
    await nextStep(page, 'Send question');
    await expect(dialog(page)).toBeVisible();
    expect(api.calls).toEqual([]);
    await dialog(page).getByRole('textbox').fill('Please send page two');
    await nextStep(page, 'Send question');
    await page.waitForURL(/\/institution\/records$/);
    expect(api.sent(ASK)).toEqual([{ note: 'Please send page two' }]);
  });
});

test.describe('roster', () => {
  const at = (q) => `/institution/students?modal=${q}`;
  const TRANSFER = 'POST /institution/students/st-2/transfer';
  const REMOVE = 'POST /institution/students/st-2/remove';
  const CONSENT = 'POST /institution/students/consent';
  const IMPORT = 'POST /institution/students/import';

  test('transfer: needs a school, then sends the request', async ({ page }) => {
    const api = await open(page, at('transfer&student=st-2'), {
      [TRANSFER]: { transfer: { to: 'Another Sample SHS' } },
    });
    await nextStep(page, 'Send transfer request');
    await expect(dialog(page).getByText(/enter the name of the school/i)).toBeVisible();
    expect(api.calls).toEqual([]);
    await dialog(page)
      .getByLabel(/moving to/i)
      .fill('Another Sample SHS');
    await dialog(page).getByLabel(/note/i).fill('Family moved');
    await nextStep(page, 'Send transfer request');
    await expect(dialog(page)).toHaveCount(0);
    expect(api.sent(TRANSFER)).toEqual([{ to: 'Another Sample SHS', note: 'Family moved' }]);
  });

  test('transfer: a failed request keeps the dialog', async ({ page }) => {
    await open(page, at('transfer&student=st-2'), { [TRANSFER]: REFUSED });
    await dialog(page)
      .getByLabel(/moving to/i)
      .fill('Another Sample SHS');
    await nextStep(page, 'Send transfer request');
    await expect(dialog(page).getByLabel(/moving to/i)).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog(page).getByLabel(/moving to/i)).toHaveValue('Another Sample SHS');
  });

  test('remove: cancel keeps the student', async ({ page }) => {
    const api = await open(page, at('remove&student=st-2'));
    await cancels(page, api);
    await expect(page.getByText('Kofi Sample').first()).toBeVisible();
  });

  test('remove: confirm removes the one student', async ({ page }) => {
    const api = await open(page, at('remove&student=st-2'), { [REMOVE]: { ok: true } });
    await nextStep(page, 'Remove student');
    await expect(page.getByText('Kofi Sample was removed from your roster.')).toBeVisible();
    expect(api.sent(REMOVE)).toHaveLength(1);
  });

  test('remove: a failed removal says so', async ({ page }) => {
    await open(page, at('remove&student=st-2'), { [REMOVE]: REFUSED });
    await nextStep(page, 'Remove student');
    await expect(dialog(page).getByRole('alert')).not.toBeEmpty();
  });

  test('guardian notices: sends to the under-18s who can be reached', async ({ page }) => {
    const api = await open(page, at('consent'), { [CONSENT]: { sent: 1 } });
    await nextStep(page, 'Send 1 notice');
    await expect(page.getByText('1 guardian notice was sent.')).toBeVisible();
    expect(api.sent(CONSENT)).toEqual([{ ids: ['st-3'] }]);
  });

  test('guardian notices: nobody to tell leaves the button unavailable and says so', async ({
    page,
  }) => {
    const api = await open(page, at('consent'), {
      'GET /institution/students': {
        ...DEFAULTS['GET /institution/students'],
        items: STUDENTS.slice(0, 2),
      },
    });
    await expect(button(page, 'Nothing to send')).toBeDisabled();
    await expect(dialog(page).getByText('No students under 18 are on your roster.')).toBeVisible();
    await cancels(page, api, 'Not now');
  });

  const fillStudent = async (page) => {
    await dialog(page)
      .getByLabel(/full name/i)
      .fill('Yaw Sample');
    await dialog(page).locator('[data-field="gender"] button').first().click();
    await page.getByRole('option', { name: 'Male', exact: true }).click();
    await dialog(page)
      .getByLabel(/date of birth/i)
      .fill('10 / 05 / 2004');
    await dialog(page)
      .getByLabel(/student email/i)
      .fill('yaw@example.com');
  };

  test('add a student: checks first, then adds', async ({ page }) => {
    const api = await open(page, at('add-student'), {
      [IMPORT]: (body) =>
        body.commit
          ? { imported: 1, importId: 'imp-1', status: 'done' }
          : { rows: 1, ready: 1, newAccounts: 1, byEmail: 1, fixes: [], skipped: [] },
    });
    await fillStudent(page);
    await nextStep(page, 'Add student');
    await expect(page.getByText(/yaw sample was added to your roster/i)).toBeVisible();
    const sent = api.sent(IMPORT);
    expect(sent.map((b) => b.commit)).toEqual([false, true]);
    expect(sent[1].rows).toHaveLength(1);
    expect(sent[1].rows[0]).toMatchObject({
      firstName: 'Yaw',
      lastName: 'Sample',
      email: 'yaw@example.com',
      level: 'shs',
    });
  });

  test('add a student: an empty form is explained and not sent', async ({ page }) => {
    const api = await open(page, at('add-student'));
    await nextStep(page, 'Add student');
    await expect(dialog(page).getByLabel(/full name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(api.calls).toEqual([]);
  });

  test('add a student: a refused row is not added', async ({ page }) => {
    const api = await open(page, at('add-student'), {
      [IMPORT]: {
        rows: 1,
        ready: 0,
        fixes: [],
        skipped: [{ row: 1, problem: 'This student is already on your roster.' }],
      },
    });
    await fillStudent(page);
    await nextStep(page, 'Add student');
    await expect(dialog(page).getByRole('alert').last()).toHaveText(
      'This student is already on your roster.'
    );
    expect(api.sent(IMPORT).map((b) => b.commit)).toEqual([false]);
  });
});

test.describe('new programme', () => {
  test('leaving the details step empty is not saved', async ({ page }) => {
    const api = await mockInstitution(page, {
      'GET /institution/programmes/options': { forms: [], programmes: [], templates: [] },
    });
    await page.goto('/institution/programmes/new');
    await expect(page.getByRole('button', { name: /next: who can apply/i })).toBeVisible({
      timeout: 30_000,
    });
    await page.getByRole('button', { name: /next: who can apply/i }).click();
    await expect(page.getByRole('button', { name: /next: who can apply/i })).toBeVisible();
    // the live audience count is a POST too, so look only for a created programme
    expect(api.sent('POST /institution/programmes')).toEqual([]);
  });
});
