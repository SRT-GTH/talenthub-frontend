/**
 * Sign-up tutorials: every role opens the shared RoleTutorialModal from its own entry point, "Got It" leads into
 * step 1, Next walks to the last step whose button reads "Done", Done closes; Esc closes from any view.
 *
 *   E2E_PORT=5231 npx playwright test tests/e2e/tutorials.spec.js --workers=1
 */
import { test, expect } from '@playwright/test';

// The panels' own buttons live inside aria-hidden art, so find them by their aria-label, not by role.

test.use({ viewport: { width: 1440, height: 900 } });

const ENTRIES = [
  {
    role: 'talent',
    url: '/login',
    button: 'Watch talent onboarding tutorial',
    heading: 'How to register on GTH',
  },
  {
    role: 'parent',
    url: '/onboarding/parent-welcome',
    button: 'Watch parent onboarding tutorial',
    heading: 'How to register on GTH',
  },
  {
    role: 'recruiter',
    url: '/onboarding/recruiter/profile',
    button: 'Watch recruiter onboarding tutorial',
    heading: 'How to register as a recruiter',
  },
  {
    role: 'institution',
    url: '/onboarding/institution/your-institution',
    button: 'Watch onboarding tutorial',
    heading: 'How to register your institution',
  },
  {
    role: 'role selection',
    url: '/get-started',
    button: 'Watch role-selection tutorial',
    heading: 'How to pick your role',
  },
];

for (const e of ENTRIES) {
  test(`${e.role}: video -> Got It -> steps -> Done closes`, async ({ page }) => {
    await page.goto(e.url);
    await page.locator(`button[aria-label="${e.button}"]`).first().click();
    const dialog = page.getByRole('dialog', { name: e.heading });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Onboarding tutorial · Coming soon')).toBeVisible();
    await dialog.getByRole('button', { name: 'Got It' }).click();

    const eyebrow = dialog.getByText(/^Step 1 of \d+$/).first();
    await expect(eyebrow).toBeVisible();
    const total = Number((await eyebrow.textContent()).match(/of (\d+)/)[1]);
    expect(total).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < total; i += 1) {
      await dialog.getByRole('button', { name: 'Next' }).click();
      await expect(dialog.getByText(`Step ${i + 1} of ${total}`).first()).toBeVisible();
    }
    await expect(dialog.getByRole('button', { name: 'Next' })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test(`${e.role}: Esc closes the video view and the steps view`, async ({ page }) => {
    await page.goto(e.url);
    const open = () => page.locator(`button[aria-label="${e.button}"]`).first().click();
    await open();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await open();
    await page.getByRole('button', { name: 'Play tutorial video' }).click();
    await expect(
      page
        .getByRole('dialog')
        .getByText(/^Step 1 of \d+$/)
        .first()
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}
