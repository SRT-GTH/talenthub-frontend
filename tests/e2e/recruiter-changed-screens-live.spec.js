import { test, expect as baseExpect } from '@playwright/test';

/*
 * Signed-in recruiter, the screens changed after the Figma re-compare: the verification upload dialog (document rows come from
 * the company's real KYB documents), the feedback dialog, the invite dialog, the sidebar skeleton and the
 * onboarding shell. The demo-only specs draw sample data; here every GET is mocked in the backend's shapes and every write is blocked.
 */
// The first load of a lazy route on a cold dev server is slow: give every check room.
test.setTimeout(120_000);
const expect = baseExpect.configure({ timeout: 60_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 'r1', entityType: 'recruiter', entityId: 're1', exp: 4102444800 })}.x`;
const PROFILE = {
  id: 'r1',
  firstName: 'Test',
  lastName: 'Recruiter',
  entityType: 'recruiter',
  entities: [{ entityType: 'recruiter', entityId: 're1' }],
  roles: ['recruiter'],
};
const DATA = {
  '/recruiter/onboarding': {
    onboarding: {
      firstName: 'Test',
      lastName: 'Recruiter',
      organisation: { name: 'Test Org Ltd' },
      plan: { tier: 'free' },
    },
  },
  '/recruiter/company': {
    hasOrganisation: true,
    canEdit: true,
    company: { name: 'Test Org Ltd' },
    completion: 60,
    kyb: {
      required: true,
      state: 'pending',
      verified: false,
      label: 'Not verified',
      documents: [
        { id: 'registration', label: 'Registration certificate', status: 'verified' },
        { id: 'tin', label: 'TIN certificate', status: 'missing' },
        { id: 'licence', label: 'Recruitment licence', status: 'missing' },
      ],
      missing: ['tin', 'licence'],
      canUpload: true,
    },
  },
  '/opportunities/my/list': { opportunities: [] },
  '/messaging/stats': { stats: { conversations: 0, unread: 0 } },
};

const signIn = async (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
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
    (route) => {
      if (route.request().method() !== 'GET') return route.abort();
      const path = new URL(route.request().url()).pathname.replace(/^\/api/, '');
      return route.fulfill({ json: { success: true, data: DATA[path] ?? {} } });
    }
  );
  return errors;
};

test('upload dialog lists the real KYB documents with their statuses', async ({ page }) => {
  const errors = await signIn(page);
  await page.goto('/recruiter/home?dialog=upload');
  const group = page.getByRole('radiogroup');
  await expect(group).toBeVisible();
  await expect(group.getByText('TIN certificate')).toBeVisible();
  await expect(group.getByText('Registration certificate')).toBeVisible();
  await expect(group.getByText('Verified')).toHaveCount(1);
  await expect(group.getByText('Missing')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('feedback dialog is not pre-filled for a signed-in recruiter', async ({ page }) => {
  const errors = await signIn(page);
  await page.goto('/recruiter/home?dialog=feedback&draft=short');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Good interview.')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('onboarding shell draws without a crash', async ({ page }) => {
  const errors = await signIn(page);
  await page.goto('/onboarding/recruiter/plan');
  await expect(page.locator('body')).toBeVisible();
  expect(errors).toEqual([]);
});
