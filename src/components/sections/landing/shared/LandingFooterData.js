/*
 * LandingFooterData: the words of the public footer (LandingFooter.jsx). Staff edit them in Site copy > Public site > Footer
 * (copy/landingFooterCopy.js, section public.shared.footer); this file is the original text. Links carry an id, so a renamed
 * label keeps its target (LandingFooter LINK_TARGETS are keyed by id).
 */
export const FOOTER_TEXT = {
  tagline:
    'Connecting every Ghanaian student and graduate with the opportunities they deserve. Built in Accra.',
  pride: 'Made with pride in Ghana',
  copyright: '© 2026 Ghana Talent Hub. All rights reserved.',
  place: 'Accra, Ghana',
};

export const FOOTER_COLUMNS = [
  {
    id: 'platform',
    title: 'Platform',
    links: [
      { id: 'students', label: 'For students' },
      { id: 'parents', label: 'For parents' },
      { id: 'schools', label: 'For schools' },
      { id: 'recruiters', label: 'For recruiters' },
      { id: 'skills-lab', label: 'Skills Lab' },
      { id: 'opportunities', label: 'Opportunities' },
    ],
  },
  {
    id: 'company',
    title: 'Company',
    links: [
      { id: 'about', label: 'About us' },
      { id: 'blog', label: 'Blog' },
      { id: 'careers', label: 'Careers' },
      { id: 'press', label: 'Press' },
      { id: 'contact', label: 'Contact' },
    ],
  },
  {
    id: 'legal',
    title: 'Legal',
    links: [
      { id: 'privacy', label: 'Privacy policy' },
      { id: 'terms', label: 'Terms of service' },
      { id: 'cookies', label: 'Cookie policy' },
      { id: 'child-safety', label: 'Child safety' },
      { id: 'accessibility', label: 'Accessibility statement' },
    ],
  },
];
