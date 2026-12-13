import {
  FaqBulbIcon,
  FaqEyeIcon,
  FaqLockIcon,
  FaqPlayIcon,
  FaqSuitcaseIcon,
  FaqUserIcon,
  FaqUsersIcon,
} from './FaqIcons.jsx';

/* P-06 FAQ copy — verbatim from Figma 7797:31009 (curly quotes kept). */

export const FAQ_HERO = {
  crumb: 'FAQ',
  chipLabel: 'Help centre',
  title: 'Questions? We’ve got you.',
  subtitle: 'Quick answers about profiles, assessments, privacy, parents and more.',
  searchPlaceholder: 'Search help, e.g. “delete my data”',
  searchHint: '⌘K',
};

/* Topic list (Categories card). `group` = id of the answers group it jumps to. The Assessments, Opportunities and Accessibility answers are written from how the app works (not drawn in Figma). */
export const FAQ_CATEGORIES = [
  {
    id: 'getting-started',
    label: 'Getting started',
    count: 6,
    Icon: FaqPlayIcon,
    group: 'getting-started',
  },
  { id: 'profile', label: 'Profile and stages', count: 8, Icon: FaqUserIcon, group: 'profile' },
  {
    id: 'assessments',
    label: 'Assessments and Skills Lab',
    count: 7,
    Icon: FaqBulbIcon,
    group: 'assessments',
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    count: 6,
    Icon: FaqSuitcaseIcon,
    group: 'opportunities',
  },
  { id: 'privacy', label: 'Privacy and safety', count: 9, Icon: FaqLockIcon, group: 'privacy' },
  { id: 'parents', label: 'Parents and under-18s', count: 5, Icon: FaqUsersIcon, group: 'parents' },
  {
    id: 'accessibility',
    label: 'Accessibility and languages',
    count: 4,
    Icon: FaqEyeIcon,
    group: 'accessibility',
  },
];

