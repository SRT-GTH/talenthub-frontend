# Landing site (New Landing Page)

Figma canvas "New Landing Page" `7797:4614` (file `Bin8roWL8sloyc36IgFMuT`), built 2026-10-22. Single look (no Playful/Focused toggle) — ⚠️ ASSUMPTION, not confirmed with the user. Mock/static content only; anything Figma doesn't draw is inert (logs only).

## Routes (outside `MainLayout`, own nav/footer) — ✅ VERIFIED in `src/App.jsx`

| URL                    | Page                            | Figma desktop / tablet / mobile                                                            |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `/`                    | `pages/landing/LandingHomePage` | LP-01 `7797:7854` / `7815:264459` / `7815:272276`                                          |
| `/how-it-works`        | `HowItWorksPage` (P-01)         | `7797:19953` / `7815:280356` / `7815:286952`                                               |
| `/features`            | `FeaturesPage` (P-02)           | `7797:26426` / `7815:261355` / `7815:262836`                                               |
| `/opportunities`       | `OpportunitiesPage` (P-03)      | `7797:27590` / `7815:303443` / `7815:304934` (+ filters sheet `7815:306490`, `?filters=1`) |
| `/for-parents-schools` | `ForParentsSchoolsPage` (P-04)  | `7797:28950` / `7815:296546` / `7815:297710`                                               |
| `/stories`             | `StoriesPage` (P-05)            | `7797:30021` / `7815:298873` / `7815:299931`                                               |
| `/faq`                 | `FaqPage` (P-06)                | `7797:31009` / `7815:300988` / `7815:302216`                                               |
| `/coming-soon`         | `ComingSoonPage` (CS-01..03)    | `?state=default\|joined\|error` ⚠️ param name is ours                                      |
| `/talent-map`          | `TalentMapPage` (P-07 v2)       | desktop only; states by URL, see below (v1 frame is archived)                              |

URL slugs are ⚠️ ASSUMPTION (not drawn in Figma); constants in `src/constants/landingRoutes.js`.

## Structure

- Shared (`components/sections/landing/shared/`): `LandingNav` (desktop ≥1280 / tablet / mobile + full-screen menu), `LandingFooter` (S11), `FinalCta` (S10), `PageHero`, `KenteStripe` (exact Figma geometry, 740px period), `LandingShell`.
- Home sections (`landing/home/`): Hero, PartnerStrip, HowItWorks, Features (LP-A); Opportunities, MadeForGhana, ForEveryone, Stories, Faq (LP-B).
- Page folders: `howItWorks/ features/ opportunities/ parentsSchools/ stories/ faq/ comingSoon/`.
- Images: `src/assets/landing/` (from the Figma image fills, optimised to webp/png).
- `ComingSoonPage` does not use `LandingShell` (its frames carry their own top bar/strip, no S10/S11).

## Verification (2026-10-22) — ✅ VERIFIED

`npm run build` OK; eslint clean; no horizontal overflow and no page errors on all 10 routes at 320/430/834/1280/1440/1728. Section heights are within ~10px of Figma at 1728 and mostly ±25px at tablet/mobile; leftovers are font fallbacks (SF Pro Rounded/Bricolage absent on the dev machine). Not pixel-diffed.

## Known gaps

- **Icons (home sections S1–S9):** now the exact Figma vectors — REST svg export of the icon instances (`home/LpFigmaIcons.jsx`) plus the feature-card icons the user pasted from Dev Mode (`home/LpFeatureCardIcons.jsx`). ✅ VERIFIED visually. **Inner pages (P-01..P-06, Coming Soon) still use hand-redrawn icons** — 🔶 same export recipe applies (images endpoint, `format=svg`, one id per icon name).
- **Animations/hover:** hero float cards bob 10px, 1.6s ease-in-out alternate infinite (`.lp-float` in `index.css`, from the Figma float variants); Features cards hover = rotate −1° + lime hard shadow (Figma `State=Hover` variant has no readable children, so lift/shadow offset were estimated from its render) — 🔶. Job cards (S5) also have a Figma hover variant that is not built yet.
- **Partner logos** (strip): Figma draws empty 32×32 slots + names; real logo files needed.
- `PageHero` has a fixed 459×402 photo; Figma varies per page (P-03 376×338 desktop, 806×460 tablet…) so hero heights differ (P-01 608 vs 579, tablet/mobile off by 30–130px). No doodle star; kente is 8px (P-02 draws 14px).
- Home hero mobile lacks the iOS status-bar mock (Figma includes it, +47px).
- Coming Soon is ~150px taller than Figma at 1728; success/error states not visually checked. P-04 parents section 78–213px short at tablet/mobile (cause unknown). P-05 "more stories" grid 31px short at 1728.
- FAQ: only first item has answer copy in Figma; audience tabs on S7 only have Recruiters content. Footer links, language switch, filters/heart/sort on P-03 are inert.
- Hidden Figma layers (S5 kente stripe, S6 vertical pattern) not built.
- The old `pages/LandingPage.jsx` + `sections/landing/HeroSection.jsx`/`HeroPhotoCard.jsx` are now unused (not deleted — needs a yes).

