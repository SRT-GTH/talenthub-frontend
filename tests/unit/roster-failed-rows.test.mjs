/*
 * The class-list upload, plain node tests, no browser and no backend:
 *   node --test tests/unit/roster-failed-rows.test.mjs
 * The failed-rows file (uploadReport.failedRowsTable) read back by the upload itself (csvImport), the formula guard, what a "fix it here" field
 * changes, and the problem groups with the texts of the backend's rosterRules.js.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectMapping,
  guardCell,
  parseCsv,
  patchFor,
  rowsFromTable,
  unguardCell,
} from '../../src/components/sections/institution/roster/csvImport.js';
import { failedRowsTable } from '../../src/components/sections/institution/roster/uploadReport.js';
import { groupProblems } from '../../src/components/sections/institution/roster/problemGroups.js';

const COLUMNS = [
  { key: 'firstName', header: 'First Name' },
  { key: 'lastName', header: 'Last Name' },
  { key: 'dob', header: 'Date of Birth' },
  { key: 'gender', header: 'Gender' },
  { key: 'email', header: 'Email' },
  { key: 'phone', header: 'Phone' },
  { key: 'level', header: 'Level' },
  { key: 'grade', header: 'Grade' },
  { key: 'custom_house', header: 'House', custom: true, label: 'House' },
];
const SHS = { key: 'shs', label: 'SHS' };
const csv = (table) =>
  table.map((r) => r.map((c) => `"${guardCell(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
const load = (text, columns = COLUMNS) => {
  const table = parseCsv(text);
  const mapping = detectMapping(table[0].map((h) => h.trim()).filter(Boolean), columns);
  return { table, mapping, rows: rowsFromTable(table, mapping) };
};
const strip = (rows) => rows.map(({ _row, ...r }) => r);

test('failed rows go round: the file is read back with the same students', () => {
  const file = load(
    [
      'Surname,Given Name,DOB,Mobile,Email,Boarding,House,Problems',
      'Good,Ama,10/05/2004,0241234567,ama@example.com,Yes,Red,',
      'Bad,"=HYPERLINK(""http://x"")",10/05/2004,+233241234567,not-an-email,-1,@Blue,old text',
      '',
      '"O\'Brien, Jr",Esi,,12345,,No,Green,',
    ].join('\n')
  );
  const fixes = [
    { row: 3, problems: ['Email “not-an-email” isn’t valid'] },
    { row: 5, problems: ['Date of birth is empty', 'Phone “12345” isn’t a valid number'] },
  ];
  const out = failedRowsTable({
    ...file,
    fixes,
    columns: COLUMNS,
    level: SHS,
    gradeLabel: 'SHS 2',
  });
  assert.deepEqual(out[0], [...COLUMNS.map((c) => c.header), 'Boarding', 'Problems']);
  assert.equal(out[2].at(-1), 'Date of birth is empty; Phone “12345” isn’t a valid number');
  assert.equal(out[1].at(-2), '-1');

  const text = csv(out);
  assert.ok(text.includes(`"'=HYPERLINK`), 'formula is guarded');
  assert.ok(text.includes(`"'+233241234567"`), 'phone is kept as text');
  const back = load(text);
  const filled = { level: 'SHS', grade: 'SHS 2' };
  assert.deepEqual(
    strip(back.rows),
    strip(file.rows.slice(1)).map((r) => ({ ...r, ...filled }))
  );
  assert.equal(back.rows[0].phone, '+233241234567');
  assert.equal(back.mapping.problems, undefined);
  assert.equal(back.mapping.name, undefined);
});

test('a file with one full-name column stays that way', () => {
  const file = load('Full Name,Date of Birth,Phone\nAma,10/05/2004,0241234567');
  const out = failedRowsTable({ ...file, fixes: [{ row: 2, problem: 'x' }], columns: COLUMNS });
  assert.ok(out[0].includes('Full name') && !out[0].includes('First Name'));
  assert.deepEqual(strip(load(csv(out)).rows), strip(file.rows));
});

test('a column the school matched by hand wins over one with the usual name', () => {
  const table = parseCsv('First Name,Last Name,Phone,Parent line\nAma,Sample,111,0241234567');
  const mapping = { firstName: 'First Name', lastName: 'Last Name', phone: 'Parent line' };
  const rows = rowsFromTable(table, mapping);
  const out = failedRowsTable({
    table,
    mapping,
    rows,
    fixes: [{ row: 2, problem: 'x' }],
    columns: COLUMNS,
  });
  assert.equal(load(csv(out)).rows[0].phone, '0241234567');
});

test('a row with its own level does not get the picked year group', () => {
  const file = load('First Name,Last Name,Level,Grade\nAma,Sample,JHS,');
  const out = failedRowsTable({
    ...file,
    fixes: [{ row: 2, problem: 'x' }],
    columns: COLUMNS,
    level: SHS,
    gradeLabel: 'SHS 1',
  });
  const at = (h) => out[1][out[0].indexOf(h)];
  assert.deepEqual([at('Level'), at('Grade')], ['JHS', '']);
});

test('the guard loses nothing', () => {
  for (const v of [
    '=1+1',
    '+233 24 123 4567',
    '-5',
    '@x',
    "'=1",
    "''+2",
    "O'Brien",
    "'quoted'",
    '',
    'a=b',
  ])
    assert.equal(unguardCell(guardCell(v)), v);
});

test('a value typed in the dialog reaches a field the server reads', () => {
  assert.deepEqual(patchFor('contact', ' a@b.com '), { email: 'a@b.com' });
  assert.deepEqual(patchFor('contact', '0241234567'), { phone: '0241234567' });
  assert.deepEqual(patchFor('name', 'Ama Serwaa Sample', { firstName: 'F', lastName: 'L' }), {
    firstName: 'Ama',
    lastName: 'Serwaa Sample',
    name: '',
  });
  assert.deepEqual(patchFor('name', 'Ama Sample', { name: 'Full Name' }), { name: 'Ama Sample' });
  assert.deepEqual(patchFor('dob', '1/1/2005'), { dob: '1/1/2005' });
});

// every text of the backend's checkRow / analyse -> its group
const TEXTS = {
  'Name is empty': 'name',
  'Add the student’s first and last name': 'name',
  'Level “X” isn’t one we know (use JHS, SHS)': 'level',
  'Level is empty': 'level',
  'Year group is empty (e.g. SHS 1, SHS 2)': 'grade',
  '“Form 9” isn’t a SHS year group (use SHS 1, SHS 2)': 'grade',
  'Date of birth is empty': 'dob',
  'Date of birth “31/02/2010” isn’t a real date (use DD/MM/YYYY)': 'dob',
  'Date of birth is in the future': 'age',
  'Student looks younger than 10; check the date of birth': 'age',
  'Check the date of birth (over 100 years ago)': 'age',
  'Gender “x” isn’t recognised (use Male, Female or Other)': 'gender',
  'Gender is empty': 'gender',
  'Add an email or a phone number': 'contact',
  'Email “x” isn’t valid': 'email',
  'Phone “1” isn’t a valid number (use 024 123 4567 or +233 24 123 4567)': 'phone',
  'This phone number belongs to a different GTH account than the email': 'phone-account',
  'This phone number is already on another GTH account (leave it out, or use that account’s email)':
    'phone-account',
  'This email belongs to a recruiter account on GTH, not a student account': 'account',
  'This phone number belongs to a GTH account that isn’t a student account': 'account',
  'Ghana Card number should look like GHA-123456789-0': 'card-format',
  'Ghana Card number is empty': 'card',
  'Add the Ghana Card number or the student ID': 'card-or-id',
  'Student ID is empty': 'student-id',
  'Parent email “x” isn’t valid': 'parent',
  'Parent phone “1” isn’t a valid number': 'parent',
  'House is empty': 'custom:House',
  'House: “x” isn’t one of Red, Blue': 'custom:House',
  'Something new the server says': 'other',
};
test('every backend text finds its group, with a tip', () => {
  for (const [text, id] of Object.entries(TEXTS)) {
    const [g] = groupProblems([{ row: 2, problems: [text] }], COLUMNS);
    assert.equal(g.id, id, text);
    if (id === 'other') assert.deepEqual(g.messages, [text]);
    else assert.ok(g.tip, text);
  }
});

test('counts rows, biggest group first, unknown ones last', () => {
  const groups = groupProblems([
    { row: 2, problems: ['New thing', 'Level is empty'] },
    { row: 3, problems: ['New thing', 'Email “x” isn’t valid', 'Email “x” isn’t valid'] },
    { row: 4, problem: 'Level is empty' },
  ]);
  assert.deepEqual(
    groups.map((g) => [g.id, g.rows]),
    [
      ['level', [2, 4]],
      ['email', [3]],
      ['other', [2, 3]],
    ]
  );
});
