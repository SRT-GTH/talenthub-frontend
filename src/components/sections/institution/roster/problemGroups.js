/*
 * problemGroups — sorts the problems of a checked class list by type, with a short tip each. The server sends every problem of a row as text and names
 * the field of the first one only, so the text decides (backend utils/institution/rosterRules.js checkRow and accountProblem, and the account checks of
 * services/institutionRoster.service.js analyse). A text no rule knows goes to "Other problems", shown in the server's own words.
 *   groupProblems(fixes, columns) -> [{ id, title, tip, rows: [row numbers], messages: [texts, "other" only] }], most rows first, "other" last
 * A row with two kinds of problem is in both groups. columns: the template's (custom ones are the school columns a Super Admin added).
 */

const RULES = [
  {
    id: 'name',
    title: 'Name missing or incomplete',
    tip: 'Fill in both the first name and the last name.',
    match: /^Name is empty|first and last name/,
  },
  {
    id: 'level',
    title: 'Level missing or not known',
    tip: 'Use one of the levels GTH lists, for example SHS.',
    match: /^Level (“|is empty)/,
  },
  {
    id: 'grade',
    title: 'Year group missing or not in that level',
    tip: 'Use a year group that belongs to the row’s level.',
    match: /^Year group is empty|year group \(use /,
  },
  {
    id: 'dob',
    title: 'Date of birth missing or not a real date',
    tip: 'Write it as day/month/year, for example 14/09/2010.',
    match: /^Date of birth (is empty|“)/,
  },
  {
    id: 'age',
    title: 'Date of birth looks wrong',
    tip: 'Check the year: students must be at least 10 years old.',
    match: /^Date of birth is in the future|younger than 10|over 100 years ago/,
  },
  {
    id: 'gender',
    title: 'Gender missing or not recognised',
    tip: 'Use Male, Female or Other.',
    match: /^Gender (“|is empty)/,
  },
  {
    id: 'contact',
    title: 'No email or phone',
    tip: 'Add an email or a phone number. One is enough.',
    match: /^Add an email or a phone number/,
  },
  {
    id: 'email',
    title: 'Email not valid',
    tip: 'Look for a space, a missing @ or a missing ending such as .com.',
    match: /^Email “/,
  },
  {
    id: 'phone',
    title: 'Phone number not valid',
    tip: 'Write it like 024 123 4567 or +233 24 123 4567.',
    match: /^Phone “/,
  },
  {
    id: 'phone-account',
    title: 'Phone number of another GTH account',
    tip: 'Leave the phone out, or use the email of the account that has it.',
    match: /belongs to a different GTH account|already on another GTH account/,
  },
  {
    id: 'account',
    title: 'Not a student account',
    tip: 'Use the student’s own email or phone number.',
    match: /^This (email|phone number) belongs to a /,
  },
  {
    id: 'card-format',
    title: 'Ghana Card number not valid',
    tip: 'Write it like GHA-123456789-0.',
    match: /^Ghana Card number should look like/,
  },
  {
    id: 'card-or-id',
    title: 'No Ghana Card number or student ID',
    tip: 'Add either one.',
    match: /^Add the Ghana Card number or the student ID/,
  },
  {
    id: 'card',
    title: 'Ghana Card number missing',
    tip: 'Add the student’s Ghana Card number.',
    match: /^Ghana Card number is empty/,
  },
  {
    id: 'student-id',
    title: 'Student ID missing',
    tip: 'Add your own ID or index number for the student.',
    match: /^Student ID is empty/,
  },
  {
    id: 'parent',
    title: 'Parent email or phone not valid',
    tip: 'Correct it, or leave it empty and add it later.',
    match: /^Parent (email|phone) “/,
  },
];

export const groupProblems = (fixes = [], columns = []) => {
  const custom = columns.filter((c) => c.custom).map((c) => c.label || c.header);
  const ruleFor = (text) => {
    const label = custom.find((l) => text === `${l} is empty` || text.startsWith(`${l}: “`));
    if (label) {
      return {
        id: `custom:${label}`,
        title: `${label} missing or not valid`,
        tip: `Correct the ${label} column of these rows.`,
      };
    }
    return RULES.find((r) => r.match.test(text)) || { id: 'other', title: 'Other problems' };
  };
  const groups = new Map();
  for (const f of fixes) {
    for (const text of f.problems?.length ? f.problems : [f.problem || 'This row needs a fix']) {
      const { id, title, tip = '' } = ruleFor(text);
      if (!groups.has(id)) groups.set(id, { id, title, tip, rows: [], messages: [] });
      const g = groups.get(id);
      if (!g.rows.includes(f.row)) g.rows.push(f.row);
      if (id === 'other' && !g.messages.includes(text)) g.messages.push(text);
    }
  }
  return [...groups.values()].sort(
    (a, b) => (a.id === 'other') - (b.id === 'other') || b.rows.length - a.rows.length
  );
};
