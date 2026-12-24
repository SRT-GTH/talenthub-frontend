/*
 * WP-R2-02 (30 Nov 2026): session end and sample data (ADR-15). Plain node tests, no browser and no dev server:
 *   node --test tests/unit/session-sample.test.mjs
 * Covers the pure rules (utils/protectedRoutes.js, services/sessionEnd.js) and a source scan that fails when a listed
 * screen draws a Figma sample constant without a sample-mode guard.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const withoutComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
    .replace(/\{\s*\}/g, '');

/* ---- a browser-ish window for services/sessionEnd.js ---- */
class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  get length() {
    return this.map.size;
  }
  key(i) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}
const events = [];
globalThis.window = {
  localStorage: new MemoryStorage(),
  sessionStorage: new MemoryStorage(),
  dispatchEvent: (e) => events.push(e),
};

const routes = await import('../../src/utils/protectedRoutes.js');
const session = await import('../../src/services/sessionEnd.js');

test('talent-only pages refuse other account types and send them to their own home', () => {
  const { talentOnlyRefusal } = routes;
  assert.equal(talentOnlyRefusal('/home', 'recruiter'), '/recruiter/home');
  assert.equal(talentOnlyRefusal('/home', 'parent'), '/parent');
  assert.equal(talentOnlyRefusal('/my-assessment/library', 'guardian'), '/parent');
  assert.equal(talentOnlyRefusal('/settings/account', 'super_admin'), '/admin');
  assert.equal(talentOnlyRefusal('/streak', 'government_institution'), '/agency');
  // talents, unknown types and shared pages are let through
  assert.equal(talentOnlyRefusal('/home', 'talent'), null);
  assert.equal(talentOnlyRefusal('/home', ''), null);
  assert.equal(talentOnlyRefusal('/home', 'mentor'), null);
  assert.equal(talentOnlyRefusal('/job-postings', 'recruiter'), null);
  assert.equal(talentOnlyRefusal('/messages', 'parent'), null);
  assert.equal(talentOnlyRefusal('/profile/filling/recruiter-buddy', 'recruiter'), null);
  assert.equal(talentOnlyRefusal('/profile/filling/career-buddy', 'recruiter'), null);
  assert.equal(talentOnlyRefusal('/profile/filling/career-buddy', 'parent'), null);
  assert.equal(talentOnlyRefusal('/profile/filling/skills', 'recruiter'), '/recruiter/home');
  assert.equal(talentOnlyRefusal('/profile', 'parent'), '/parent');
  // no account's own home is itself talent-only (no redirect loop)
  for (const type of ['recruiter', 'parent', 'government', 'senior_admin']) {
    assert.equal(talentOnlyRefusal(routes.ownHomeFor(type), type), null);
  }
});

test('the parent portal is for parents and guardians, the recruiter portal for recruiters', () => {
  const { portalAccountMismatch } = routes;
  assert.equal(portalAccountMismatch('/parent', 'talent'), true);
  assert.equal(portalAccountMismatch('/parent/wards', 'recruiter'), true);
  assert.equal(portalAccountMismatch('/parent', 'parent'), false);
  assert.equal(portalAccountMismatch('/parent', 'guardian'), false);
  assert.equal(portalAccountMismatch('/recruiter/home', 'talent'), true);
  assert.equal(portalAccountMismatch('/recruiter/home', 'recruiter'), false);
  assert.equal(portalAccountMismatch('/parent', ''), false);
});

test('the logged-out screens of recruiter and parent Settings are not sent to sign in (PD12-08)', () => {
  const { signInPathFor } = routes;
  assert.equal(signInPathFor('/parent/settings', '?tab=security&state=logged-out'), null);
  assert.equal(signInPathFor('/recruiter/settings', '?state=logged-out'), null);
  assert.match(signInPathFor('/parent/settings', '?state=closed'), /^\/login\?next=/);
  assert.match(signInPathFor('/parent/settings', '?tab=account'), /^\/login\?next=/);
  assert.match(signInPathFor('/recruiter/home', '?state=logged-out'), /^\/login\?next=/);
});

