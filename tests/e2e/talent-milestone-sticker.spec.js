import { test, expect } from '@playwright/test';

/* "Milestone unlocked!" (C-09): talents keep the "+50" sticker, recruiters do not (no points for recruiters, WP-R2-08). */
test.setTimeout(120_000);
const open = async (page, url) => {
  await page.addInitScript(() => localStorage.setItem('gth:demo', '1'));
  await page.goto(url);
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Milestone unlocked!')).toBeVisible({ timeout: 60_000 });
  return dialog;
};

test('talent milestone dialog still shows the +50 sticker', async ({ page }) => {
  const dialog = await open(page, '/community?demo=1&modal=milestone');
  await expect(dialog.getByText(/\+50 (XP|pts)/)).toBeVisible();
});

test('recruiter milestone dialog has no points sticker', async ({ page }) => {
  const dialog = await open(page, '/recruiter/community?modal=milestone');
  await expect(dialog.getByText(/\+50/)).toHaveCount(0);
});
