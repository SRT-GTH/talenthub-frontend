import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { smoothScrollTo } from '../../../../utils/smoothScrollTo.js';
import { debug } from '../../../../utils/debug.js';

const log = debug('useLandingHash');

/*
 * useLandingHash — scrolls to `#id` in the URL once that element exists (footer links such as /for-parents-schools#schools,
 * /features#skills-lab). The pages are lazy and ScrollToTop resets the window on a path change, so it retries for up to ~2s
 * and lands the target just below the fixed landing nav.
 * Clicks on in-page links (href="#id") scroll the same way instead of jumping.
 */
const navOffset = () => (document.querySelector('[data-landing-nav]')?.offsetHeight ?? 0) + 16;

const useLandingHash = () => {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    let cancelScroll = () => {};
    const onClick = (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      const id = decodeURIComponent(link?.getAttribute('href').slice(1) ?? '');
      const el = id && document.getElementById(id);
      if (!el) return;
      event.preventDefault();
      log('scroll to section (click)', id);
      window.history.replaceState(window.history.state, '', `#${id}`);
      // Keyboard and screen-reader users continue from the section, as with a normal anchor jump.
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
      cancelScroll();
      cancelScroll = smoothScrollTo(el, { offset: navOffset });
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      cancelScroll();
    };
  }, []);
  useEffect(() => {
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    if (!id) return undefined;
    let tries = 0;
    let timer;
    let cancelScroll = () => {};
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        log('scroll to section', id, { tries });
        cancelScroll = smoothScrollTo(el, { offset: navOffset });
        return;
      }
      tries += 1;
      if (tries > 20) {
        log('section not found', id);
        return;
      }
      timer = setTimeout(attempt, 100);
    };
    timer = setTimeout(attempt, 50); // after ScrollToTop's reset
    return () => {
      clearTimeout(timer);
      cancelScroll();
    };
  }, [hash, pathname]);
};

export default useLandingHash;
