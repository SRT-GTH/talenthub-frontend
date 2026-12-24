/**
 * Live game start errors (backend services/games.service.js), with the API mocked (nothing is written):
 *  - 409 RANKED_USED / GAME_COOLDOWN { nextRankedAt }: the cool-down notice names the date and offers practice.
 *  - 403 AGE_RESTRICTED: the server's message shows and there is no useless "Try again".
 *
 *   E2E_PORT=5204 npx playwright test tests/e2e/game-gate-states.spec.js
 */
import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 45_000 });
test.setTimeout(90_000);
const T = { timeout: 45_000 };

const mockStart = (page, status, body) =>
  page.route('**/games/session/start', (route) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
  );

for (const type of ['GAME_COOLDOWN', 'RANKED_USED']) {
  test(`${type} shows the ranked cool-down notice with a date and practice`, async ({ page }) => {
    await mockStart(page, 409, {
      type,
      message: 'cool-down',
      code: 409,
      data: { nextRankedAt: '2027-01-05T09:30:00.000Z' },
    });
    await page.goto('/skills-lab/play/makola-haggle');
    await expect(page.getByText(/ranked play of this game is used for this week/i)).toBeVisible(T);
    await expect(page.getByText(/next ranked play opens/i)).toContainText(/5 Jan|Jan 5/, T);
    await expect(page.getByRole('button', { name: 'Play practice' })).toBeEnabled(T);
    await expect(page.getByRole('button', { name: 'Back to games' })).toBeVisible(T);
  });
}

test('AGE_RESTRICTED shows the server message and no Try again', async ({ page }) => {
  await mockStart(page, 403, {
    type: 'AGE_RESTRICTED',
    message: "This game isn't available for your age group",
    code: 403,
  });
  await page.goto('/skills-lab/play/makola-haggle');
  await expect(page.getByRole('alert')).toContainText(/age group/i, T);
  await expect(page.getByRole('button', { name: 'Back to games' })).toBeVisible(T);
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0, T);
});