test('an ended session goes to the right sign-in page with its reason', () => {
  const { sessionEndedPathFor } = routes;
  assert.equal(
    sessionEndedPathFor('/job-postings', '', 'logged_out_elsewhere'),
    '/login?next=%2Fjob-postings&state=logged_out_elsewhere'
  );
  assert.equal(
    sessionEndedPathFor('/messages', '?c=1', 'paused_by_parent'),
    '/login?next=%2Fmessages%3Fc%3D1&state=paused_by_parent'
  );
  assert.equal(
    sessionEndedPathFor('/institution/students', '', 'expired'),
    '/login?next=%2Finstitution%2Fstudents&state=expired'
  );
  assert.equal(
    sessionEndedPathFor('/admin/moderation', '', 'expired'),
    '/admin/sign-in?next=%2Fadmin%2Fmoderation'
  );
  // public pages and sign-up flows stay where they are
  assert.equal(sessionEndedPathFor('/', '', 'expired'), null);
  assert.equal(sessionEndedPathFor('/login', '', 'expired'), null);
  assert.equal(sessionEndedPathFor('/admin/sign-in', '', 'expired'), null);
  assert.equal(sessionEndedPathFor('/onboarding/talent/identity', '', 'expired'), null);
  assert.equal(sessionEndedPathFor('/institutions/accra-academy', '', 'expired'), null);
});

test('the reason a refused call gives for the end of the session', () => {
  const { sessionEndReasonOf } = session;
  const err = (status, type, data) => ({ response: { status, data: { type, data } } });
  assert.equal(
    sessionEndReasonOf(err(401, 'INVALID_TOKEN', { reason: 'paused_by_parent' })),
    'paused_by_parent'
  );
  assert.equal(
    sessionEndReasonOf(err(401, 'INVALID_TOKEN', { reason: 'logged_out_elsewhere' })),
    'logged_out_elsewhere'
  );
  assert.equal(
    sessionEndReasonOf(err(401, 'INVALID_TOKEN', { reason: 'something-new' })),
    'expired'
  );
  assert.equal(sessionEndReasonOf(err(401, 'INVALID_TOKEN')), 'expired');
  assert.equal(
    sessionEndReasonOf(err(403, 'ACCOUNT_SUSPENDED', { reason: 'parent_opt_out' })),
    'paused_by_parent'
  );
  assert.equal(sessionEndReasonOf(err(403, 'ACCOUNT_SUSPENDED')), 'suspended');
  assert.equal(sessionEndReasonOf(new Error('Network Error')), 'expired');
  for (const reason of session.SESSION_END_REASONS)
    assert.ok(session.SESSION_END_NOTES[reason], reason);
});

test('ending a session clears the person, keeps the device settings, and is announced once per token', () => {
  const ls = globalThis.window.localStorage;
  ls.clear();
  events.length = 0;
  const personal = [
    'th:auth-token',
    'th:refresh-token',
    'th:user-profile',
    'th:mfa-setup',
    'gth:assessment:6a01:mbti',
    'gth:assessment:mbti',
    'th:home-welcomed',
    'th:personality-v2-answers:abcdef',
    'gth:interests-draft',
    'careerBuddy.threads.u1',
  ];
  const device = [
    'gth:ui-style',
    'gth:a11y-prefs',
    'gth:copy-bundle',
    'gth:demo',
    'th:parent-signup',
  ];
  [...personal, ...device].forEach((k) => ls.setItem(k, 'x'));

  assert.equal(session.sessionEnded('paused_by_parent', 'tok-1'), true);
  for (const k of personal) assert.equal(ls.getItem(k), null, `${k} should be removed`);
  for (const k of device) assert.equal(ls.getItem(k), 'x', `${k} should stay`);
  assert.equal(events.length, 1);
  assert.equal(events[0].type, session.SESSION_ENDED_EVENT);
  assert.equal(events[0].detail.reason, 'paused_by_parent');

  // the other calls refused with the same token don't announce it again
  assert.equal(session.sessionEnded('expired', 'tok-1'), false);
  assert.equal(events.length, 1);
  // an unknown reason is reported as "expired"
  assert.equal(session.sessionEnded('weird', 'tok-2'), true);
  assert.equal(events[1].detail.reason, 'expired');

  // a deliberate logout is not announced as an ended session
  session.quietSessionEnd();
  assert.equal(session.sessionEnded('expired', 'tok-3'), false);
  assert.equal(events.length, 2);
});

