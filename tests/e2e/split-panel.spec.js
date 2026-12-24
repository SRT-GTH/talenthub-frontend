/**
 * The green right panel of the school, agency and staff sign-in pages (components/shared/SplitPanel.jsx): it fills the screen height below the header,
 * never scrolls with the form, and its photos and cards keep the same places and proportions at every window size. No backend needed.
 *
 *   E2E_PORT=5215 npx playwright test split-panel --project=chromium
 */
import { test, expect } from '@playwright/test';
import { fillInstitution } from './helpers/institution.js';
import { mockInstitution } from './helpers/institutionMock.js';

const SCHOOL = {
  name: 'Sample Test College',
  short: 'STC',
  gesNumber: 'GES/AR/SHS/0001',
  contactName: 'Test Registrar',
  title: 'Registrar',
  email: 'registrar@example.com',
};

const PAGES = [
  ['school', '/institution/sign-up'],
  ['agency', '/agency/sign-up'],
  ['agency, already registered', '/agency/sign-up?state=already-registered'],
  ['staff', '/admin/sign-in'],
];
const SIZES = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 600],
  [1024, 768],
  [1024, 1366],
];

const measure = (page) =>
  page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect();
    const panel = document.querySelector('[data-testid=split-panel]');
    const stage = panel.querySelector('[data-testid=split-panel-stage]');
    const p = box(panel);
    const s = box(stage);
    const doc = document.scrollingElement;
    const items = [...stage.children];
    const spills = [];
    for (const item of items)
      for (const text of item.querySelectorAll('span')) {
        if (text.children.length || !text.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        const right = range.getBoundingClientRect().right;
        if (right > box(item).right - 1) spills.push(text.textContent);
      }
    return {
      pageScroll: doc.scrollHeight - doc.clientHeight,
      gapBelow: Math.round(innerHeight - p.bottom),
      gapRight: Math.round(innerWidth - p.right),
      stageInside: s.top >= p.top - 1 && s.bottom <= p.bottom + 1,
      spills,
      // left, top and size of each photo and card as a share of the stage
      places: items.flatMap((el) => {
        const r = box(el);
        return [(r.left - s.left) / s.width, (r.top - s.top) / s.width, r.height / s.width];
      }),
    };
  });

for (const [name, url] of PAGES)
  test(`${name}: the panel fits the screen and keeps its picture`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(url);
    await expect(page.getByTestId('split-panel')).toBeVisible({ timeout: 30_000 });
    let first = null;
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      const m = await measure(page);
      const at = `${width}x${height}`;
      expect(m.pageScroll, at).toBe(0);
      expect([m.gapBelow, m.gapRight], at).toEqual([0, 0]);
      expect(m.stageInside, at).toBe(true);
      expect(m.spills, at).toEqual([]);
      first ??= m.places;
      m.places.forEach((v, i) => expect(Math.abs(v - first[i]), `${at} #${i}`).toBeLessThan(0.012));
    }
  });

test('school verify step: the tilted photo and longer card fit too', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockInstitution(
    page,
    { 'POST /institution-signup/check': { taken: null } },
    { signedIn: false }
  );
  await page.goto('/institution/sign-up');
  await fillInstitution(page, SCHOOL);
  await expect(page.getByRole('heading', { name: 'Confirm your email.' })).toBeVisible();
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    const m = await measure(page);
    expect(m, `${width}x${height}`).toMatchObject({
      pageScroll: 0,
      gapBelow: 0,
      gapRight: 0,
      stageInside: true,
      spills: [],
    });
  }
});

test('scrolling the form leaves the panel where it is, and the last button can be reached', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/institution/sign-up');
  const panel = page.getByTestId('split-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  const before = await panel.boundingBox();
  const column = page.getByTestId('split-form-column');
  await column.hover();
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => column.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
  await expect(page.getByRole('button', { name: 'Continue to verification' })).toBeInViewport();
  expect(await panel.boundingBox()).toEqual(before);
});

test('phones have no panel and the page scrolls normally', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/institution/sign-up');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('split-panel')).toHaveCount(0);
  expect(
    await page.evaluate(() => document.scrollingElement.scrollHeight - innerHeight)
  ).toBeGreaterThan(100);
});
