# SEO, icons and link previews

Added 2026-12-29. `✅ VERIFIED` on a local production build served with the `vercel.json` rules; not yet on a Vercel deployment.

## How it works

| Piece                                                                      | Where                                              |
| -------------------------------------------------------------------------- | -------------------------------------------------- |
| The list of indexable pages with title and description                     | `src/constants/seo.js`                             |
| One HTML file per page, `app.html`, `sitemap.xml`, `robots.txt` (at build) | `seo.config.js`                                    |
| Head kept right while moving inside the app                                | `src/components/ui/Seo.jsx` (mounted in `App.jsx`) |
| Which file each address gets                                               | `vercel.json` rewrites                             |
| Icons, manifest, share image (1200 x 630)                                  | `public/`                                          |

- Signed-in pages keep their own `useDocumentTitle` title ("Name · Ghana Talent Hub").
- **Allow list.** A path not in `INDEXABLE_PAGES` gets `noindex, nofollow` and no canonical. Portals, sign-up steps, login, password reset and token links are hidden without listing them.
- `robots.txt` disallows nothing: a page must be fetchable for its `noindex` to be read.
- **Domain:** `https://www.africatalenthubs.com` (owner, 2026-12-31); `VITE_SITE_URL` overrides it, so it must be unset or set to the same address in Vercel. The bare domain redirects to `www`. Submit `/sitemap.xml` in Google Search Console. `ghanatalenthub.com` served a separate website-builder page on 2026-12-29, yet the site's contact e-mails use it: confirm it is ours.

## Adding a public page

1. Add it to `INDEXABLE_PAGES`.
2. Add its rewrite in `vercel.json` (`/name` → `/name/index.html`), above the catch-all.

## Deliberately hidden

- `/stories`: the quotes are samples (`stories/StoriesData.js`).
- `/opportunities`: the roles are samples (no public jobs endpoint).
- `/talent-map`: every number on it is sample data.
- `/data/*`: partly sample figures.
- `/blog`: no posts. `/coming-soon`: not a page to be found by.

Open them by adding them to the list once the content is real.

## Before launch `❓ NEEDS-CLARIFICATION`

The home page is indexed and also shows sample stories and partner names. Confirm the partners and the hero figures (12,000+ sign-ups, 1,580+ opportunities, 250+ companies, 48h reply) are real and replace the samples.
