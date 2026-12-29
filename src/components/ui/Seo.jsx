import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeo, DEFAULT_SITE_URL, SITE_NAME } from '../../constants/seo.js';
import { debug } from '../../utils/debug.js';

const log = debug('Seo');

const SITE_URL = import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL;

/* Sets (or with a null value removes) one head tag, creating it the first time. */
const setTag = (selector, tag, attrs, key, value) => {
  let el = document.head.querySelector(selector);
  if (value === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement(tag);
    Object.entries(attrs).forEach(([name, v]) => el.setAttribute(name, v));
    document.head.appendChild(el);
  }
  el.setAttribute(key, value);
};

const meta = (attr, name, value) =>
  setTag(`meta[${attr}="${name}"]`, 'meta', { [attr]: name }, 'content', value);

/*
 * Seo — keeps title, description, robots, canonical and share tags right while the app moves between routes.
 * Mounted once inside the router. A page may still set its own document.title: its effect runs after this one.
 */
const Seo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description, robots, url } = getSeo(pathname, SITE_URL);
    log('head', { pathname, robots });
    // Signed-in pages name themselves ("<title> · Ghana Talent Hub", useDocumentTitle): keep that name.
    if (url || !document.title.endsWith(`· ${SITE_NAME}`)) document.title = title;
    meta('name', 'description', description);
    meta('name', 'robots', robots);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:url', url);
    setTag('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', url);
  }, [pathname]);

  return null;
};

export default Seo;
