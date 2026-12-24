import { test, expect } from '@playwright/test';

// Mocked: a parent whose email or phone already has an account hears it on the Contact step, not on the last one.
const reply = (status, body) => ({
  status,
  contentType: 'application/json',
  headers: { 'access-control-allow-origin': '*' },
  body: JSON.stringify(body),
});

test('parent contact step: a taken email or phone is said on its field, then a free one gets the code', async ({
  page,
}) => {
  const sent = [];
  const answers = [
    reply(409, { message: 'taken', type: 'EMAIL_EXISTS', code: 409 }),
    reply(409, { message: 'taken', type: 'PHONE_EXISTS', code: 409 }),
    reply(200, { challengeToken: 't', maskedEmail: 'a***@example.com', expiresInSeconds: 900 }),
  ];
  await page.route('**/api/**', (route) => {
    if (!route.request().url().includes('/recruiter/signup/send-code'))
      return route.fulfill(reply(404, {}));
    sent.push(route.request().postDataJSON());
    return route.fulfill(answers[sent.length - 1]);
  });
  await page.goto('/onboarding/parent-contact');
  await page.getByPlaceholder('23 533 4567').first().fill('24 123 4567');
  const email = page.getByPlaceholder('you@example.com');
  await email.fill('taken@example.com');
  const send = page.getByRole('button', { name: 'Send Verification Code' });

  await send.click();
  await expect(
    page.getByText('An account with this email already exists. Log in instead.')
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await email.fill('free@example.com');
  await expect(page.getByText('An account with this email already exists.')).toHaveCount(0);
  await send.click();
  await expect(page.getByText('An account with this phone number already exists.')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await send.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(sent[2]).toMatchObject({ email: 'free@example.com', phone: '+233241234567' });
});
