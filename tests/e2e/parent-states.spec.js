import { test, expect as baseExpect } from '@playwright/test';

// The dev server is shared with other sessions and the first load of a lazy route is slow: give every check room.
const expect = baseExpect.configure({ timeout: 15_000 });
test.beforeEach(() => test.slow());

/*
 * Parent states that no Figma frame draws (build queue 2026-11-30): loading, error, empty, filtered, field errors, status lines,
 * the SMS / WhatsApp previews, the certificate viewer, the five help articles and the sign-up / log-in states. Each is a URL, so
 * each loads from a fresh page. Copy is ours (⚠️ ASSUMPTION); see wiki/parent-dashboard.md, parent-wiring.md, parent-wallets.md.
 */
const CASES = [
  ['wards loading', '/parent/wards?state=loading', 'Loading your wards…'],
  ['wards error', '/parent/wards?state=error', 'We couldn’t load your wards'],
  ['wards empty', '/parent/wards?state=empty', 'No ward linked yet'],
  ['ward page loading', '/parent/wards/abena?state=loading', 'Loading the ward'],
  ['ward page error', '/parent/wards/abena?state=error', 'We couldn’t load this ward'],
  ['profile tab error', '/parent/wards/abena?tab=profile&state=error', 'We couldn’t load profile'],
  ['flags tab empty', '/parent/wards/abena?tab=flags&state=empty', 'No flags yet'],
  ['activity empty', '/parent/wards/abena?tab=activity&state=empty', 'No activity from Abena yet'],
  [
    'activity filtered',
    '/parent/wards/abena?tab=activity&filter=clubs&state=filtered-empty',
    'Nothing under Clubs yet',
  ],
  ['crew empty', '/parent/wards/abena?tab=crew&state=empty', 'No one in Abena’s crew yet'],
  [
    'crew filtered',
    '/parent/wards/abena?tab=crew&filter=mentors&state=filtered-empty',
    'No verified mentors yet',
  ],
  ['notifications loading', '/parent/notifications?state=loading', 'Loading your notifications'],
  [
    'notifications error',
    '/parent/notifications?state=error',
    'We couldn’t load your notifications',
  ],
  ['notifications empty', '/parent/notifications?state=empty', 'No notifications yet'],
  ['messages', '/parent/notifications/messages', 'SMS · Abena joined GTH'],
  [
    'wallet limits error',
    '/parent/wallets?modal=limits&wmonthly=0&wcheck=1',
    'Enter an amount above 0',
  ],
  [
    'top-up error',
    '/parent/wallets?modal=topup&wamount=abc&wcheck=1',
    'Use numbers only, like 50 or 50.00',
  ],
  [
    'decline Other asks for a note',
    '/parent/wallets?modal=decline&wreason=other&wnote=&wcheck=1',
    'Add a short note so Abena knows why',
  ],
  ['auto outcome has Evaluate again', '/parent/evaluate/result?state=auto', 'Evaluate again'],
  ['paused status', '/parent/settings?tab=notifications&status=paused', 'Paused for 24 hours'],
  [
    'download requested',
    '/parent/settings?tab=data&status=download-requested',
    'Download requested',
  ],
  [
    'report not available',
    '/parent/settings?tab=data&status=report-unavailable',
    'The ward progress report is not available yet',
  ],
  [
    'close not available',
    '/parent/settings?tab=data&modal=close-account&confirm=CLOSE&status=close-unavailable',
    'Closing a parent account is not available online yet',
  ],
  [
    'certificate file not available',
    '/parent/review?modal=certificate-file',
    'The file is not available yet',
  ],
  ['help: flagging', '/parent/help/flagging', 'You flag, they fix'],
  ['help: certificates', '/parent/help/certificates', 'Why certificates wait for you'],
  ['help: evaluating', '/parent/help/evaluating', 'What an evaluation is'],
  ['help: wallets', '/parent/help/wallets', 'What a Starter wallet is'],
  ['help: turns 18', '/parent/help/turns-18', 'What ends for you'],
  [
    'login: wrong details',
    '/onboarding/parent-login?state=wrong-details',
    'Incorrect Email, Phone Number Or Password',
  ],
  ['login: code step', '/onboarding/parent-login?state=code', 'Verify And Log In'],
  [
    'welcome: opt-out without a link',
    '/onboarding/parent-welcome?state=opt-out',
    'Opt out with your link',
  ],
  ['done: no account', '/onboarding/parent-done?state=no-account', 'No parent account'],
  ['invited: incomplete', '/onboarding/parent-invited?state=incomplete', 'This link is incomplete'],
  ['invited: opted out', '/onboarding/parent-invited?state=opted-out', 'access is paused'],
  [
    'invited: already linked',
    '/onboarding/parent-invited?state=linked',
    'A parent account is already linked',
  ],
  ['invited: loading', '/onboarding/parent-invited?state=loading', 'Opening your invite'],
];

for (const [name, url, text] of CASES) {
  test(`${name}: ${url}`, async ({ page }) => {
    await page.goto(url);
    await expect(
      page.getByText(text, { exact: false }).or(page.getByLabel(text)).first()
    ).toBeVisible();
  });
}

test('every help topic opens its article', async ({ page }) => {
  await page.goto('/parent/help');
  for (const [title, h1] of [
    ['Flagging your ward’s profile', 'Flagging your ward’s profile'],
    ['Approving certificates', 'Approving certificates'],
    ['Evaluating your child', 'Evaluating your child'],
    ['Starter wallets and limits', 'Starter wallets and limits'],
    ['When your ward turns 18', 'When your ward turns 18'],
  ]) {
    await page.getByRole('button', { name: new RegExp(title) }).click();
    await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
    await page.goBack();
  }
});

test('wallets: the top-up button opens the top-up dialog', async ({ page }) => {
  await page.goto('/parent/wallets');
  await page.getByRole('button', { name: 'Top up Abena' }).click();
  await expect(page.getByRole('dialog', { name: /Top up Abena/ })).toBeVisible();
});

test('link a ward: Search on an empty form shows the field errors', async ({ page }) => {
  await page.goto('/parent/link-ward');
  await page.getByRole('main').getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByText('Enter your ward’s full name')).toBeVisible();
  await expect(page.getByText('Enter the date as DD / MM / YYYY')).toBeVisible();
});

test('certificate dialog: Open full file opens the viewer, Close returns', async ({ page }) => {
  await page.goto('/parent/review?modal=certificate');
  await page.getByRole('button', { name: /Open full file/ }).click();
  await expect(page.getByText('The file is not available yet').first()).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).last().click();
  await expect(page.getByText('Self-reported · not verified by GTH').first()).toBeVisible();
});

test('settings: the 24-hour pause toggles to Resume now', async ({ page }) => {
  await page.goto('/parent/settings?tab=notifications');
  await page.getByRole('button', { name: 'Turn everything off for 24 hours' }).click();
  await expect(page.getByText('Paused for 24 hours')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resume now' })).toBeVisible();
});
