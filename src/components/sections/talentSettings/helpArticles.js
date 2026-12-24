import ARTICLES from '../../../content/helpArticles.json';

/*
 * Help articles: the talent-facing answers of Career Buddy's knowledge base (srt-backend
 * apps/agent/src/knowledge/content/articles.json), copied into src/content/helpArticles.json by
 * scripts/sync-help-articles.mjs. Every question the Help centre and the Help pop-overs list opens one of these,
 * so no row leads to a dead end and Help says the same as Buddy.
 */

export const FEE_ARTICLE_ID = 'recruiters.asked-to-pay';

export const DOMAIN_LABELS = {
  platform: 'About GTH',
  roles: 'Accounts',
  'career-buddy': 'Career Buddy',
  account: 'Account and security',
  parents: 'Parents and under-18s',
  institutions: 'Schools',
  journey: 'Profile journey',
  profile: 'Your profile',
  skills: 'Skills',
  learning: 'Learning',
  assessments: 'Assessments',
  opportunities: 'Jobs',
  applications: 'Applications',
  readiness: 'Readiness',
  recruiters: 'Safety',
  privacy: 'Privacy',
  wallet: 'Wallet',
  'ghana-education': 'School choices',
  community: 'Community',
  entrepreneurship: 'Your business',
};

const DOMAIN_ICONS = {
  recruiters: 'shield',
  privacy: 'shield',
  skills: 'verified',
  account: 'info',
};

const BY_ID = new Map(ARTICLES.map((a) => [a.id, a]));

export const helpArticle = (id) => BY_ID.get(id) ?? null;

export const articleCategory = (a) => DOMAIN_LABELS[a?.domain] ?? 'Help';

// The first sentence of the answer, for result rows.
export const articlePreview = (a) => {
  const first = String(a?.answer || '').split(/(?<=[.!?])\s+/)[0] || '';
  return first.length > 120 ? `${first.slice(0, 117).trimEnd()}…` : first;
};

// A row for the pop-over and result lists: `article` is the id to open.
export const articleRow = (a) => ({
  id: a.id,
  article: a.id,
  icon: DOMAIN_ICONS[a.domain] ?? 'help',
  title: a.title,
  preview: articlePreview(a),
  category: articleCategory(a),
});

export const articleRows = (ids) => ids.map(helpArticle).filter(Boolean).map(articleRow);

// Related reading: the knowledge base's own links first, then other answers on the same subject.
export const relatedArticles = (a, max = 3) => {
  if (!a) return [];
  const seen = new Set([a.id]);
  const out = [];
  const add = (x) => {
    if (x && !seen.has(x.id) && out.length < max) {
      seen.add(x.id);
      out.push(x);
    }
  };
  (a.related || []).forEach((id) => add(helpArticle(id)));
  // Same subject, most shared words first (a streak answer leads to other streak answers, not courses).
  const mine = INDEX.find((x) => x.a.id === a.id);
  const overlap = (x) =>
    mine
      ? x.head.concat(x.keys).filter((w) => mine.head.includes(w) || mine.keys.includes(w)).length
      : 0;
  INDEX.filter((x) => x.a.domain === a.domain && x.a.id !== a.id)
    .map((x) => ({ x, n: overlap(x) }))
    .sort((p, q) => q.n - p.n)
    .forEach(({ x }) => add(x.a));
  return out;
};

/* ---- search ---- */
const STOP = new Set(
  'a an and are as at be by can could did do does for from get gth has have how i if in is it me my of on one or our should so that the their them there this to was we what when where which who why will with would you your'.split(
    ' '
  )
);
// Lower case, no punctuation, no filler words; a plural counts as its singular (alerts → alert).
const words = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));

const INDEX = ARTICLES.map((a) => ({
  a,
  head: words(`${a.title} ${a.questions.join(' ')}`),
  keys: words(a.keywords.join(' ')),
  body: words(a.answer),
}));

// A word matches itself, or the start of a longer word once it has at least four letters.
const has = (list, w) => list.some((t) => t === w || (w.length >= 4 && t.startsWith(w)));

/**
 * Search every article. Each query word scores where it appears (title or questions 3, keywords 2,
 * answer 1); a result needs at least half of the words, so a whole question finds its article and one
 * stray letter finds nothing. Returns rows (see articleRow), best first.
 */
export const searchArticles = (query, limit = 8) => {
  const q = [...new Set(words(query))];
  if (!q.length) return [];
  const need = q.length <= 2 ? q.length : Math.ceil(q.length / 2);
  return INDEX.map(({ a, head, keys, body }) => {
    let score = 0;
    let hits = 0;
    q.forEach((w) => {
      const h = has(head, w);
      const k = has(keys, w);
      const b = has(body, w);
      if (h || k || b) hits += 1;
      score += (h ? 3 : 0) + (k ? 2 : 0) + (b ? 1 : 0);
    });
    return { a, score, hits };
  })
    .filter((r) => r.hits >= need)
    .sort((x, y) => y.hits - x.hits || y.score - x.score)
    .slice(0, limit)
    .map((r) => articleRow(r.a));
};
/* ---- what each page and topic lists ---- */
export const PAGE_NAMES = {
  home: 'Home',
  notifications: 'Notifications',
  profile: 'Profile',
  jobs: 'Jobs',
  messages: 'Messages',
  'skills-lab': 'Skills Lab',
  streak: 'Streak',
  assessment: 'My Assessment',
  community: 'Community',
  learning: 'My Learning',
  settings: 'Settings',
};

