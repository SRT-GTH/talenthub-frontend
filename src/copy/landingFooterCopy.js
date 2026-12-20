import {
  FOOTER_COLUMNS,
  FOOTER_TEXT,
} from '../components/sections/landing/shared/LandingFooterData.js';
import { copySection } from './copySections.js';

/*
 * landingFooterCopy: the public footer (LandingFooter.jsx, on every public page) as one shared Site copy section,
 * public.shared.footer (Round 2, WP-R2-12: the editable footer is now the footer visitors see). Publishing it changes the
 * footer on every public page.
 */
export const FOOTER_COPY = copySection({
  id: 'public.shared.footer',
  label: 'Footer',
  pageLabel: 'Every page',
  shared: true,
  data: {
    FOOTER_TEXT: { ...FOOTER_TEXT },
    FOOTER_COLUMNS: FOOTER_COLUMNS.map((c) => ({ ...c, links: c.links.map((l) => ({ ...l })) })),
  },
  fields: [
    ['tagline', 'Tagline', ['FOOTER_TEXT', 'tagline']],
    ['pride', 'Line under the tagline', ['FOOTER_TEXT', 'pride']],
    ...FOOTER_COLUMNS.flatMap((c, i) => [
      [`${c.id}-title`, `${c.title} column: heading`, ['FOOTER_COLUMNS', i, 'title']],
      ...c.links.map((l, j) => [
        `${c.id}-${l.id}`,
        `${c.title} column: ${l.label} link`,
        ['FOOTER_COLUMNS', i, 'links', j, 'label'],
      ]),
    ]),
    ['copyright', 'Copyright line', ['FOOTER_TEXT', 'copyright']],
    ['place', 'Place, before the email address', ['FOOTER_TEXT', 'place']],
  ],
  preview: { path: '/', anchor: 'site-footer' },
});
