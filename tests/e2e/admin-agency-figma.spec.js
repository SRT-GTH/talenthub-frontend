import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { signInAs } from './helpers/staffMock.js';

/*
 * What the agency and admin check against Figma fixed after the merge of main, on made-up answers only (helpers/staffFixtures.json).
 */
const answers = JSON.parse(
  readFileSync(new URL('./helpers/staffFixtures.json', import.meta.url), 'utf8')
);
const noSidewaysScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
/** Texts of an SVG chart that print over each other. */
const overlappingTexts = (page) =>
  page.evaluate(() => {
    const hits = [];
    document.querySelectorAll('svg[aria-label$=" chart"]').forEach((svg) => {
      const boxes = [...svg.querySelectorAll('text')].map((t) => ({
        text: t.textContent,
        r: t.getBoundingClientRect(),
      }));
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((b) => {
          const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (x > 0 && y > 3) hits.push(`${a.text} / ${b.text}`);
        })
      );
    });
    return hits;
  });

test.describe('admin screens', () => {
  test('community proposals open for a senior admin', async ({ page }) => {
    await signInAs(page, 'senior_admin', answers);
    await page.goto('/admin/moderation/communities');
    await expect(page.getByText('Kumasi Coders').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /^Review/ }).first()).toBeEnabled();
  });

  test('live ops writes thousands with a comma and does not scroll sideways', async ({ page }) => {
    await signInAs(page, 'senior_admin', answers);
    await page.goto('/admin/live-ops');
    await expect(page.getByText('3,020').first()).toBeVisible();
    expect(await noSidewaysScroll(page)).toBe(true);
  });

  test('platform health says why there is no PDF yet', async ({ page }) => {
    await signInAs(page, 'senior_admin', answers);
    await page.goto('/admin/reports/health');
    const pdf = page.getByRole('button', { name: 'Download PDF' });
    await expect(pdf).toHaveAttribute('aria-disabled', 'true');
    await expect(pdf).toHaveAttribute('title', /reporting service can’t make a PDF yet/);
  });

  test('a drawn site copy state shows the drawn fields', async ({ page }) => {
    await signInAs(page, 'content_editor', answers);
    await page.goto('/admin/site-copy/section/public.home.hero?role=editor&f=2b');
    // The editor is the largest page: the dev server needs a while to send it the first time.
    await expect(page.getByRole('main').first()).toBeVisible({ timeout: 20000 });
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.querySelectorAll('input, textarea')].map((e) => e.value).join('|')
        )
      )
      .toContain('Your future starts here');
  });
});

test.describe('agency screens on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a data request keeps its title clear of its chips', async ({ page }) => {
    await signInAs(page, 'government_institution', answers, 'Efua Owusu');
    await page.goto('/agency/data-requests');
    const title = page.getByText('Youth in agribusiness outcomes').first();
    await expect(title).toBeVisible();
    const row = page.locator('li', { has: title });
    const text = await title.boundingBox();
    const chip = await row
      .getByText(/In review/)
      .first()
      .boundingBox();
    expect(text.height).toBeLessThan(45);
    expect(chip.y).toBeGreaterThanOrEqual(text.y + text.height);
    expect(await noSidewaysScroll(page)).toBe(true);
  });

  test('trend charts never print one label over another', async ({ page }) => {
    await signInAs(page, 'government_institution', answers, 'Efua Owusu');
    await page.goto('/agency/trends');
    await expect(page.getByText('Skills Lab launched').first()).toBeVisible();
    expect(await overlappingTexts(page)).toEqual([]);
  });
});

test.describe('controls that cannot work say why', () => {
  test('programme preview: every talent action is unavailable with its reason', async ({
    page,
  }) => {
    await signInAs(page, 'government_institution', answers, 'Efua Owusu');
    await page.goto('/agency/programmes/new?view=preview&programme=ysd-2026');
    for (const name of [
      'Apply with my GTH profile',
      'Save for later',
      'Report programme',
      'How is this worked out?',
    ]) {
      const button = page.getByRole('button', { name });
      await expect(button).toHaveAttribute('aria-disabled', 'true', { timeout: 20000 });
      await expect(button).toHaveAttribute('title', /Only talents can use this/);
    }
  });

  test('a failed PDF says why pictures cannot be downloaded', async ({ page }) => {
    await signInAs(page, 'government_institution', answers, 'Efua Owusu');
    await page.goto('/agency/briefing?modal=download&state=failed');
    await expect(page.getByRole('button', { name: /^Download images/ })).toHaveAttribute(
      'title',
      /can’t be made yet/,
      { timeout: 20000 }
    );
  });
});

test.describe('site copy: greyed controls say why', () => {
  test('a page that cannot be edited yet', async ({ page }) => {
    await signInAs(page, 'content_editor', answers);
    await page.goto('/admin/site-copy?role=editor');
    const soon = page.getByRole('button', { name: /Help centre, Coming soon/ });
    await expect(soon).toHaveAttribute('aria-disabled', 'true', { timeout: 20000 });
    await expect(soon).toHaveAttribute('title', /can’t be edited here yet/);
  });

  test('a permission a Content Editor never gets', async ({ page }) => {
    await signInAs(page, 'super_admin', answers);
    await page.goto('/admin/site-copy/settings/staff?role=super');
    const locked = page.getByRole('switch', { name: /No account, moderation or audit access/ });
    await expect(locked).toHaveAttribute('aria-disabled', 'true', { timeout: 20000 });
    await expect(locked).toHaveAttribute('title', /Always off for this role/);
  });
});
