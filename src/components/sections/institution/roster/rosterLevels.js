/*
 * rosterLevels — education levels and year groups on the roster (backend utils/institution/rosterRules.js, ADR-11).
 * Levels and year groups come from GET /api/institution/roster/upload-rules (rosterTemplate.loadUploadRules): JHS (JHS 1-3), SHS (SHS 1-3),
 * TVET (Year 1-4), University / tertiary (Level 100-600), Postgraduate, Not in school, as the Super Admin configured them.
 * A roster row carries `level` (the level key, empty for rows added before levels existed), `yearGroup` (its label) and `form`
 * (1 | 2 | 3 | graduates: only the old Form tabs; every non-SHS row says "1" there, so the tabs read level + yearGroup instead).
 *   FALLBACK_RULES            SHS only, Ghana Card optional: used when the rules can't be loaded
 *   levelsOf(rules)           [{ key, label, parentContact, grades: [{ key, label }] }]
 *   identityOf(rules)         { ghanaCard: 'required' | 'optional' | 'off', studentIdAlternative }
 *   yearGroupLabel(student)   "Level 200", "JHS 2", "Form 3" or "Graduate" (never "Form 1" for a university student)
 *   groupOf(student)          { id, label, level, levelLabel }: the roster tab the student sits in
 *   buildTabs(students, rules) [{ id, label, level, levelLabel, count }]: the class tabs
 */

export const LEGACY_TABS = [
  { id: '1', label: 'Form 1' },
  { id: '2', label: 'Form 2' },
  { id: '3', label: 'Form 3' },
  { id: 'graduates', label: 'Graduates' },
];

export const FALLBACK_RULES = {
  maxRows: 10000,
  identity: { ghanaCard: 'optional', studentIdAlternative: true },
  suggestedLevel: 'shs',
  levels: [
    {
      key: 'shs',
      label: 'SHS',
      parentContact: 'recommended',
      grades: [
        { key: 'shs-1', label: 'SHS 1' },
        { key: 'shs-2', label: 'SHS 2' },
        { key: 'shs-3', label: 'SHS 3' },
      ],
    },
  ],
};

export const levelsOf = (rules) => (rules?.levels?.length ? rules : FALLBACK_RULES).levels;
export const identityOf = (rules) => rules?.identity ?? FALLBACK_RULES.identity;

const slug = (v) =>
  String(v || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const isLegacy = (s) => !s.level;

export const yearGroupLabel = (s) =>
  s.yearGroup || (s.form === 'graduates' ? 'Graduate' : s.form ? `Form ${s.form}` : '');

export const groupOf = (s) =>
  isLegacy(s)
    ? {
        id: s.form || '1',
        label: LEGACY_TABS.find((t) => t.id === (s.form || '1'))?.label ?? yearGroupLabel(s),
        level: 'shs',
        levelLabel: 'SHS',
      }
    : {
        id: `${s.level}~${slug(s.yearGroup)}`,
        label: s.yearGroup || s.level,
        level: s.level,
        levelLabel: s.levelLabel || s.level,
      };

/** The class tabs: the four Form tabs while nobody on the roster has a level (as drawn); otherwise one tab per year group that has students. */
export const buildTabs = (students, rules) => {
  const list = students || [];
  if (!list.some((s) => !isLegacy(s))) {
    return LEGACY_TABS.map((t) => ({
      ...t,
      level: 'shs',
      levelLabel: 'SHS',
      count: list.filter((s) => (s.form || '1') === t.id).length,
    }));
  }
  const byId = new Map();
  for (const s of list) {
    const g = groupOf(s);
    byId.set(g.id, { ...g, count: (byId.get(g.id)?.count || 0) + 1 });
  }
  const levels = levelsOf(rules);
  const rank = (t) => {
    const li = levels.findIndex((l) => l.key === t.level);
    const gi = levels[li]?.grades.findIndex((g) => g.label === t.label) ?? -1;
    return [li < 0 ? 99 : li, gi < 0 ? 99 : gi, t.label];
  };
  for (const t of byId.values()) {
    t.levelLabel = levels.find((l) => l.key === t.level)?.label || t.levelLabel;
  }
  return [...byId.values()].sort((a, b) => {
    const [la, ga, na] = rank(a);
    const [lb, gb, nb] = rank(b);
    return la - lb || ga - gb || String(na).localeCompare(String(nb), 'en', { numeric: true });
  });
};

/** The levels that have students (for the roster's Level filter), in the rules' order. */
export const levelsPresent = (tabs) => {
  const seen = new Map();
  for (const t of tabs) if (!seen.has(t.level)) seen.set(t.level, t.levelLabel);
  return [...seen].map(([key, label]) => ({ key, label }));
};
