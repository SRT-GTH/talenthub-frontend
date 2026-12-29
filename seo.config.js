/*
 * Build step for SEO (wiki/seo.md). After Vite writes dist/index.html this makes:
 *   - index.html and <page>/index.html for every indexable page, each with its own head (link previews on
 *     WhatsApp, LinkedIn and others do not run JavaScript, so it has to be in the file)
 *   - app.html, the `noindex` shell every other address is rewritten to (vercel.json)
 *   - sitemap.xml and robots.txt
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getSeo, INDEXABLE_PAGES, SITE_NAME } from './src/constants/seo.js';

const BLOCK = /<!-- seo:start -->[\s\S]*<!-- seo:end -->/;

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const structuredData = (origin) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      name: SITE_NAME,
      url: `${origin}/`,
      logo: `${origin}/icon-512.png`,
    },
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: SITE_NAME,
      url: `${origin}/`,
      inLanguage: 'en-GH',
      publisher: { '@id': `${origin}/#organization` },
    },
  ],
});

const headBlock = (path, origin) => {
  const { title, description, robots, url } = getSeo(path, origin);
  const lines = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    url && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="en_GH" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${origin}/og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${SITE_NAME}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    path === '/' &&
      `<script type="application/ld+json">${JSON.stringify(structuredData(origin))}</script>`,
  ];
  return `<!-- seo:start -->\n    ${lines.filter(Boolean).join('\n    ')}\n    <!-- seo:end -->`;
};

export const seoPlugin = (siteUrl) => {
  const origin = siteUrl.replace(/\/+$/, '');
  let outDir;
  return {
    name: 'gth-seo',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8');
      if (!BLOCK.test(template)) throw new Error('index.html has no seo:start / seo:end block');
      const write = (file, content) => {
        const target = join(outDir, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, content);
      };
      const page = (path) => template.replace(BLOCK, () => headBlock(path, origin));

      // `/app.html` is not in the allow list, so it comes out as noindex with no canonical.
      write('app.html', page('/app.html'));
      const paths = Object.keys(INDEXABLE_PAGES);
      paths.forEach((path) => write(join(path.slice(1), 'index.html'), page(path)));

      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
          .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
          .join('\n')}\n</urlset>\n`
      );
      // Nothing is disallowed: a private page must stay fetchable for its `noindex` to be read, and listing
      // private paths here would only advertise them.
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
    },
  };
};
