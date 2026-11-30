#!/usr/bin/env node
/*
 * XP literal audit (Round 2 WP-R2-08). PO 3 Nov 2026: every XP figure promised on screen is a row the XP ledger writes.
 * Screens get amounts from GET /xp/catalogue or from an award response (`xpAward`), never from a number typed into a
 * component. This script fails when a component (.jsx under src/components or src/pages) gains a literal "+NN XP",
 * "+NN pts" or "+NN {xp}" that is not in the baseline: the Figma-demo copies that existed before the audit, which
 * live screens don't show. Comments are ignored; landing (signed-out marketing) pages are out of scope.
 *
 *   npm run audit:xp              check (exit 1 on a new literal, listing it)
 *   npm run audit:xp -- --update  rewrite the baseline after removing literals (never to add new ones)
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIRS = ['src/components', 'src/pages'];
const SKIP = [`sections${sep}landing${sep}`];
const BASELINE = join(ROOT, 'scripts', 'xp-literal-baseline.json');
const LITERAL = /\+\s?\d+\s?(?:XP|pts|\{xp\})/g;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.jsx') ? [p] : [];
  });

// Drop /* */, {/* */} and // comments (not "//" inside strings such as URLs: good enough for JSX components).
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const found = {};
for (const dir of DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (SKIP.some((s) => file.includes(s))) continue;
    const hits = stripComments(readFileSync(file, 'utf8')).match(LITERAL);
    if (hits) found[rel] = hits.length;
  }
}

if (process.argv.includes('--update')) {
  writeFileSync(BASELINE, `${JSON.stringify(found, null, 2)}\n`);
  console.log(`xp-literal-audit: baseline written (${Object.keys(found).length} files)`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'));
const worse = Object.entries(found).filter(([f, n]) => n > (baseline[f] || 0));
if (worse.length) {
  console.error(
    'xp-literal-audit: literal XP amounts in components (use GET /xp/catalogue or the award response):'
  );
  for (const [f, n] of worse) console.error(`  ${f}: ${n} (baseline ${baseline[f] || 0})`);
  process.exit(1);
}
console.log(
  `xp-literal-audit: ok (${Object.keys(found).length} files with drawn demo literals, none new)`
);
