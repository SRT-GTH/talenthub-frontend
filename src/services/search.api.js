import api from './api.js';
import { debug } from '../utils/debug.js';

const log = debug('search.api');

/*
 * GTH search for the signed-in talent (backend: gthSearch.query, utils/search/searchTypes.js).
 *
 *   GET /guidance/search?q=<2-100 chars>&types=<csv>&limit=<1-20>
 *     -> { query, results: [card], counts: { <type>: n }, refine, offset, hasMore, unavailable? }
 *
 * A card: { type, id, code?, title, snippet, facts: [text], link: '/route' | null, ask: 'question for Career Buddy' |
 * null, logo?, why, score }. The server only returns what this talent may open (age and education rules applied
 * there), so the list is shown as it comes. `unavailable: true` = the search engine is down (results are empty).
 */

const unwrap = (res) => (res?.data?.data !== undefined ? res.data.data : res?.data);

export const searchGth = async (q, { types = [], limit = 20 } = {}) => {
  const out = unwrap(
    await api.get('/guidance/search', {
      params: { q, limit, ...(types.length ? { types: types.join(',') } : {}) },
    })
  );
  const results = Array.isArray(out?.results) ? out.results : [];
  log('search', { results: results.length, unavailable: out?.unavailable === true });
  return { results, unavailable: out?.unavailable === true, hasMore: out?.hasMore === true };
};
