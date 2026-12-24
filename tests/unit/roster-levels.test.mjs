/*
 * Roster levels and year groups (ADR-11), plain node tests, no browser and no backend:
 *   node --test tests/unit/roster-levels.test.mjs
 * Covers the class tabs (rosterLevels.buildTabs), the year-group label and the add-one-student rules (rosterValidation.validateStudent:
 * email or phone, Ghana Card required / optional / off with the student ID as the alternative, minors without a guardian are a note, not an error).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTabs,
  groupOf,
  levelsPresent,
  yearGroupLabel,
} from '../../src/components/sections/institution/roster/rosterLevels.js';
import { validateStudent } from '../../src/components/sections/institution/roster/rosterValidation.js';

const RULES = {
  levels: [
    {
      key: 'jhs',
      label: 'JHS',
      grades: [{ label: 'JHS 1' }, { label: 'JHS 2' }, { label: 'JHS 3' }],
    },
    { key: 'shs', label: 'SHS', grades: [{ label: 'SHS 1' }, { label: 'SHS 2' }] },
    {
      key: 'tertiary',
      label: 'University / tertiary',
      grades: [{ label: 'Level 100' }, { label: 'Level 200' }, { label: 'Level 300' }],
    },
  ],
};
const S = (extra) => ({ id: Math.random(), form: '1', ...extra });

test('no student has a level: the four Form tabs with the old counts', () => {
  const tabs = buildTabs([S({ form: '2' }), S({ form: '2' }), S({ form: 'graduates' })], null);
  assert.deepEqual(
    tabs.map((t) => [t.label, t.count]),
    [
      ['Form 1', 0],
      ['Form 2', 2],
      ['Form 3', 0],
      ['Graduates', 1],
    ]
  );
});

test('students with levels: one tab per year group present, in the rules order', () => {
  const tabs = buildTabs(
    [
      S({ level: 'tertiary', yearGroup: 'Level 200' }),
      S({ level: 'jhs', yearGroup: 'JHS 2' }),
      S({ level: 'tertiary', yearGroup: 'Level 100' }),
      S({ level: 'tertiary', yearGroup: 'Level 200' }),
    ],
    RULES
  );
  assert.deepEqual(
    tabs.map((t) => [t.label, t.count, t.levelLabel]),
    [
      ['JHS 2', 1, 'JHS'],
      ['Level 100', 1, 'University / tertiary'],
      ['Level 200', 2, 'University / tertiary'],
    ]
  );
  assert.deepEqual(
    levelsPresent(tabs).map((l) => l.key),
    ['jhs', 'tertiary']
  );
});

test('a non-SHS student is never labelled Form 1, and old rows keep their Form tab', () => {
  assert.equal(yearGroupLabel(S({ level: 'technical', yearGroup: 'Year 3', form: '1' })), 'Year 3');
  assert.equal(yearGroupLabel(S({ form: '3' })), 'Form 3');
  assert.equal(yearGroupLabel(S({ form: 'graduates' })), 'Graduate');
  assert.equal(groupOf(S({ form: '3' })).id, '3');
  assert.match(groupOf(S({ level: 'jhs', yearGroup: 'JHS 2' })).id, /^jhs~jhs-2$/);
});

const FORM = {
  name: 'Ama Owusu',
  gender: 'Female',
  level: 'tertiary',
  grade: 'level-100',
  dob: '14/09/2004',
  card: '',
  index: '',
  email: '',
  phone: '',
  guardian: '',
  guardianEmail: '',
  invite: false,
};
const OPEN = { ghanaCard: 'optional', studentIdAlternative: true };

test('an email or a phone is needed, either is enough', () => {
  assert.ok(validateStudent(FORM, OPEN).errors.email);
  assert.deepEqual(validateStudent({ ...FORM, phone: '0241234567' }, OPEN).errors, {});
  assert.deepEqual(validateStudent({ ...FORM, email: 'ama@example.com' }, OPEN).errors, {});
  assert.ok(validateStudent({ ...FORM, phone: '12' }, OPEN).errors.phone);
});

test('gender, level and year group are required', () => {
  const { errors } = validateStudent(
    { ...FORM, email: 'a@b.co', gender: '', level: '', grade: '' },
    OPEN
  );
  assert.ok(errors.gender && errors.level);
  assert.ok(validateStudent({ ...FORM, email: 'a@b.co', grade: '' }, OPEN).errors.grade);
});

test('Ghana Card required: the student ID stands in only when the setting allows', () => {
  const f = { ...FORM, email: 'a@b.co' };
  assert.ok(validateStudent(f, { ghanaCard: 'required', studentIdAlternative: true }).errors.card);
  assert.deepEqual(
    validateStudent(
      { ...f, index: 'UG-123' },
      { ghanaCard: 'required', studentIdAlternative: true }
    ).errors,
    {}
  );
  assert.ok(
    validateStudent(
      { ...f, index: 'UG-123' },
      { ghanaCard: 'required', studentIdAlternative: false }
    ).errors.card
  );
  assert.deepEqual(
    validateStudent({ ...f, card: 'nonsense' }, { ghanaCard: 'off', studentIdAlternative: true })
      .errors,
    {}
  );
  assert.ok(validateStudent({ ...f, card: 'nonsense' }, OPEN).errors.card);
});

test('an under-18 without a guardian contact is allowed (flagged), a wrong contact is not', () => {
  const minor = { ...FORM, email: 'a@b.co', dob: '01/01/2012' };
  const out = validateStudent(minor, OPEN);
  assert.deepEqual(out.errors, {});
  assert.equal(out.under18, true);
  assert.equal(out.noGuardian, true);
  assert.ok(validateStudent({ ...minor, guardianEmail: 'nope' }, OPEN).errors.guardianEmail);
});

test('younger than 10 is refused', () => {
  assert.ok(validateStudent({ ...FORM, email: 'a@b.co', dob: '01/01/2020' }, OPEN).errors.dob);
});
