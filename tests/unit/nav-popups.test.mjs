/*
 * One top-bar pop-up at a time (24 Dec 2026): utils/navPopups.js. Plain node tests, no browser and no dev server:
 *   node --test tests/unit/nav-popups.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeOtherNavPopups } from '../../src/utils/navPopups.js';

test('talent: opening the bell closes every other open pop-up', () => {
  assert.deepEqual(
    closeOtherNavPopups(
      'talent',
      'notif',
      '?a11y=1&menu=open&streak=open&help=1&lang=menu&ax=panel&tip=1'
    ),
    { a11y: null, menu: null, streak: null, help: null, lang: null, ax: null, tip: null }
  );
});

test('talent: values that are not pop-ups stay (Help centre pages, a chosen language, profile modes)', () => {
  assert.deepEqual(
    closeOtherNavPopups(
      'talent',
      'a11y',
      '?help=article&id=x&lang=twi&ax=calm&menu=other&tab=help'
    ),
    {}
  );
});

test('talent: the key being opened is kept', () => {
  assert.deepEqual(closeOtherNavPopups('talent', 'menu', '?menu=open&notif=open'), { notif: null });
});

test('recruiter: Help, the profile menu and the ?panel pop-ups', () => {
  assert.deepEqual(closeOtherNavPopups('recruiter', 'panel', '?help=page&menu=open&panel=a11y'), {
    help: null,
    menu: null,
  });
  assert.deepEqual(closeOtherNavPopups('recruiter', 'help', '?panel=org&menu=open&q=nurse'), {
    panel: null,
    menu: null,
  });
  assert.deepEqual(closeOtherNavPopups('recruiter', 'menu', '?panel=filters&help=article'), {});
});

test('parent: the bell, the top bar panels and the switch-space menu', () => {
  assert.deepEqual(closeOtherNavPopups('parent', 'notif', '?panel=a11y&menu=switch'), {
    panel: null,
    menu: null,
  });
  assert.deepEqual(closeOtherNavPopups('parent', 'panel', '?notif=open&menu=other'), {
    notif: null,
  });
});

test('an unknown bar closes nothing', () => {
  assert.deepEqual(closeOtherNavPopups('agency', 'x', '?panel=a11y'), {});
});
