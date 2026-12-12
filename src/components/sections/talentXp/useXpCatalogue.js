import { useEffect, useState } from 'react';
import { fetchXpCatalogue } from '../../../services/xp.api.js';

/*
 * The XP catalogue (GET /xp/catalogue, Round 2 WP-R2-08): the amounts a screen may promise before an action. Returns the
 * catalogue, or null while it loads, when it failed, or when `enabled` is false (demo frames keep their drawn numbers).
 * A screen that has no catalogue shows no XP number rather than a guess.
 */
export const useXpCatalogue = ({ enabled = true } = {}) => {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!enabled) return undefined;
    let live = true;
    fetchXpCatalogue().then((d) => {
      if (live) setData(d);
    });
    return () => {
      live = false;
    };
  }, [enabled]);
  return enabled ? data : null;
};

/** "+30" for an amount from the catalogue, or null when there is none (the screen then shows no number). */
export const xpPlus = (n) => (Number.isFinite(n) && n > 0 ? `+${n}` : null);