/*
 * Source scan (ADR-15): each listed screen imports a Figma sample constant, so it must also choose it through a sample-mode
 * guard (showSample / isSampleMode / useLiveOrSample / liveOrSample, or the page's own `demo` flag for frame URLs).
 */
const GUARDED = [
  ['src/components/sections/recruiterSettings/RecruiterProfileMenu.jsx', ['MENU_ACCOUNT']],
  ['src/components/sections/talentSettings/SettingsAA11yParts.jsx', ['A11Y_PREVIEW']],
  ['src/components/sections/talentHome/EditHomePanel.jsx', ['ADD_CARD_TRAY']],
  ['src/components/sections/talentCommunity/circle/useCirclePending.js', ['INVITATIONS_RESPONSE']],
  ['src/pages/talentCommunity/create/CommunityOwnerPage.jsx', ['OWNER_PAGE_ASSETS']],
  ['src/components/sections/talentSettings/LogoutConfirm.jsx', ['SESSION']],
  ['src/components/sections/parentLogin/ParentLinkWardSection.jsx', ['Abena Mensah']],
  ['src/components/sections/admin/auth/AdminSignInPanel.jsx', ['14 ITEMS']],
  ['src/components/sections/recruiterOnboarding/closing/closingSummary.js', ['Ama Owusu']],
  ['src/components/sections/profileFilling/CareerBuddyChatParts.jsx', ['Hubtel']],
  ['src/components/sections/talentSkillsLab/labScreens/ChessQuestion.jsx', ['Kofi A.']],
  ['src/pages/talentCommunity/circle/CirclePage.jsx', ['RecruiterNetworkEmpty']],
];
const GUARD = /\b(showSample|isSampleMode|useLiveOrSample|liveOrSample|settings\.demo|demo)\b/;

test('screens that hold sample data choose it through a sample-mode guard', () => {
  for (const [file, names] of GUARDED) {
    const src = withoutComments(read(file));
    const uses = names.filter((n) => src.includes(n));
    assert.ok(uses.length, `${file} no longer uses ${names.join(', ')}: update this list`);
    assert.match(src, GUARD, `${file} uses ${uses.join(', ')} without a sample-mode guard`);
  }
});

test('sample names are gone from the signed-in parent screens (outside comments)', () => {
  const checks = [
    ['src/components/sections/parent/states/ParentNoWard.jsx', 'Welcome, Emma'],
    ['src/components/sections/parent/states/ParentHomeLoading.jsx', 'Abena and Elliot'],
    ['src/components/sections/parentLogin/ParentSuccessPanelContent.jsx', 'Kofi'],
  ];
  for (const [file, text] of checks) {
    assert.ok(!withoutComments(read(file)).includes(text), `${file} still shows "${text}"`);
  }
});

test('the parent home loading note names the sample wards only in sample mode, never to a signed-in parent', async () => {
  const { parentLoadingText } =
    await import('../../src/components/sections/parent/states/parentLoadingText.js');
  const { localStorage: ls, sessionStorage: ss } = globalThis.window;
  const SAMPLE = /Abena|Elliot/;
  ls.clear();
  ss.clear();

  // signed in: no URL without an explicit sample flag may show the names, not even the design frame or an open demo session
  ls.setItem('th:auth-token', 'tok');
  ls.setItem('gth:demo', '1');
  ss.setItem('gth:demo-session', '1');
  for (const search of ['', '?state=loading', '?state=loading&demo=0', '?state=busy'])
    assert.doesNotMatch(parentLoadingText(search), SAMPLE, `signed in, ${search || 'no query'}`);

  // signed out without a demo session: also the plain sentence
  ls.clear();
  ss.clear();
  assert.doesNotMatch(parentLoadingText('?state=loading'), SAMPLE);

  // the drawn sentence is still there for design checks
  assert.match(parentLoadingText('?state=loading&demo=1'), SAMPLE);

  // both places that print the note use this rule
  const src = withoutComments(read('src/components/sections/parent/states/ParentHomeLoading.jsx'));
  assert.equal(src.match(/parentLoadingText\(\)/g)?.length, 2);
});

test('assessment drafts are keyed by user', () => {
  const src = withoutComments(read('src/components/sections/talentAssessment/full/fullFlow.js'));
  assert.ok(
    !/STORE \+ flow\.id/.test(src),
    'drafts must not be stored under gth:assessment:<type> alone'
  );
  assert.match(src, /draftKey\(flow\)/);
});
