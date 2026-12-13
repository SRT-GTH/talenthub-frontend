import { debug } from '../../../utils/debug.js';
import { OPPORTUNITIES, PARTNERS } from './directory/data/directoryData.js';
import { DATA_BASE } from './publicDataNav.js';
import { REGIONS } from './regionsList.js';

const log = debug('publicDataSearch');

/*
 * publicDataSearch — where "Search regions, partners, opportunities" (top bar, 404 page) leads when the visitor presses Enter.
 * It opens the results page /data/search?q=… (PublicSearchPage): matching regions, partners and opportunities in the directory list pattern, with a
 * "no results" state. A region name that matches exactly still goes straight to that region's page. An empty query goes to the landing page.
 * Not drawn in Figma (⚠️ ASSUMPTION: the results page is built from the directory cards and table).
 */

const has = (values, needle) => values.some((v) => String(v).toLowerCase().includes(needle));

/* { regions, partners, opportunities } matching the text (all counts are the directory's own sample data). */
export const searchPublicData = (query) => {
  const needle = String(query ?? '')
    .trim()
    .toLowerCase();
  if (!needle) return { regions: [], partners: [], opportunities: [] };
  return {
    regions: REGIONS.filter((r) => r.name.toLowerCase().includes(needle)),
    partners: PARTNERS.filter((p) => has([p.name, ...p.focus, p.regionLabel], needle)),
    opportunities: OPPORTUNITIES.filter((o) =>
      has([o.title, o.partnerName, o.regionLabel, o.eligibility], needle)
    ),
  };
};

export const searchDestination = (query) => {
  const q = String(query ?? '').trim();
  const needle = q.toLowerCase();
  if (!needle) return DATA_BASE;
  const region = REGIONS.find((r) => r.name.toLowerCase() === needle || r.id === needle);
  const to = region
    ? `${DATA_BASE}/regions/${region.id}`
    : `${DATA_BASE}/search?q=${encodeURIComponent(q)}`;
  log('destination', { length: q.length, to: to.split('?')[0] });
  return to;
};
