import { test, expect } from '@playwright/test';
import { mockPublicData } from './helpers/publicDataMock.js';

/*
 * /data for a real visitor (signed out, no demo flag), on made-up answers only: what is shared, printed and promised is the
 * live figure, never the Figma sample (219,428 talents, the minister's note, a sample email address).
 */
const SAMPLE = /219,428|Hon\. Minister|ama\.mensah|As discussed in today|17 Oct 2026/;

test.describe('open data pages show a real visitor live figures only', () => {
  test('share: live count, a link to this site and an empty message', async ({ page }) => {
    await mockPublicData(page);
    await page.goto('/data/overview?modal=share');
    const dialog = page.getByRole('dialog', { name: 'Share this page' });
    await expect(dialog).toContainText('1,101 talents');
    await expect(dialog).toContainText('updated 19 Dec 2026');
    await expect(dialog).toContainText('/data/overview?src=share');
    await expect(dialog.getByLabel('Add a message (optional)')).toHaveValue('');
    await expect(dialog).not.toContainText(SAMPLE);
    await expect(dialog).not.toContainText('gh-talenthub.gov.gh');
  });

  test('share with a filter: the count is the filtered one', async ({ page }) => {
    const calls = await mockPublicData(page);
    await page.goto('/data/overview?region=volta&modal=share');
    const dialog = page.getByRole('dialog', { name: 'What do you want to share?' });
    await expect(dialog).toContainText('Volta · 48 talents');
    await dialog.getByRole('button', { name: 'Create link' }).click();
    const share = page.getByRole('dialog', { name: 'Share this page' });
    await expect(share).toContainText('48 talents');
    await expect(share).toContainText('/data/overview?region=volta&src=share');
    expect(calls.some((c) => c.includes('region=volta'))).toBe(true);
  });

  test('download: prints the live view with the note; the sample reports are unavailable', async ({
    page,
  }) => {
    await mockPublicData(page);
    await page.goto('/data/overview?modal=download');
    const dialog = page.getByRole('dialog', { name: 'Download a PDF snapshot' });
    const note = dialog.getByLabel('Add a note to the cover (optional)');
    await expect(note).toHaveValue('');
    const full = dialog.getByRole('radio', { name: /Full snapshot/ });
    await expect(full).toHaveAttribute('aria-disabled', 'true');
    await dialog.getByText('Full snapshot').click({ force: true });
    await expect(dialog.getByRole('radio', { name: /This view/ })).toBeChecked();
    await expect(dialog.getByText('Not available yet').first()).toBeVisible();
    await note.fill('For the board');
    await dialog.getByRole('button', { name: 'Download PDF' }).click();
    const sheet = page.locator('[data-print-host="print"]');
    await expect(sheet).toContainText('1,101');
    await expect(sheet).toContainText('For the board');
    await expect(sheet).not.toContainText(SAMPLE);
    await expect.poll(() => page.evaluate(() => window.__prints)).toBe(1);
  });

  test('download: a failed load shows the drawn failure, not made-up figures', async ({ page }) => {
    await mockPublicData(page, { 'GET /public-data/overview': { status: 500 } });
    await page.goto('/data/methodology?modal=download');
    await page
      .getByRole('dialog', { name: 'Download a PDF snapshot' })
      .getByRole('button', { name: 'Download PDF' })
      .click();
    await expect(page.getByRole('button', { name: 'Print this page' })).toBeVisible();
    await expect(page.locator('[data-print-host]')).toHaveCount(0);
  });

  test('digest: empty form, Subscribe says why it does nothing', async ({ page }) => {
    const calls = await mockPublicData(page);
    await page.goto('/data/overview?modal=digest');
    const dialog = page.getByRole('dialog', { name: 'Get the monthly digest' });
    await expect(dialog.getByLabel('Email address')).toHaveValue('');
    await expect(dialog.getByRole('status')).toContainText('not being sent yet');
    await dialog.getByLabel('Email address').fill('someone@example.com');
    const subscribe = dialog.getByRole('button', { name: 'Subscribe' });
    await expect(subscribe).toHaveAttribute('aria-disabled', 'true');
    await expect(subscribe).toHaveAttribute('title', /not being sent yet/);
    await subscribe.click({ force: true });
    await expect(page.getByText('Check your inbox')).toHaveCount(0);
    expect(calls.filter((c) => !c.startsWith('GET '))).toEqual([]);
  });

  test('the digest pages and the sample report never show the sample person or figures', async ({
    page,
  }) => {
    await mockPublicData(page);
    await page.goto('/data/overview?modal=digest&state=success');
    await expect(page.getByRole('dialog', { name: 'Get the monthly digest' })).toBeVisible();
    await page.goto('/data/digest/unsubscribed');
    await expect(page.getByRole('heading', { name: 'You’ve been unsubscribed' })).toBeVisible();
    await expect(page.locator('body')).not.toContainText(SAMPLE);
    await expect(page.getByRole('button', { name: 'Undo · resubscribe' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await page.goto('/data/report');
    await expect(page).toHaveURL(/\/data\/overview\?modal=download/);
  });

  test('offline: filters and the PDF are visibly unavailable', async ({ page }) => {
    await mockPublicData(page);
    await page.goto('/data/overview?state=offline');
    await expect(page.getByText('Filters need a connection')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Region', exact: true }).first()).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Download PDF' }).first()).toHaveAttribute(
      'title',
      /You’re offline/
    );
  });
});