## Interactions (2026-10-22) — ✅ VERIFIED in browser

- Nav is sticky (`fixed`; gets a translucent dark-green blurred backdrop after 8px scroll — ⚠️ backdrop not drawn in Figma). Active nav link is bold + underlined as in P-0x frames.
- Underlined links (`.lp-ul` in `index.css`) draw their underline left→right on hover/focus (450ms); footer links use `.lp-ul-hover`.
- S5 job cards: hover → dark border + green hard shadow (from the Figma hover variants' render; offset estimated 🔶).
- S7 audience tabs: all four variants (Students/Parents/Schools/Recruiters) with their copy, photo and sticker colour; copy/photo fade-slide out/in on switch (350ms ease-out). Variant contents were read from renders (REST returns variant components with no children).
- S9 FAQ: all six answers (hidden "expanded" text of the Figma items), independent toggles, 300ms height+fade expand.
- S10 Final CTA (updated Figma): no kente strip, gold "starts today.", sub ends "after the first three stages."; footer has no strip either.
- ⚠️ The Figma file changed after the first pull (CTA copy, strip) — other frames may have drifted too; re-pull before a pixel pass.

## Inner pages — headings & icons (2026-10-22)

- `PageHero`: h1 is Bricolage 600 at 67/50/34px (desktop/tablet/mobile), tracking −0.02em, last phrase gold (`accent` prop); no kente strip at the bottom of any hero (home hero included).
- Section titles on P-01..P-06 use `shared/AccentText` (green `#387440` on light sections, gold `#ffd86b` on dark) with the sizes read from the Figma character overrides (P-01/03/04/05/06: 47/35/32; P-02 deep-dives 40/30/32; P-01 Free-and-fair 37/34/30).
- P-01 icons are the exact Figma paste (`howItWorks/HowItWorksFigmaIcons.jsx`): chip map-pin, stages 5/7/8 (Work, Certificates, Goals), colour trophy (Top Talent), After-profile card 4. Other inner-page icons are still hand-drawn 🔶.

## Inspection pass (2026-11-21) — phase 1

Figma prototype links: the landing frames' nav/CTA reactions all have `destinationId: null`, and the footer / job-card / phone-mock controls have none — every target below is an app pattern or ⚠️ ASSUMPTION. ✅ VERIFIED (REST node JSON of LP-01).

- **Footer (S11)** now links: For students → `/get-started?role=talent`, For parents / For schools / Child safety → `/for-parents-schools#parents|#schools|#child-safety`, For recruiters → `/get-started?role=recruiter`, Skills Lab → `/skills-lab` (signed-in talent) else `/features#skills-lab`, Opportunities → `/opportunities`, About us → `/how-it-works`, Blog → `/stories`, Careers / Press / Contact → mailto `info@ghanatalenthub.com` (subject filled), bottom-row address is a mailto. Cookie policy and Accessibility statement stay inert (no copy exists). ⚠️ ASSUMPTION for all.
- **`#hash` scrolling** on landing pages: `shared/useLandingHash.js` (mounted by `LandingShell`) scrolls to the id once the lazy page renders, below the fixed nav. ✅ VERIFIED (target lands 120px from the top at 1440).
- **Home S5 job cards**: View role / Quick apply use the `/opportunities` card target (`opportunities/jobDestinations.js`): `/job-postings?tab=browse&job=<id>`, through `/login?next=` when signed out. ✅ VERIFIED both states.
- **P-04 phone mock** Approve / Review first → `/parent/review` for a signed-in parent, else `/get-started?role=parent`. ⚠️ ASSUMPTION.
- **P-05 Share my story** → mailto with subject "My GTH story" (no story form exists). ⚠️ ASSUMPTION.
- **Coming soon (joined)**: Copy link copies and says "Copied" for 2s; WhatsApp / X open their share pages; Instagram / Snapchat use the share sheet, else copy. The referral link is still the Figma sample. ⚠️ ASSUMPTION.
- **FAQ accordion card** is one component now: `shared/LandingFaqItem.jsx` (`variant="home" | "page"`), used by home S9 and the FAQ page; the whole card toggles on both. ✅ VERIFIED.
- Still inert: `EN · GH` language button (no other language exists), FAQ search (no results state designed), FAQ topics Assessments / Opportunities / Accessibility (no answers drawn).

## Build queue pass (2026-11-30, "misc" slice) — ✅ VERIFIED in browser at 375 / 768 / 1440

- **Language menu**: the nav "EN · GH" button opens the recruiter `LanguageMenu` (`recruiterDashboard/TopBarPanels.jsx`, new optional `className` prop; English selected, Ghanaian languages "Coming soon"); on the full-screen menu it opens upward.
- **Signed-in top bar**: `isLoggedIn()` replaces Log in / Get started with one "Go to your dashboard" button to `logoHomePath()` (desktop and full-screen menu).
- **Footer pages** (one template, `landing/content/LandingContentPage.jsx`, copy in `ContentPagesData.js`): `/about`, `/blog`, `/careers`, `/press`, `/contact`, `/privacy`, `/cookies`, `/child-safety`, `/accessibility`. Footer links now go there. Copy is short and written from the FAQ, For parents & schools and the onboarding privacy summary; the privacy points are shared (`shared/privacyPolicyData.js`) with the modal. Blog and Careers say plainly that nothing is listed yet. Contact has a mailto form (no backend endpoint). 🔶 LIKELY: wording needs the product owner's read.
- **FAQ**: answers added for Assessments and Skills Lab, Opportunities, Accessibility and languages (written from how the app works); search now filters (`FaqSearchResults.jsx`, `searchFaq` in `FaqData.js`) with a count line and a "No answers" card (email, WhatsApp, contact page).
- **WhatsApp**: `utils/supportWhatsapp.js` + `shared/SupportWhatsAppButton.jsx`: opens `wa.me/<VITE_SUPPORT_WHATSAPP>`; when the variable is empty the button shows "WhatsApp support isn't set up yet" with the email address.
- **Link pages**: `shared/PublicPageFrame.jsx` (logo bar, footer) wraps `/school-links`, `/auth/complete-invite/:token`, `/guardian-consent/:token`; `shared/NoticeScreen.jsx` draws their error screens (not valid, used, cancelled, expired, lookup failed with Try again). Preview: `/auth/complete-invite/demo?state=not-found|used|cancelled|expired|error`, `/guardian-consent/demo?state=bad-link|expired|error`. `ui/InlineState` gained `iconNode` and an amber tone.

## Talent map `/talent-map` (2026-12-29) — ✅ VERIFIED in Chromium

Code: `pages/landing/TalentMapPage.jsx`, `components/sections/landing/talentMap/`, art and map shapes in `assets/talentMap/`. Lazy route. Sample data only (`talentMapData.js`); nothing is requested from a server.

- **Map states in the URL** (kept in step with the controls, replace not push): `view=demand|flows|hotspots`, `map=flat`, `focus=ghana`, `city=Kumasi`, `zoom=62|170`, `lon=-14|46|-44`, `panel=layers`, `tour=1|2|3` (or `kiosk`), `range=7|30`, `hide=`, `flip=` (layers changed from default), `idle=<seconds>` starts the tour on an unattended screen.
- **Below it:** `period=month|year`, `full=jobs,skills,regions`.
- **Keys** (map on screen): arrows spin or tilt, `+` `-` zoom, `F` flat, `G` Ghana, `L` layers, `T` tour, `0` home, `Esc` closes.
- **Touch:** sideways swipe spins, up and down scrolls the page, pinch zooms, tap picks a city.
- **Text alternative:** hidden tables of the map's numbers (`MapDataText.jsx`). Reduced motion stops spin, pulses and ticker.
- **Layout:** the drawn overlay stage from 1280px; below that a single column (header, tabs, globe, controls, totals, ticker, panels). No phone or tablet frames exist for this page, so that layout is ours.
- **Source:** the designer's prototype repo `davidadzato-dev/Interactive-talent-map` (commit efd7715) gave the map shapes (Natural Earth, public domain) and the behaviour; its drawing code was adapted. ❓ NEEDS-CLARIFICATION: the repo has no licence file. Copy follows Figma where the two differ.
- **Differs from Figma on purpose or by limit:** active nav item keeps the site's white underline (frame: gold); the hint reads "Drag the globe or press ← → to spin" (state frames: "... open interactive"); beam glow is lighter; on 1280 to 1727px the globe is smaller so it clears the headline.
