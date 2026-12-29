/*
 * SEO — the one list of pages search engines may index (wiki/seo.md). Read by the client (`components/ui/Seo.jsx`)
 * and by the build (`seo.config.js`: one HTML file per page, sitemap.xml, robots.txt).
 *
 * Allow list on purpose: a path that is NOT here gets `noindex` and no canonical, so signed-in portals, sign-up
 * steps and token links stay out of search without anyone having to remember them. Plain data, no imports: the
 * build loads this file in Node.
 *
 * Left out while their content is sample data: /stories, /opportunities, /data/*. /blog has no posts yet.
 */

/** Public origin, no trailing slash. VITE_SITE_URL in the host's settings overrides it. */
export const DEFAULT_SITE_URL = 'https://talenthub-frontend-hazel.vercel.app';

export const SITE_NAME = 'Ghana Talent Hub';

export const DEFAULT_DESCRIPTION =
  'Show what you can do, get your skills verified and get matched to real roles across Ghana. Free for students and graduates.';

export const INDEXABLE_PAGES = {
  '/': {
    title: 'Ghana Talent Hub',
    description:
      'Show what you can do, get your skills verified and get matched to real roles across Ghana. Free for students and graduates.',
  },
  '/how-it-works': {
    title: 'How it works',
    description:
      'Build your profile in nine short stages, about 20 minutes in total, saved as you go, with Career Buddy there the whole way.',
  },
  '/features': {
    title: 'Features',
    description:
      'Career Buddy, assessments, Skills Lab, verified skills and smart matching, built around how Ghana actually works.',
  },
  '/for-parents-schools': {
    title: 'For parents and schools',
    description:
      'Parents are kept informed and can opt out at any time. Schools see progress across classes. Talents stay in control of their own story.',
  },
  '/faq': {
    title: 'Questions and answers',
    description: 'Quick answers about profiles, assessments, privacy, parents and more.',
  },
  '/get-started': {
    title: 'Get started',
    description:
      'Create your Ghana Talent Hub account as a student or graduate, a parent or guardian, or a recruiter.',
  },
  '/about': {
    title: 'About us',
    description:
      'Who we are: a Ghanaian platform helping students and graduates show what they can do and get matched with roles. Built in Accra.',
  },
  '/careers': {
    title: 'Careers',
    description: 'Work with us and help every young Ghanaian find a way in.',
  },
  '/press': {
    title: 'Press',
    description: 'For journalists: ask us questions and get the facts behind what we say.',
  },
  '/contact': {
    title: 'Contact',
    description:
      'Contact Ghana Talent Hub by email or WhatsApp, or check the help centre for a quick answer.',
  },
  '/privacy': {
    title: 'Privacy policy',
    description: 'What we collect, how we use it and your rights, in plain language.',
  },
  '/cookies': {
    title: 'Cookie policy',
    description: 'Only what is needed to keep you signed in and remember your choices.',
  },
  '/child-safety': {
    title: 'Child safety',
    description: 'The rules Ghana Talent Hub follows when a member is under 18.',
  },
  '/accessibility': {
    title: 'Accessibility statement',
    description: 'What you can use today, what we are still working on, and how to tell us.',
  },
};

const trimSlash = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** Head values for a pathname. The query string is never part of the canonical address. */
export const getSeo = (pathname, siteUrl = DEFAULT_SITE_URL) => {
  const path = trimSlash(pathname);
  const page = Object.hasOwn(INDEXABLE_PAGES, path) ? INDEXABLE_PAGES[path] : null;
  if (!page) {
    return {
      title: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      robots: 'noindex, nofollow',
      url: null,
    };
  }
  const origin = siteUrl.replace(/\/+$/, '');
  return {
    title: path === '/' ? page.title : `${page.title} | ${SITE_NAME}`,
    description: page.description,
    robots: 'index, follow',
    url: `${origin}${path}`,
  };
};
