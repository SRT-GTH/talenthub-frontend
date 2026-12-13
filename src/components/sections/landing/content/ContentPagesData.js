import { LANDING_ROUTES } from '../../../../constants/landingRoutes.js';
import { PRIVACY_POINTS, PRIVACY_CALLOUTS } from '../../../shared/privacyPolicyData.js';

/*
 * Copy for the footer pages (About us, Blog, Careers, Press, Contact, Privacy policy, Cookie policy, Child safety, Accessibility statement).
 * Short and plain, written from what the product and the landing pages already say (FAQ, For parents & schools, the onboarding privacy summary).
 * Nothing here names people, dates or numbers the product does not already show. Not drawn in Figma: they reuse the landing page hero and
 * the cream article column (LandingContentPage).
 *
 * Section shape: { id, title, body: [paragraph], items: [{ title, text }], actions: [{ label, to | href }], contact: true }.
 */
export const HELP_EMAIL = 'info@ghanatalenthub.com';
export const PRIVACY_EMAIL = 'privacy@ghanatalenthub.com';

export const CONTENT_PAGES = {
  about: {
    path: LANDING_ROUTES.about,
    crumb: 'About us',
    chip: 'Who we are',
    title: 'Opportunity should not depend on who you know.',
    accent: 'who you know.',
    subtitle:
      'Ghana Talent Hub connects Ghanaian students and graduates with the opportunities they deserve. Built in Accra.',
    sections: [
      {
        id: 'what',
        title: 'What we do',
        body: [
          'Students and graduates build a profile in short stages, show what they can do through assessments, games and Career Buddy, and get matched with roles from verified recruiters.',
          'There is no CV to write first. The profile is the CV, and it is built from evidence rather than claims.',
        ],
      },
      {
        id: 'who-pays',
        title: 'Free for students, always',
        body: [
          'Students and graduates never pay to build a profile, take assessments or apply. Companies pay to hire.',
        ],
      },
      {
        id: 'young-people',
        title: 'Built for young people and the people who look after them',
        body: [
          'Parents and guardians stay in the loop, can approve matches for under-18s and can opt out at any time. Schools see progress across their classes. Talents stay in control of their own story.',
        ],
        actions: [
          { label: 'How it works', to: LANDING_ROUTES.howItWorks },
          { label: 'For parents and schools', to: LANDING_ROUTES.forParentsSchools },
        ],
      },
      {
        id: 'talk',
        title: 'Talk to us',
        body: ['We would like to hear from students, parents, schools and recruiters.'],
        actions: [{ label: 'Contact us', to: LANDING_ROUTES.contact }],
      },
    ],
  },

  blog: {
    path: LANDING_ROUTES.blog,
    crumb: 'Blog',
    chip: 'News and notes',
    title: 'Our blog is getting started.',
    accent: 'getting started.',
    subtitle:
      'There are no posts yet. Until there are, real stories from real talents live on the Stories page.',
    sections: [
      {
        id: 'soon',
        title: 'No posts yet',
        body: [
          'When we publish product news, career advice and notes for parents and schools, it will appear here.',
        ],
        actions: [
          { label: 'Read stories', to: LANDING_ROUTES.stories },
          { label: 'Ask us something', to: LANDING_ROUTES.faq },
        ],
      },
    ],
  },

  careers: {
    path: LANDING_ROUTES.careers,
    crumb: 'Careers',
    chip: 'Work with us',
    title: 'Help every young Ghanaian find a way in.',
    accent: 'find a way in.',
    subtitle: 'We are a small team in Accra.',
    sections: [
      {
        id: 'open-roles',
        title: 'Open roles',
        body: [
          'We have no roles listed here right now. If you would like to work on GTH anyway, tell us what you do well and what you would like to work on.',
        ],
        actions: [
          {
            label: 'Email us about working here',
            href: `mailto:${HELP_EMAIL}?subject=${encodeURIComponent('Careers at Ghana Talent Hub')}`,
          },
        ],
      },
    ],
  },

  press: {
    path: LANDING_ROUTES.press,
    crumb: 'Press',
    chip: 'For journalists',
    title: 'Writing about Ghana Talent Hub?',
    accent: 'Ghana Talent Hub?',
    subtitle: 'We are happy to answer questions and to share the facts behind what we say.',
    sections: [
      {
        id: 'enquiries',
        title: 'Press enquiries',
        body: [
          'Email us with your outlet, what you are working on and your deadline. Logos and product screenshots are available on request.',
        ],
        actions: [
          {
            label: 'Email the team',
            href: `mailto:${HELP_EMAIL}?subject=${encodeURIComponent('Press enquiry')}`,
          },
        ],
      },
      {
        id: 'facts',
        title: 'In one line',
        body: [
          'Ghana Talent Hub connects Ghanaian students and graduates with the opportunities they deserve. It is free for students and graduates; companies pay to hire.',
        ],
      },
    ],
  },

  contact: {
    path: LANDING_ROUTES.contact,
    crumb: 'Contact',
    chip: 'Get in touch',
    title: 'We read every message.',
    accent: 'every message.',
    subtitle: 'Email us, message us on WhatsApp, or check the help centre for a quick answer.',
    sections: [
      { id: 'reach-us', title: 'Reach us', contact: true },
      {
        id: 'safety',
        title: 'Worried about someone’s safety?',
        body: [
          'If something feels wrong, such as a message or a job that asks for money, tell us straight away. Reports go to our safety team.',
        ],
        actions: [
          { label: 'Child safety', to: LANDING_ROUTES.childSafety },
          { label: 'Help centre', to: LANDING_ROUTES.faq },
        ],
      },
    ],
  },

  privacy: {
    path: LANDING_ROUTES.privacy,
    crumb: 'Privacy policy',
    chip: 'Your data',
    title: 'How we handle your personal data.',
    accent: 'personal data.',
    subtitle: 'Seven plain-language points about what we collect, how we use it and your rights.',
    sections: [
      ...PRIVACY_POINTS.map((p) => ({
        id: `point-${p.n}`,
        title: `${p.n}. ${p.title}`,
        body: [p.body],
      })),
      ...PRIVACY_CALLOUTS.map((c, i) => ({ id: `law-${i}`, title: c.title, body: [c.body] })),
      {
        id: 'questions',
        title: 'Questions about your data',
        body: [`Write to ${PRIVACY_EMAIL}. We reply within 10 business days.`],
        actions: [
          { label: 'Email privacy', href: `mailto:${PRIVACY_EMAIL}` },
          { label: 'Cookie policy', to: LANDING_ROUTES.cookies },
        ],
      },
    ],
  },

  cookies: {
    path: LANDING_ROUTES.cookies,
    crumb: 'Cookie policy',
    chip: 'Your data',
    title: 'What we store in your browser.',
    accent: 'your browser.',
    subtitle: 'Short version: only what is needed to keep you signed in and remember your choices.',
    sections: [
      {
        id: 'what',
        title: 'What we keep on your device',
        items: [
          {
            title: 'Signing in',
            text: 'A sign-in token, so you do not have to log in on every page. It is removed when you log out.',
          },
          {
            title: 'Your choices',
            text: 'Things you set, such as the look you chose, accessibility options, and a draft you have not sent yet.',
          },
          {
            title: 'Security',
            text: 'Short-lived values that keep sign-up, password reset and two-step checks safe.',
          },
        ],
      },
      {
        id: 'not',
        title: 'What we do not do',
        body: ['We do not use advertising cookies, and we do not sell your data.'],
      },
      {
        id: 'control',
        title: 'Your control',
        body: [
          'You can clear this data any time in your browser settings. You will be signed out and your choices will reset.',
        ],
        actions: [{ label: 'Privacy policy', to: LANDING_ROUTES.privacy }],
      },
    ],
  },

  childSafety: {
    path: LANDING_ROUTES.childSafety,
    crumb: 'Child safety',
    chip: 'Safety and privacy',
    title: 'Built for young people, from day one.',
    accent: 'from day one.',
    subtitle: 'The rules we follow when a member is under 18.',
    sections: [
      {
        id: 'parents',
        title: 'A parent or guardian is part of the process',
        body: [
          'An under-18 can join, and a parent or guardian links to their account. The parent approves matches before any contact, and can see the same profile, scores and labels recruiters see.',
        ],
      },
      {
        id: 'limits',
        title: 'What under-18s cannot do',
        body: ['Under-18s cannot apply for paid work or message recruiters directly.'],
      },
      {
        id: 'recruiters',
        title: 'Verified recruiters only',
        body: ['Every company is checked before it can see or contact talents.'],
      },
      {
        id: 'control',
        title: 'Parents stay in control',
        body: [
          'A parent or guardian can flag anything that is wrong, approve certificates and payments, and opt out at any time.',
        ],
      },
      {
        id: 'report',
        title: 'Report a concern',
        body: [
          'Anything that feels off goes straight to our safety team. Tell us what happened and we will look into it.',
        ],
        actions: [
          { label: 'Contact us', to: LANDING_ROUTES.contact },
          { label: 'For parents and schools', to: LANDING_ROUTES.forParentsSchools },
        ],
      },
    ],
  },

  accessibility: {
    path: LANDING_ROUTES.accessibility,
    crumb: 'Accessibility statement',
    chip: 'For everyone',
    title: 'Ghana Talent Hub should work for everyone.',
    accent: 'for everyone.',
    subtitle: 'What you can use today, what we are still working on, and how to tell us.',
    sections: [
      {
        id: 'today',
        title: 'What you can use today',
        items: [
          {
            title: 'Keyboard',
            text: 'Every page can be used with the keyboard, and the focus is always visible.',
          },
          {
            title: 'Screen readers',
            text: 'Buttons, fields and pop-ups carry labels, and messages that appear are announced.',
          },
          {
            title: 'Display options',
            text: 'Once you are signed in, the accessibility button lets you change the text size, turn on high contrast and reduce motion.',
          },
          {
            title: 'Small screens and slow networks',
            text: 'Pages work on ordinary smartphones and 3G.',
          },
        ],
      },
      {
        id: 'working-on',
        title: 'What we are still working on',
        items: [
          {
            title: 'Languages',
            text: 'English only for now. Twi, Ga, Ewe, Dagbani and Hausa are on the way.',
          },
          {
            title: 'Colour contrast',
            text: 'Some text on coloured labels is lighter than it should be.',
          },
          {
            title: 'Messages that disappear',
            text: 'Some confirmations go away quickly. We are making them stay until you close them.',
          },
        ],
      },
      {
        id: 'tell-us',
        title: 'Tell us what is not working',
        body: [
          'If something is hard to use, email us with the page and what happened. We will answer and fix it.',
        ],
        actions: [{ label: 'Contact us', to: LANDING_ROUTES.contact }],
      },
    ],
  },
};
