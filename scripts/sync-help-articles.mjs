#!/usr/bin/env node
/*
 * sync-help-articles: copies the talent-facing articles of Career Buddy's knowledge base into
 * src/content/helpArticles.json, which the Help centre and the Help pop-over read. Buddy and Help then give
 * the same answers. The knowledge base lives in srt-backend: apps/agent/src/knowledge/content/articles.json
 * (each answer is checked against the code or the product docs; see its `verifiedIn` / `source`).
 *
 *   node scripts/sync-help-articles.mjs <path to srt-backend>/apps/agent/src/knowledge/content/articles.json
 *
 * Re-run it whenever the knowledge base changes, and commit the JSON.
 */
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/sync-help-articles.mjs <path to articles.json>');
  process.exit(1);
}
const OUT = path.resolve('src/content/helpArticles.json');
const AUDIENCES = new Set(['talent', 'all']);

// Words and phrases the knowledge base writes in lower case.
const PHRASES = [
  [/\bcareer buddy\b/g, 'Career Buddy'],
  [/\bghana card\b/g, 'Ghana Card'],
  [/\btalent hub\b/g, 'Talent Hub'],
  [/\bskills lab\b/g, 'Skills Lab'],
  [/\btop talent\b/g, 'Top Talent'],
  [/\bdiscoverable\b/g, 'Discoverable'],
  [/\bghana\b/g, 'Ghana'],
];
const WORDS = {
  gth: 'GTH',
  shs: 'SHS',
  jhs: 'JHS',
  bece: 'BECE',
  wassce: 'WASSCE',
  tvet: 'TVET',
  xp: 'XP',
  mbti: 'MBTI',
  cv: 'CV',
  momo: 'MoMo',
  i: 'I',
  "i'm": "I'm",
  "i've": "I've",
};
const QUESTION =
  /^(how|what|why|when|where|who|which|can|do|does|did|is|are|will|should|could|would|am|have|has)\b/;

// Questions that don't read well as a title on their own.
const TITLES = {
  'recruiters.asked-to-pay': 'A recruiter asked me to pay a fee. What do I do?',
  'parents.my-parent-opted-me-out': 'My parent opted me out. What now?',
  'parents.parent-did-not-get-email': 'My parent didn’t get the email',
  'institutions.registered-by-my-school': 'My school registered me. What do I do?',
  'career-buddy.dont-know-answer': 'What if I don’t know the answer to a question?',
  'career-buddy.cancel-or-undo': 'How do I stop Career Buddy saving something?',
  'learning.missed-day': 'I missed a day. Did I lose my streak?',
  'applications.not-selected': 'I was not selected. What should I do?',
  'ghana-education.already-in-shs': 'I am in SHS. Can you help me choose electives?',
  'ghana-education.early-jhs': 'I am in JHS 1. Is it too early to choose electives?',
  'ghana-education.tvet-learners': 'I am in a technical school. Can I use GTH?',
  'ghana-education.finished-exams': 'I just finished BECE. What now?',
  'entrepreneurship.next-steps-by-stage': 'I already have customers. What next?',
};

const titleOf = (a) => {
  if (TITLES[a.id]) return TITLES[a.id];
  const raw = String(a.questions[0] || '')
    .trim()
    .toLowerCase();
  let t = raw;
  for (const [re, rep] of PHRASES) t = t.replace(re, rep);
  t = t
    .split(' ')
    .map((w) => WORDS[w] ?? w)
    .join(' ');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return QUESTION.test(raw) ? `${t}?` : t;
};

// Career Buddy answers in its own voice ("Tell me the career you are aiming for and I can score it"). In the
// Help centre those sentences point at a chat that isn't open, so they're left out.
const BUDDY_VOICE =
  /^(tell me|ask me|i can|i'll|i will|let me|want me to|just say|say the word)\b/i;
const forHelp = (answer) =>
  String(answer || '')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !BUDDY_VOICE.test(s.trim()))
    .join(' ')
    .trim();

const all = JSON.parse(fs.readFileSync(src, 'utf8'));
const picked = all.filter((a) => (a.audience || []).some((x) => AUDIENCES.has(x)));
const ids = new Set(picked.map((a) => a.id));
const out = picked
  .map((a) => ({
    id: a.id,
    domain: a.domain,
    title: titleOf(a),
    questions: a.questions || [],
    keywords: a.keywords || [],
    answer: forHelp(a.answer),
    related: (a.related || []).filter((r) => ids.has(r)),
    reviewed: a.reviewed || null,
  }))
  .sort((x, y) => x.id.localeCompare(y.id));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(`wrote ${out.length} articles to ${path.relative(process.cwd(), OUT)}`);
