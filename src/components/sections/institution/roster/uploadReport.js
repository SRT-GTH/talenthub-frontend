import { FIELDS, guardCell } from './csvImport.js';

/*
 * uploadReport — the CSV files of the class-list upload, made in the browser (nothing leaves it):
 *   downloadCheckReport(result)   every row that won't be added: row, student, what to fix (all problems) or why it is skipped
 *   downloadRunReport(summary)    after "Add": every row of the file with its outcome (invited by email / SMS, asked to confirm, skipped …)
 *   downloadFailedRows(input)     the rows that need a fix, as a class list again: correct the file and upload it
 * Every cell is guarded against spreadsheet formulas (csvImport.guardCell).
 */

const cell = (v) => `"${guardCell(v).replace(/"/g, '""')}"`;

const save = (name, lines) => {
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${lines.map((l) => l.map(cell).join(',')).join('\r\n')}\r\n`], {
      type: 'text/csv;charset=utf-8',
    })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

/**
 * The failed rows as a table the upload reads back unchanged: the template's columns first (so they win over any other column with a similar name),
 * then every other column of the school's file as it was, then "Problems". The level and year group picked in the dialog are written into the rows
 * that left them empty, because the check used them.
 *   table, mapping: the file and its matched columns · rows: the checked rows (with the fixes made in the dialog) · fixes: the server's list
 *   columns: the template's · level: { key, label } | null · gradeLabel
 */
export const failedRowsTable = ({
  table,
  mapping,
  rows,
  fixes,
  columns = [],
  level = null,
  gradeLabel = '',
}) => {
  const byRow = new Map(rows.map((r) => [r._row, r]));
  const failed = fixes.filter((f) => byRow.has(f.row));
  const template = columns.length
    ? columns.map((c) => ({ key: c.key, header: c.header || c.key }))
    : FIELDS.filter((f) => !['name', 'ghanaCard', 'programme'].includes(f.key)).map((f) => ({
        key: f.key,
        header: f.label,
      }));
  const used = (key) => Boolean(mapping[key]) || failed.some((f) => byRow.get(f.row)[key]);
  const known = new Set(template.map((c) => c.key));
  const fields = [
    ...template.filter(
      (c) => !(['firstName', 'lastName'].includes(c.key) && used('name') && !used(c.key))
    ),
    ...FIELDS.filter((f) => !known.has(f.key) && used(f.key)).map((f) => ({
      key: f.key,
      header: f.label,
    })),
  ];
  const head = table[0] || [];
  const text = (v) => String(v ?? '').trim();
  const matched = new Set(
    Object.values(mapping)
      .filter(Boolean)
      .map((h) => head.findIndex((x) => text(x) === h))
  );
  const others = [];
  const width = Math.max(head.length, ...failed.map((f) => (table[f.row - 1] || []).length));
  for (let i = 0; i < width; i += 1) {
    const header = text(head[i]);
    const empty = failed.every((f) => !text(table[f.row - 1]?.[i]));
    if (matched.has(i) || same(header, 'Problems') || (!header && empty)) continue;
    others.push({ i, header: header || `Column ${i + 1}` });
  }
  const value = (r, key) => {
    if (r[key]) return r[key];
    const own = !r.level || (level && (same(r.level, level.label) || same(r.level, level.key)));
    if (key === 'level' && level) return level.label;
    if (key === 'grade' && level && own) return gradeLabel;
    return '';
  };
  return [
    [...fields.map((c) => c.header), ...others.map((c) => c.header), 'Problems'],
    ...failed.map((f) => [
      ...fields.map((c) => value(byRow.get(f.row), c.key)),
      ...others.map((c) => text(table[f.row - 1]?.[c.i])),
      (f.problems || [f.problem]).join('; '),
    ]),
  ];
};

const base = (fileName) => String(fileName || 'class-list').replace(/\.[^.]+$/, '');

export const downloadFailedRows = ({ fileName, ...input }) =>
  save(`${base(fileName).replace(/(_failed-rows)+$/, '')}_failed-rows.csv`, failedRowsTable(input));

export const downloadCheckReport = (result) => {
  const rows = [
    ...(result.fixes || []).map((f) => [
      f.row,
      f.student,
      'Fix',
      (f.problems || [f.problem]).join('; '),
    ]),
    ...(result.skipped || []).map((s) => [
      s.row,
      s.student,
      s.kind === 'elsewhere' ? 'At another institution' : 'Duplicate',
      s.problem,
    ]),
    ...(result.warnings || []).map((w) => [
      w.row,
      w.student,
      'Check (still added)',
      w.warnings.join('; '),
    ]),
  ].sort((a, b) => a[0] - b[0]);
  save(`${base(result.fileName)}_check-report.csv`, [
    ['Row', 'Student', 'Status', 'Problems'],
    ...rows,
  ]);
};

export const downloadRunReport = (summary) => {
  const rows = (summary.rows || []).map((r) => [r.row, r.name, r.outcome, r.detail]);
  save(`${base(summary.fileName)}_upload-report.csv`, [
    ['Row', 'Student', 'Outcome', 'Details'],
    ...rows,
  ]);
};