const PAGE_ARTICLES = {
  home: [
    'journey.how-reach-discoverable',
    'opportunities.how-match-works',
    'privacy.hide-from-my-employer',
  ],
  notifications: ['opportunities.job-alerts', 'recruiters.message-requests', 'learning.missed-day'],
  profile: ['profile.see-recruiter-view', 'profile.cv-upload-how', 'skills.how-verify'],
  jobs: ['opportunities.how-match-works', 'recruiters.is-it-real', 'applications.withdraw'],
  messages: ['privacy.block-someone', 'recruiters.message-requests', 'recruiters.under-18-contact'],
  'skills-lab': [
    'skills.lab-fail-retake',
    'skills.hide-lab-score',
    'skills.evidence-and-readiness',
  ],
  streak: ['learning.keep-streak', 'learning.missed-day', 'learning.streak-rewards'],
  assessment: [
    'readiness.improve-score',
    'assessments.results-feel-wrong',
    'assessments.recruiters-see-results',
  ],
  community: ['community.how-to-join', 'community.how-to-post', 'community.how-to-report'],
  learning: ['learning.start-a-course', 'learning.course-cost', 'learning.download-certificate'],
  settings: ['privacy.download-data', 'account.change-password', 'privacy.log-out-devices'],
};

export const POPULAR_ARTICLES = [FEE_ARTICLE_ID, 'recruiters.is-it-real', 'skills.how-verify'];

// Which page of the app a path is, for "For this page".
export const helpPageFor = (pathname = '') => {
  const p = pathname.toLowerCase();
  const rules = [
    ['/notifications', 'notifications'],
    ['/profile/filling', 'home'],
    ['/profile', 'profile'],
    ['/jobs', 'jobs'],
    ['/opportunities', 'jobs'],
    ['/messages', 'messages'],
    ['/skills-lab', 'skills-lab'],
    ['/streak', 'streak'],
    ['/my-assessment', 'assessment'],
    ['/assessment', 'assessment'],
    ['/community', 'community'],
    ['/circle', 'community'],
    ['/learning', 'learning'],
    ['/settings', 'settings'],
  ];
  const hit = rules.find(
    ([prefix]) => p === prefix || p.startsWith(`${prefix}/`) || p.startsWith(`${prefix}?`)
  );
  return hit ? hit[1] : 'home';
};

export const pageArticleRows = (page) => articleRows(PAGE_ARTICLES[page] ?? PAGE_ARTICLES.home);
export const pageLabelFor = (page) =>
  `FOR THIS PAGE · ${(PAGE_NAMES[page] ?? 'Home').toUpperCase()}`;

// The six Help centre topics (helpData HS_TOPICS ids) and the answers each opens.
const TOPIC_ARTICLES = {
  profile: [
    'journey.how-reach-discoverable',
    'profile.see-recruiter-view',
    'profile.cv-upload-how',
    'profile.video-pitch-how',
    'profile.public-link-visitors',
  ],
  'skills-lab': [
    'skills.how-verify',
    'skills.lab-fail-retake',
    'skills.hide-lab-score',
    'skills.get-endorsed',
    'skills.choose-level',
  ],
  jobs: [
    'opportunities.why-no-matches',
    'opportunities.how-match-works',
    'applications.how-to-apply',
    'applications.check-status',
    'applications.respond-to-offer',
  ],
  messages: [
    'recruiters.is-it-real',
    FEE_ARTICLE_ID,
    'privacy.block-someone',
    'recruiters.message-requests',
    'recruiters.under-18-contact',
  ],
  parents: [
    'parents.my-parent-opted-me-out',
    'parents.parent-did-not-get-email',
    'opportunities.under-18-roles',
    'recruiters.under-18-contact',
    'community.safety-for-minors',
  ],
  account: [
    'account.change-password',
    'account.login-code',
    'privacy.log-out-devices',
    'privacy.download-data',
    'account.hide-for-a-while',
  ],
};

export const topicArticleRows = (topic) => articleRows(TOPIC_ARTICLES[topic] ?? []);

/* ---- contact channels ---- */
// WhatsApp and phone support show only once a real number is configured (VITE_SUPPORT_WHATSAPP, international
// digits, e.g. 233201234567; VITE_SUPPORT_PHONE as dialled, e.g. 0302220000). Until then those rows are hidden
// instead of leading nowhere.
const env = typeof import.meta !== 'undefined' ? import.meta.env || {} : {};
const digits = (v) => String(v || '').replace(/[^0-9]/g, '');
export const SUPPORT_WHATSAPP = digits(env.VITE_SUPPORT_WHATSAPP);
export const SUPPORT_PHONE = String(env.VITE_SUPPORT_PHONE || '').trim();
export const supportWhatsappUrl = (text) =>
  SUPPORT_WHATSAPP
    ? `https://wa.me/${SUPPORT_WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ''}`
    : null;

// Career Buddy's page (the Help pop-over's "Ask Career Buddy" already went here).
export const BUDDY_ROUTE = '/profile/filling/career-buddy';