export const FAQ_GROUPS = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      {
        id: 'free',
        q: 'Is GTH really free for students?',
        a: 'Yes. Students and graduates never pay to build a profile, take assessments, use Career Buddy or apply. Companies pay to hire.',
      },
      {
        id: 'cv',
        q: 'Do I need a CV to start?',
        a: 'No. Your 9 profile stages build something better than a CV. You can add a CV later.',
      },
      {
        id: 'time',
        q: 'How long does the profile take?',
        a: 'About 20 minutes in total, in short stages that save on their own.',
      },
    ],
  },
  {
    id: 'profile',
    title: 'Profile and assessments',
    items: [
      {
        id: 'discoverable',
        q: 'What is Discoverable?',
        a: 'Your first milestone, at 3 of 9 stages. Recruiters can find you in search and you can apply.',
      },
      {
        id: 'retake',
        q: 'Can I retake the personality quiz?',
        a: 'Yes, every 90 days. Your most recent result is the one recruiters see.',
      },
      {
        id: 'labels',
        q: 'What do the skill labels mean?',
        a: 'Assessment-evidenced is strongest, then Game-evidenced, AI-validated in chat and Self-reported.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy and safety',
    items: [
      {
        id: 'see',
        q: 'Who can see my profile?',
        a: 'Only verified recruiters, once you reach Discoverable. You choose what’s shown.',
      },
      {
        id: 'hide',
        q: 'Can I hide from my current employer?',
        a: 'Yes. One switch in Who can see you hides your profile from that company.',
      },
      {
        id: 'delete',
        q: 'How do I delete my data?',
        a: 'Settings, Privacy, Delete my data. It’s removed within 30 days.',
      },
    ],
  },
  {
    id: 'parents',
    title: 'Parents and under-18s',
    items: [
      {
        id: 'under18',
        q: 'I’m under 18. Can I join?',
        a: 'Yes. A parent or guardian links to your account and approves matches before any contact.',
      },
      {
        id: 'parent-see',
        q: 'What can my parent see?',
        a: 'Your progress, matches and recruiter interest. Not your private chats with Career Buddy.',
      },
    ],
  },
  {
    id: 'assessments',
    title: 'Assessments and Skills Lab',
    items: [
      {
        id: 'assess-what',
        q: 'What is My Assessment?',
        a: 'A page that shows how your skills have been checked. Each skill carries a label that says how it was shown: in an assessment, in a game, in a chat with Career Buddy, or just by you.',
      },
      {
        id: 'assess-skills-lab',
        q: 'What is the Skills Lab?',
        a: 'Short labs and games where you practise a skill and get feedback straight away. A lab or game you pass can add evidence to that skill on your profile.',
      },
      {
        id: 'assess-pass',
        q: 'What happens if I don’t pass?',
        a: 'Nothing is lost. You can read the explanations and try again. Retakes of the longer assessments have a short wait between them.',
      },
      {
        id: 'assess-recruiters',
        q: 'Do recruiters see my results?',
        a: 'They see the label on each skill and the evidence behind it, once you are Discoverable. They do not see your practice attempts.',
      },
    ],
  },
  {
    id: 'opportunities',
    title: 'Opportunities',
    items: [
      {
        id: 'opp-where',
        q: 'Where do I find jobs and internships?',
        a: 'On the Opportunities page you can browse open roles without an account. Sign in to see the ones matched to your profile.',
      },
      {
        id: 'opp-apply',
        q: 'How do I apply?',
        a: 'Open a role and choose Quick apply. Your profile goes with your application, so you do not need to upload a CV.',
      },
      {
        id: 'opp-track',
        q: 'Can I see where my application is?',
        a: 'Yes. Job postings has an Applied list that shows each application and its stage.',
      },
      {
        id: 'opp-under18',
        q: 'Can under-18s apply for paid work?',
        a: 'No. Under-18s can learn, build a profile and be matched, but a parent or guardian is part of every step before any contact.',
      },
      {
        id: 'opp-cost',
        q: 'Does it cost anything to apply?',
        a: 'No. A real recruiter will never ask you to pay to apply. If someone does, tell us.',
      },
    ],
  },
  {
    id: 'accessibility',
    title: 'Accessibility and languages',
    items: [
      {
        id: 'a11y-modes',
        q: 'What accessibility options are there?',
        a: 'Once you are signed in, the accessibility button in the top bar lets you change the text size, turn on high contrast and reduce motion.',
      },
      {
        id: 'a11y-keyboard',
        q: 'Can I use GTH with a keyboard or a screen reader?',
        a: 'Yes. Every page can be used with the keyboard, and buttons and fields carry labels for screen readers. If something does not work, tell us and we will fix it.',
      },
      {
        id: 'a11y-language',
        q: 'Which languages does GTH come in?',
        a: 'English for now. Twi, Ga, Ewe, Dagbani and Hausa are on the way and marked Soon in the language menu.',
      },
      {
        id: 'a11y-data',
        q: 'Does it work on a basic phone or a slow network?',
        a: 'GTH is built for ordinary smartphones and 3G. Pages load in small pieces so you can start quickly.',
      },
    ],
  },
];

export const FAQ_HELP = {
  chip: 'Still need help?',
  title: 'Talk to a human, or Career Buddy.',
  cards: [
    {
      id: 'buddy',
      title: 'Ask Career Buddy',
      body: 'Instant answers, any time, in your language where it can.',
      cta: 'Start chat',
    },
    {
      id: 'email',
      title: 'Email us',
      body: 'info@ghanatalenthub.com · replies within 1 working day.',
      cta: 'Send an email',
      href: 'mailto:info@ghanatalenthub.com',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp support',
      body: 'Weekdays 8am to 6pm, Ghana time.',
      cta: 'Open WhatsApp',
    },
  ],
};

/* Accordion item open on first paint (Figma draws the first item expanded). */
export const FAQ_DEFAULT_OPEN = 'free';

/* Searches every question and answer. All words must appear (any order, any case). Returns [{ groupId, groupTitle, ...item }]. */
const plain = (text) =>
  String(text)
    .toLowerCase()
    .replace(/\u2019/g, "'");
export const searchFaq = (query) => {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return FAQ_GROUPS.flatMap((g) =>
    g.items
      .filter((item) => {
        const text = plain(`${item.q} ${item.a}`);
        return words.every((w) => text.includes(w));
      })
      .map((item) => ({ ...item, groupId: g.id, groupTitle: g.title }))
  );
};
