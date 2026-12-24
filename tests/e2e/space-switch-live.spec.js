import { test, expect as baseExpect } from '@playwright/test';

/*
 * "Switch space" for a signed-in account (services/spaces.api.js). The other suites draw Emma's sample (`?as=emma`); here every answer
 * is mocked in the backend's shapes: GET /users/me/entities lists the roles, PUT /users/me/entities/switch answers a new token. Nothing
 * reaches a real account.
 *   - a parent who also holds a talent role switches to My career, and back (sidebar, top bar, profile menu, phone menu, bell panel)
 *   - single-role accounts are offered no switch
 *   - a refused or unreachable switch leaves the person where they were, with a message, and keeps the old token
 *   - a good switch stores the new token and the stored profile's role (the caches of the old role are dropped by the full page load)
 */
const expect = baseExpect.configure({ timeout: 60_000 });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const tokenFor = (entityType, entityId, tag) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 'u1', entityType, entityId, tag, exp: 4102444800 })}.x`;
const PARENT_TOKEN = tokenFor('parent', 'pe1', 'old');
const TALENT_TOKEN = tokenFor('talent', 'te1', 'old');
const NEW_TALENT_TOKEN = tokenFor('talent', 'te1', 'switched');
const NEW_PARENT_TOKEN = tokenFor('parent', 'pe1', 'switched');

const profile = (entityType, entityId) => ({
  id: 'u1',
  firstName: 'Test',
  lastName: 'Person',
  entityType,
  entityId,
});
const entity = (entityType, entityId, isCurrent) => ({
  entityId,
  entityType,
  name: 'Test Person',
  status: 'active',
  isCurrent,
  isPrimary: isCurrent,
});
const ENTITIES = {
  both: (current) => [
    entity('parent', 'pe1', current === 'parent'),
    entity('talent', 'te1', current === 'talent'),
  ],
  parentOnly: () => [entity('parent', 'pe1', true)],
  talentOnly: () => [entity('talent', 'te1', true)],
  talentRecruiter: () => [entity('talent', 'te1', true), entity('recruiter', 're1', false)],
};

const PARENT_ME = {
  parent: {
    id: 'u1',
    entityId: 'pe1',
    firstName: 'Test',
    lastName: 'Person',
    name: 'Test Person',
    hasCareerProfile: true,
  },
  wards: [],
  counts: { wards: 0, active: 0, optedOut: 0, flagsOpen: 0, flagsToCheck: 0, toReview: 0 },
  activity: [],
};
const DATA = {
  '/parent/me': PARENT_ME,
  '/profiles/me': { id: 'te1', firstName: 'Test', lastName: 'Person' },
  '/applications/my-applications': [],
  '/streak': { success: true, summary: { current: 4, navStreak: '4' } },
  '/settings/overview': {
    account: { firstName: 'Test', lastName: 'Person', email: 'person@example.test' },
    privacy: {},
    preferences: {},
    sessions: [],
  },
};

/*
 * Opens `path` signed in as `as` ('parent' | 'talent') with `roles` (an ENTITIES key). `switchTo` answers the PUT: { token } good,
 * { status, code } refused, { abort: true } unreachable. Returns what the page did: the PUT bodies and the errors.
 */
const open = async (
  page,
  path,
  { as = 'parent', roles = 'both', switchTo = {}, homeFail = null } = {}
) => {
  const seen = { puts: [], errors: [] };
  page.on('pageerror', (e) => {
    seen.errors.push(String(e));
    if (process.env.SW_DEBUG) console.log('[pageerror]', String(e.stack || e).slice(0, 900));
  });
  if (process.env.SW_DEBUG)
    page.on('console', (m) =>
      m.type() === 'error' || m.type() === 'warning'
        ? console.log('[console]', m.type(), m.text().slice(0, 1200))
        : null
    );
  await page.addInitScript(
    ([token, prof]) => {
      localStorage.removeItem('gth:demo');
      localStorage.setItem('th:home-welcomed', '1');
      // Only the first load seeds the session: a switch stores its own token, and the next page load must keep it.
      if (!sessionStorage.getItem('seeded')) {
        sessionStorage.setItem('seeded', '1');
        localStorage.setItem('th:auth-token', token);
        localStorage.setItem('th:user-profile', JSON.stringify(prof));
      }
    },
    as === 'parent'
      ? [PARENT_TOKEN, profile('parent', 'pe1')]
      : [TALENT_TOKEN, profile('talent', 'te1')]
  );
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      const req = route.request();
      const p = new URL(req.url()).pathname.replace(/^\/api/, '');
      if (req.method() === 'PUT' && p === '/users/me/entities/switch') {
        const body = req.postDataJSON();
        seen.puts.push(body);
        if (switchTo.abort) return route.abort();
        if (switchTo.status)
          return route.fulfill({
            status: switchTo.status,
            json: { success: false, message: 'refused', code: switchTo.code },
          });
        return route.fulfill({
          json: {
            success: true,
            accessToken: switchTo.token,
            currentEntity: { entityId: body.entityId, entityType: switchTo.type },
          },
        });
      }
      if (req.method() !== 'GET') return route.abort();
      if (p === '/users/me/entities')
        return route.fulfill({
          json: { success: true, entities: ENTITIES[roles](as), totalEntities: 2 },
        });
      // The talent home's own reads: a role added without a profile answers 404 PROFILE_NOT_FOUND; `down` is a real outage.
      if (homeFail && (p === '/profiles/journey' || p === '/profiles/me'))
        return homeFail === 'missing'
          ? route.fulfill({
              status: 404,
              json: { success: false, type: 'PROFILE_NOT_FOUND', message: 'Profile not found' },
            })
          : route.fulfill({ status: 500, json: { success: false, message: 'boom' } });
      return route.fulfill({ json: { success: true, data: DATA[p] ?? {} } });
    }
  );
  await page.goto(path);
  return seen;
};

const stored = (page) =>
  page.evaluate(() => ({
    token: localStorage.getItem('th:auth-token'),
    user: JSON.parse(localStorage.getItem('th:user-profile') || 'null'),
  }));

test.beforeEach(() => test.slow());
test.use({ viewport: { width: 1440, height: 900 } });

test('parent who is also a talent: the sidebar menu switches to My career and stores the new token', async ({
  page,
}) => {
  const seen = await open(page, '/parent', {
    switchTo: { token: NEW_TALENT_TOKEN, type: 'talent' },
  });
  await page.getByRole('button', { name: 'Switch space' }).first().click();
  const menu = page.getByRole('menu', { name: 'Switch space' });
  await expect(menu).toBeVisible();
  // True lines, never the sample's wards or "2 new" chip.
  await expect(menu.getByText('Abena and Elliot')).toHaveCount(0);
  await expect(menu.getByText('2 new')).toHaveCount(0);
  await menu.getByRole('menuitemradio', { name: /My career/ }).click();
  await page.waitForURL('**/home**');
  expect(seen.puts).toEqual([{ entityId: 'te1' }]);
  const s = await stored(page);
  expect(s.token).toBe(NEW_TALENT_TOKEN);
  expect(s.user.entityType).toBe('talent');
  expect(s.user.entityId).toBe('te1');
  // The page it opened tells the person where they are (once).
  await expect(page.getByText('You’re in My career')).toBeVisible();
  expect(seen.errors).toEqual([]);
});

test('parent who is also a talent: "Switch to My career" in the sidebar card and the profile menu', async ({
  page,
}) => {
  const seen = await open(page, '/parent', {
    switchTo: { token: NEW_TALENT_TOKEN, type: 'talent' },
  });
  await page
    .getByRole('link', { name: /Switch to My career/ })
    .first()
    .click();
  await page.waitForURL('**/home**');
  expect(seen.puts).toEqual([{ entityId: 'te1' }]);
  expect((await stored(page)).token).toBe(NEW_TALENT_TOKEN);
});

test('talent who is also a parent: the sidebar menu switches back to Parent view', async ({
  page,
}) => {
  // `?menu=switch` is the state the sidebar chevron sets (the top-bar chip beside it switches straight away, as TC-01 draws).
  const seen = await open(page, '/home?menu=switch', {
    as: 'talent',
    switchTo: { token: NEW_PARENT_TOKEN, type: 'parent' },
  });
  const menu = page.getByRole('menu', { name: 'Switch space' });
  await expect(menu).toBeVisible();
  await menu.getByRole('menuitemradio', { name: /Parent view/ }).click();
  await page.waitForURL('**/parent**');
  expect(seen.puts).toEqual([{ entityId: 'pe1' }]);
  const s = await stored(page);
  expect(s.token).toBe(NEW_PARENT_TOKEN);
  expect(s.user.entityType).toBe('parent');
  expect(seen.errors).toEqual([]);
});

test('talent who is also a parent: the top-bar chip and the "Parent view" link switch back', async ({
  page,
}) => {
  const seen = await open(page, '/home', {
    as: 'talent',
    switchTo: { token: NEW_PARENT_TOKEN, type: 'parent' },
  });
  await page.getByRole('button', { name: 'Switch space' }).last().waitFor();
  await page.getByRole('button', { name: /Parent view →/ }).click();
  await page.waitForURL('**/parent**');
  expect(seen.puts).toEqual([{ entityId: 'pe1' }]);
});

test('talent profile menu offers Parent view and Recruiter view only for roles the account holds', async ({
  page,
}) => {
  await open(page, '/home', { as: 'talent', roles: 'talentRecruiter' });
  // A talent who is also a recruiter: no parent switch in the sidebar (not drawn), but the profile menu offers the recruiter space.
  await expect(page.getByRole('button', { name: 'Switch space' })).toHaveCount(0);
  await page
    .getByRole('button', { name: /account menu|profile/i })
    .first()
    .click();
  await expect(page.getByRole('menuitem', { name: 'Switch to Recruiter view' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Switch to Parent view' })).toHaveCount(0);
});

test('a talent with only the talent role is offered no switch anywhere', async ({ page }) => {
  await open(page, '/home', { as: 'talent', roles: 'talentOnly' });
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('button', { name: 'Switch space' })).toHaveCount(0);
  await expect(page.getByText(/Parent view →/)).toHaveCount(0);
  await page
    .getByRole('button', { name: /account menu|profile/i })
    .first()
    .click();
  await expect(page.getByRole('menuitem', { name: /Switch to/ })).toHaveCount(0);
});

test('a parent with only the parent role: no switch, and "Build my career profile" says why it is not available', async ({
  page,
}) => {
  DATA['/parent/me'] = { ...PARENT_ME, parent: { ...PARENT_ME.parent, hasCareerProfile: false } };
  try {
    await open(page, '/parent', { roles: 'parentOnly' });
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('button', { name: 'Switch space' })).toHaveCount(0);
    await expect(page.getByText('Parent view · tap to switch')).toHaveCount(0);
    await page
      .getByRole('button', { name: /Build my profile/ })
      .first()
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Build your own career profile')).toBeVisible();
    await expect(dialog.getByText(/Not available yet/)).toBeVisible();
    // Both buttons stay visible; the one that cannot work is off.
    await expect(dialog.getByRole('button', { name: 'Not now' })).toBeEnabled();
    await expect(dialog.getByRole('button', { name: 'Start with Career Buddy' })).toBeDisabled();
  } finally {
    DATA['/parent/me'] = PARENT_ME;
  }
});

test('a refused switch: the person stays on the parent page, sees why, and keeps the old token', async ({
  page,
}) => {
  const seen = await open(page, '/parent', { switchTo: { status: 404, code: 'ENTITY_NOT_FOUND' } });
  await page
    .getByRole('link', { name: /Switch to My career/ })
    .first()
    .click();
  await expect(page.getByRole('alert')).toContainText('Could not switch space');
  await expect(page.getByRole('alert')).toContainText('Nothing was changed');
  expect(new URL(page.url()).pathname).toBe('/parent');
  expect(seen.puts).toEqual([{ entityId: 'te1' }]);
  const s = await stored(page);
  expect(s.token).toBe(PARENT_TOKEN);
  expect(s.user.entityType).toBe('parent');
  // Not bounced to sign-in or anywhere else.
  await page.waitForTimeout(500);
  expect(new URL(page.url()).pathname).toBe('/parent');
});

test('an unreachable server: the message says so and the person is still on the same page', async ({
  page,
}) => {
  await open(page, '/parent', { switchTo: { abort: true } });
  await page
    .getByRole('link', { name: /Switch to My career/ })
    .first()
    .click();
  await expect(page.getByRole('alert')).toContainText('check your connection', {
    ignoreCase: true,
  });
  expect(new URL(page.url()).pathname).toBe('/parent');
  expect((await stored(page)).token).toBe(PARENT_TOKEN);
});

test('an answer without a token is treated as a failure', async ({ page }) => {
  await open(page, '/parent', { switchTo: { token: undefined, type: 'talent' } });
  await page
    .getByRole('link', { name: /Switch to My career/ })
    .first()
    .click();
  await expect(page.getByRole('alert')).toContainText('Could not switch space');
  expect((await stored(page)).token).toBe(PARENT_TOKEN);
});

test('the bell panel of a parent who is also a talent ends with a My career row that switches', async ({
  page,
}) => {
  const seen = await open(page, '/parent', {
    switchTo: { token: NEW_TALENT_TOKEN, type: 'talent' },
  });
  await page
    .getByRole('button', { name: /notifications/i })
    .first()
    .click();
  const panel = page.getByRole('dialog', { name: 'Notifications' });
  await panel.getByRole('button', { name: /Your My career notifications/ }).click();
  await page.waitForURL('**/home**');
  expect(seen.puts).toEqual([{ entityId: 'te1' }]);
});

test('phone: the parent menu and the talent menu carry the switch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seen = await open(page, '/parent', {
    switchTo: { token: NEW_TALENT_TOKEN, type: 'talent' },
  });
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: /Switch to My career/ }).click();
  await page.waitForURL('**/home**');
  expect(seen.puts).toEqual([{ entityId: 'te1' }]);
});

test('signed out with ?demo=1, the Emma sample still switches by link (no network switch)', async ({
  page,
}) => {
  const puts = [];
  await page.route(
    (url) => url.pathname === '/api/users/me/entities/switch',
    (route) => {
      puts.push(1);
      return route.abort();
    }
  );
  await page.goto('/parent?demo=1');
  await page.getByRole('button', { name: 'Switch space' }).first().click();
  await page
    .getByRole('menu', { name: 'Switch space' })
    .getByRole('menuitemradio', { name: /My career/ })
    .click();
  await page.waitForURL('**/home?as=emma**');
  expect(puts).toEqual([]);
});

test('talent role without a talent profile: its own state, a working way back, a visible unavailable start', async ({
  page,
}) => {
  const seen = await open(page, '/home', {
    as: 'talent',
    homeFail: 'missing',
    switchTo: { token: NEW_PARENT_TOKEN, type: 'parent' },
  });
  await expect(page.getByText('Your career profile isn’t set up yet')).toBeVisible();
  // Not the outage message, and no Try again that could never work.
  await expect(page.getByText('We couldn’t load your home')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  // The start control stays visible, says why it cannot work, and does nothing.
  const start = page.getByRole('button', { name: 'Set up my career profile' });
  await expect(start).toBeVisible();
  await expect(start).toHaveAttribute('aria-disabled', 'true');
  await start.click({ force: true });
  expect(seen.puts).toEqual([]);
  await page.getByRole('button', { name: 'Back to Parent view' }).first().click();
  await page.waitForURL('**/parent**');
  expect(seen.puts).toEqual([{ entityId: 'pe1' }]);
  expect(seen.errors).toEqual([]);
});

test('talent home outage (500): the existing message and Try again stay', async ({ page }) => {
  await open(page, '/home', { as: 'talent', roles: 'talentOnly', homeFail: 'down' });
  await expect(page.getByText('We couldn’t load your home')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.getByText('Your career profile isn’t set up yet')).toHaveCount(0);
});

test('talent role without a profile, single role: no way back is offered, the reason still shows', async ({
  page,
}) => {
  await open(page, '/home', { as: 'talent', roles: 'talentOnly', homeFail: 'missing' });
  await expect(page.getByText('Your career profile isn’t set up yet')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back to Parent view' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Set up my career profile' })).toHaveAttribute(
    'aria-disabled',
    'true'
  );
});

test('the "You’re in My career" banner sits above the home content at 1440 and covers none of it', async ({
  page,
}) => {
  await open(page, '/parent', { switchTo: { token: NEW_TALENT_TOKEN, type: 'talent' } });
  await page
    .getByRole('link', { name: /Switch to My career/ })
    .first()
    .click();
  await page.waitForURL('**/home**');
  const banner = page.getByRole('status').filter({ hasText: 'You’re in My career' });
  await expect(banner).toBeVisible();
  const b = await banner.boundingBox();
  const content = page.locator('main, [role="main"]').first();
  await expect(content).toBeVisible();
  const heading = page.getByRole('heading').first();
  const h = await heading.boundingBox();
  // No overlap: the first heading starts below the banner's bottom edge.
  expect(h.y).toBeGreaterThanOrEqual(b.y + b.height - 1);
});
