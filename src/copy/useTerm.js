import { useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  DEFAULT_TERMS,
  fillTerms,
  getCopyState,
  loadCopyBundle,
  subscribeCopy,
} from './copyBundle.js';

/**
 * useTerms() / useTerm(key): the product names staff publish in Site copy > Product names (backend copy terms), e.g.
 * useTerm('assistant') -> { name: 'Career Buddy', short: 'Buddy' }. Components that print a product name read it here, so a
 * rename reaches them within a minute (Round 2, WP-R2-12). The built-in names show until the first bundle arrives.
 * useTermText(text) fills {assistant}, {assistant.short} ... tokens in a text.
 */
export const useTerms = () => {
  const copy = useSyncExternalStore(subscribeCopy, getCopyState, getCopyState);
  useEffect(() => {
    loadCopyBundle();
  }, []);
  return useMemo(() => {
    const out = {};
    Object.keys({ ...DEFAULT_TERMS, ...(copy.terms ?? {}) }).forEach((k) => {
      out[k] = { ...(DEFAULT_TERMS[k] ?? {}), ...(copy.terms?.[k] ?? {}) };
    });
    return out;
  }, [copy.terms]);
};

export const useTerm = (key) => {
  const terms = useTerms();
  return terms[key] ?? { name: key };
};

/** The short form, else the full name ("Buddy"). */
export const shortName = (term) => term?.short || term?.name || '';

export const useTermText = (text) => {
  const terms = useTerms();
  return fillTerms(text, terms);
};
