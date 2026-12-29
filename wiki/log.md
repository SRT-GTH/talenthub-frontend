## [2026-12-29] feat | Public Talent map page `/talent-map`

- New page from the P-07 v2 frames: live globe (beams, job demand, talent flows, skill hotspots), Ghana focus, flat map, zoom, layers, auto tour, rankings, skills preview, privacy rules. Nav gets "Talent map" after Opportunities. **All numbers are sample data.** Details: [landing-site.md](landing-site.md).
- ✅ VERIFIED in Chromium: compared by eye with each map frame; no sideways scroll at 320 to 1728; click, key, touch and reduced-motion checks; `lint` and `build` pass; `tests/e2e/home.spec.js` 2 of 2. Not run: the rest of the e2e suite, Safari, Firefox, a real phone.
- Map code is its own lazy chunk (about 274 kB, 95 kB gzip). New dependencies: `d3-geo`, `d3-interpolate`. No WebGL.
- Shared changes: nav link gap tightens below 1440px; `FinalCta` takes `large`; its "No CV needed" sticker sits higher on tablet on every page (it covered the heading).

## [2026-12-29] build | SEO, favicons and link previews

Per-page titles, descriptions, canonical and share tags for 14 public pages; everything else is `noindex`. `sitemap.xml`, `robots.txt`, manifest, icons and share image added; the purple placeholder `favicon.svg` is gone. Stories, opportunities and public data stay hidden while they hold sample content. Details: [seo.md](seo.md).

## [2026-12-24] fix | Sign-up right panels, invited-parent pages, code pop-up

- **School, agency and staff sign-in:** the page is one screen high from 1024px up; only the form column scrolls. The green panel is the shared `SplitPanel` on `SplitPageLayout`: its photos and cards sit on one stage that shrinks as a whole, so positions never change (Gubli's rule: the right panel is never part of the scroll area). Covered by `split-panel.spec.js`.
- **Invited parent (flow B):** the seven pages now draw the finished parent screens with the real ward from the notice link; the old draft pages, their step-list panels and the "Parent / Guardian" pill are gone. No Back buttons, as drawn. No code is sent on the contact step (create-account does not ask for one). Covered by `parent-invited-mocked.spec.js`; the live `parent-invited.spec.js` has the new field names but was **not run**.
- **Parent Done:** no made-up ward. Invited parents see their ward and only what the link says; self-serve parents see no ward card until one is linked. Sample ward on sample pages only.
- **Parent date of birth:** dashes are added while typing (`utils/dobInput.js`, shared with the talent page); impossible and future dates are refused.
- **Talent code pop-up:** a wrong code says "That code isn't right" on every try (Figma `2403:23779`); it said "Maximum attempts reached" with one try left. Covered by `talent-code.spec.js`.
- **Recruiter Done:** no stray comma when there is no name.

## [2026-12-23] fix | Agency, admin and public screens re-checked against Figma after the merge

- ✅ VERIFIED by eye: 415 frames listed (108 public, 192 admin, 115 agency); 8 have no route (superseded v1 pages and design boards), the other 407 were put beside their export. Verdicts: `D:/talenthub-figma/aap/frames.json`; summaries in `public-data.md`, `admin.md`, `agency.md`.
- **The merge had broken:** the admin communities page (crash) and the drawn Site copy editor states.
- **Fixed most widely:** bundled font on public and admin, page backgrounds, live figures in share / download / print, phone and tablet overlaps, reasons on controls that cannot work.
- **Parent home loading note:** a signed-in parent opening `/parent?state=loading` could read the sample names "Abena and Elliot". The names now live in `parentLoadingText.js` behind sample mode, and `session-sample.test.mjs` checks that rule.
- **Shared, opt-in:** `DashboardPageBackground` `variant="plain"`, `BarRow` `valueWidth="wide"`. **Shared for all:** `TrendChart` label spacing, `StackedBar` shows shares from 5 %.
- **New mocked specs:** `public-data-live` (7), `admin-agency-figma` (10). Nothing was run against a real backend.

## [2026-12-23] fix | Institution bulk onboarding against Figma, approval rule, mocked tests

- ✅ VERIFIED by eye: 42 institution frames beside their Figma export: 6 fixed to match, 36 differ on purpose with a reason each. 3 undecided-design frames only reported. Verdicts: `D:/talenthub-figma/institution-bulk/frames.json`; summary in `institution.md`.
- **Fixed:** stepper, headings, photo panel, dialogs, template sheet, validate, confirm and report layout; grey buttons until a step is valid; code dialog rebuilt (15 minute timer, tries left, a refused code must be changed first); district no longer lost when returning to step 1.
- **"I have my file ready" → accreditation is intended** (the backend refuses the import before approval). The accreditation page now says the class list upload is what waits and links back to the template.
- **Failed saves show inside the dialog:** bulk certificates (was hidden behind it), reject a record and ask for more (closed and lost the typed text).
- **Shared:** `Captions` got an opt-in `step` variant; `OnboardingPanel` unchanged.
- **New mocked specs:** `institution-dialogs` (29) and `institution-bulk-mocked` (14). `helpers/institution.js` selectors follow the new placeholders; the live specs that use it were not run.
- Backend gaps added: older bulk endpoint has no approval check, no "finished" email, no SMS codes, no published legal text.

## [2026-12-23] fix | Parent portal: last Figma re-check

- ✅ VERIFIED by eye: 82 parent frames put beside their Figma export (69 "real-fix" plus 13 never re-viewed): 9 match, 52 fixed, 19 differ and are kept, 2 open. Verdict and note per frame: `final_status` / `final_note` in `D:/talenthub-figma/parent-rc/frames.json`.
- **Fixed:** sign-up header gaps, button positions and code dialog; dialog positions; wallet, settings, evaluate and milestone spacing; neutral limits shield; Career Buddy hero, grey chat pane, 616px panel, stepper and ward dialogs (parent only).
- **Shared files:** `Toast` `scrim` (default on), `OnboardingPanel` `panelWidth`, `DialogCard` `lift` (from 640px up, fades to 0 on short windows), `SettingsLayout` `flushTop` renamed `flush` (parent only). Talent home: arrow on "Continue: Portfolio"; the unavailable "Set up my career profile" button now looks disabled.
- ❓ NEEDS-CLARIFICATION, talent home as Emma: "View role" (first card), "Add my project" and "Browse 18 matches" are solid with an arrow in the parent file (`10036:531`, `10036:142934`) and pale in the talent file (`8097:6075`, `8097:6467`). Left pale. The page is mint in both files and cream in the app.
- ❓ NEEDS-CLARIFICATION, talent Career Buddy: its own frames (`5132:43308`, `5264:48150`) draw the same 616px panel and grey pane as the parent's; the talent page still has the narrower panel and lighter pane.

## [2026-12-23] fix | Recruiter leftovers: points sticker, plan glow, navbar dimming, D07 card

- **"+50 pts" sticker removed for recruiters only** (Milestone unlocked, RC-C09): Gubli's decision. Talents keep it. Covered by `talent-milestone-sticker.spec.js` (talent shows it, recruiter does not) and the RC-C09 test. **Other points wording a recruiter can still see, left in place for Gubli to decide (all sample-data / demo screens, none for a signed-in recruiter):** "+10 pts" on the club-joined toast (RC-C05, `CommunityFeedParts`), "+100 pts" on the "is live" toast (`CommunityOwnerPage`, demo only), "+20 pts each" in Grow your network on the demo network page (`circleData.js`; live drops it), the "+20 XP per helpful answer" sticker on the Clubs header art (Playful only). No streak, level or XP counter is drawn in the recruiter shell.
- **Plan page glow:** the plan frames (7374:6764 / 7012 / 7258) draw a red-tinted glow on the left and the gold glow on the right; `DashboardPageBackground` got `variant="onboarding-plan"` (4.7 % to 3.8 %). Our top-left green is a little stronger than Figma's. Image checked.
- **Navbar dimming:** the recruiter sign-up dialogs now dim the navbar and stepper like Figma. `TalentOnboardingLayout` already did this for talent paths after the talent pass; `/onboarding/recruiter` joined them. Talent paths take the same branch as before. Six dialog frames re-captured and looked at.
- **D07 built:** a real trigger exists. A signed-in talent opening any `/recruiter/...` page used to be moved silently to their home; now `RecruitersOnlyNotice` shows "403 · Recruiters only / This dashboard is for recruiters", "Go to my dashboard" and a real 5 second countdown, then moves them (`SignInGate`; only for a talent on `/recruiter`, other mismatches still redirect at once). The frame draws the recruiter sidebar behind the card; we show the card on the plain background, because a talent has no recruiter shell. Spec `recruiter-wrong-account.spec.js` (mocked talent session, writes blocked).
- **10117:50053** was compared on the wrong route. Right route: `/recruiter/job-screening?job=product-designer&dropdown=experience&dropdownItem=2-5` (3.0 %): the open menu matches; the rest differs only in sample job data (selected "5-10 Years", 128 applicants, design copy).
- **D52 / D71 / D72** re-viewed: D71 and D72 match; D52 showed a green "Uploading..." button where Figma draws it ghost and disabled, fixed.
- **Talent-pass shared pieces:** 131 recruiter frames that use them (onboarding, messages, notifications, community, profile, get-started) re-captured: none got worse than 0.5 points; messages (22) and notifications were looked at as images. T-MSG-01 needs no work (copy of the talent Messages v2). The 7958:162080 toast stays open.
- **Tests (mocked data unless noted):** 134 specs in the recruiter set (without Settings) plus login, onboarding-adult, onboarding-minor, talent-onboarding-live and the milestone spec: 133 pass, `login > logs in with an email` failed once under load (it uses the staging backend) and passed alone; Settings specs: 45 pass; the sign-in spec ran signed in with mocked GETs. Lint and Prettier clean.

## [2026-12-23] fix | Talent portal: no control only logs

- ✅ VERIFIED (source scan of every click handler, then eslint and build). A drawn control with nothing behind it now keeps its look, stays focusable, says why (`title`, `aria-disabled`) and does nothing. Shared helper: `src/utils/unavailable.js`.
- **Wired:** wallet receipt "Report a problem" → Contact support; "Ask Career Buddy" (Help pop-over and help article) → Career Buddy; Help-me-reply "Undo" takes the reply back out of the composer; KYC retake upload row → the same step as "Upload a new photo"; Privacy "Choose per skill" → Skills Lab, Verified tab; sample Explore "See all" (For your matches) → Recommended; sample Job Postings notification actions open the role or the list behind the pop-up.
- **Unavailable, Wallet:** receipt download and share, connect my bank, how Cycles work, ledger export, how financing works, courses from your matches, save application, withdraw application, loan agreement, scholarships, pay early, change plan, pause payments, loan statement, message employer, raise a dispute, copy details, employer letter, WhatsApp share, payday split, add money, edit goal, move to balance, boosts guide, new pot, statement download, ask for a top up, forgot PIN, add account.
- **Unavailable, elsewhere:** reply "shorter" / "more formal" / other tones / undrawn ideas, read-aloud speed, "View role" on a request card, writing-help chips, lower-quality card copy, demo certificate share and download, Explore "See all" and sort, change account type and avatar, verified skills PDF, choose per skill, disconnect Google, article feedback, related articles, WhatsApp support, suggest an article, games history, assessment rows with no detail, phone country code, "Invite a friend" after sign-up, Career Buddy edit message (and "Try again" where nothing regenerates).
- Recruiter, parent and institution behaviour is unchanged (the shared Help and Career Buddy pieces opt in for talent only).

## [2026-12-23] fix | Career Buddy (engagement canvas) re-compared with Figma (both looks)

- ✅ VERIFIED by image; verdicts and notes per frame in `D:/talenthub-figma/talent-rc/buddy/frames.json`, summary in `report.md` there.
- Fixed: opportunity match cards redrawn as the light "Buddy match card" (IPMC first; save stays visible and disabled with a reason); talent composer says "Write a message…"; welcome eyebrow and card label in Bricolage Grotesque; section and mode card titles in Bricolage; Focused talent bot lines have no bubble; the delete-chat icon badge no longer stretches; the milestone share dialog's two buttons now close it; "Add Experience" in the profile panel is disabled with a reason.
- Signed-in check: `tests/e2e/talent-buddy-live.spec.js`.
- ❓ NEEDS-CLARIFICATION: Buddy picks (BP-01 to BP-05) and Buddy games (BG-01 to BG-07) are drawn in Figma and not built.
- Later the same day (`✅ VERIFIED` by image): Focused escape-room type sizes, hero label on one line, Bricolage headings in the voice picker, opt-out dialog and talent profile panel, voice picker layout, and the game store's "Showing results for" line now follow Figma.

## [2026-12-23] fix | Talent Profile, Job Postings, My Learning and Notifications re-compared with Figma (both looks)

- ✅ VERIFIED by image (contact sheets): 278 comparable frames, all captured and looked at; 123 match, 24 fixed, 131 differ with a note (`D:/talenthub-figma/talent-rc/profile-jobs-learning-notif/frames.json`, summary in `report.md` there).
- Fixed: job cards (unmatched state, nudge, chips, featured border, saved rows), Browse toggle, quick-check feedback and retry, profile share flow (stickers, PDF privacy note, LinkedIn banner QR), dimmed cards behind the About editor; unavailable buttons now say why.
- ❓ NEEDS-CLARIFICATION: certificate share / Add to LinkedIn dialogs are drawn but not built (no backend); Figma says "Opportunities", we say "Job Postings".

## [2026-12-23] fix | Talent Home, Wallet and Streak re-compared with Figma (both looks)

- ✅ VERIFIED by image: 190 comparable frames captured and looked at; verdicts and notes in `D:/talenthub-figma/talent-rc/home-wallet-streak/frames.json`, summary in `report.md` there.
- Fixed: discoverable-state CTAs are the pale tertiary buttons, Playful streak figure on Home, empty wallet behind "Wallet activated" (no tabs; full width with the collapsed rail), W-03 address field width, Cycles tab count behind Redeem, Focused Career Buddy drawer header (white) with the Playful "AI GUIDE" sticker, Stop pill while Buddy is thinking, streak pop-over focus ring and one-line message.
- ❓ NEEDS-CLARIFICATION: the expanded Career Buddy (NU-05) is not built; Help on `/home` still shows the Notifications questions; the nav streak pill and My Learning chip do not follow `?streak=done|lost|new`.

## [2026-12-23] fix | Skills labs, arcade games and personality games drawn on the profile-building canvas

- ✅ VERIFIED by image: 160 frames (SK-05 to SK-18h, SA-02 to SA-12, PA-03 to PA-12, both looks): 116 fixed, 44 differ with a note (`D:/talenthub-figma/talent-rc/engagement/frames.json`).
- Routes from the journey (`/profile/filling/...` or `?from=engagement`) now get the "Change input mode" button (opens the existing `ModePickerModal`), and `engagementCanvas.css` gives them the white Playful page, inked cards, answer chips without tick/cross, a one-arrow retake icon, Focused stickers and outline-free map stops. The rules are scoped to `html[data-eng-canvas]`, so the Skills Lab's own screens are unchanged.
- ❓ NEEDS-CLARIFICATION: Figma writes "Crew" for Kwame Nkrumah Circle on the Trotro Rush map (both canvases); we keep "Circle". Result dialogs draw the footer button behind them enabled; ours is disabled.

## [2026-12-23] fix | Talent sign-up and log-in (18+ and under 18) re-compared with Figma (both looks)

- ✅ VERIFIED by image (contact sheets): 316 comparable frames, all captured and looked at; 4 match, 109 fixed, 203 differ with a note (`D:/talenthub-figma/talent-rc/onboarding/frames.json`, summary in `report.md` there).
- Fixed: header meter values and looks, navbar dimming behind talent dialogs (talent routes only), cream background bleached by the opaque grid, Playful CTA labels, under-18 gold Parent step, Terms Accepted shield, wrong-code art, Focused tutorial video, login and address headings.
- Signed out flows tested against mocked answers: `tests/e2e/talent-onboarding-live.spec.js` 12 pass, no sideways scroll at 375 / 768 / 1440. `onboarding-adult/minor.spec.js` progress values updated but not run (they need the staging API).
- ❓ NEEDS-CLARIFICATION: the "Parent contact Saved" dialog is drawn but not built; input-state frames show inline errors and a "Complete All Fields" CTA that ours only shows on submit.

## [2026-12-23] fix | Skills Lab, Games v2 and My Assessment re-compared with Figma (both looks)

- ✅ VERIFIED by image (contact sheets): 350 comparable frames, all captured and looked at; 145 match, 98 fixed, 107 differ with a note (`D:/talenthub-figma/talent-rc/skills/frames.json`, summary in `report.md` there).
- ✅ VERIFIED (Figma REST): large headings carry a per-character size override. Declared 40px is drawn at 34px, declared 44px at 37px, declared 32px at 29px. Read `styleOverrideTable` before copying a font size. Lab question and result-dialog headings now use the drawn size; the earlier idea that the bundled rounded font was too wide is wrong.
- Fixed also: hub category order, top bar spacer, disabled footer and game buttons, game tile borders, hint ring, line-number colour, hidden score toggle, "Ranked" subtitle, and a sample "played" value showing to signed-in users.
- Signed in: `tests/e2e/talent-skills-live.spec.js` (mocked GETs) 14 pass, including no sideways scroll at 375 / 768 / 1440.
- ❓ NEEDS-CLARIFICATION: the contrast quiz (UI/UX Q5) now paints its sample labels with the Figma colours, so two captions no longer describe what is painted. "My games history", some assessment rows and library card actions only log when pressed.

## [2026-12-22] fix | Talent profile filling / gamified engagement re-compared with Figma (both looks)

- ✅ VERIFIED by contact sheets: 310 comparable frames, all captured and looked at (48 match, 70 fixed, 192 differ with a note; `D:/talenthub-figma/talent-rc/engagement/frames.json`). Most "differs" are the Skills Lab and arcade game screens owned by the Skills Lab area. The 'Change input mode' icon difference (shared `EngagementTopNav.jsx`) is noted per frame but does not set the verdict.
- Fixed: journey map (gold finished road, trophy medal), Focused hero stickers, goal icon sizes, dashed example cards and upload zone, pitch footer and doodles, arcade dialogs, personality step line and intro buttons, arcade progress row wrapping at 375 px. Inert buttons are now disabled with a reason.
- Signed in: `tests/e2e/talent-engagement-live.spec.js` (mocked GETs) 13 pass.
- ❓ NEEDS-CLARIFICATION: dialogs are vertically centred (Figma places them higher); avatar preview art is a different illustration from Figma.

## [2026-12-22] fix | Talent Messages, Clubs / My crew, Settings & Account re-compared with Figma (both looks)

- ✅ VERIFIED by image (contact sheets): 286 comparable frames; 188 match, 41 fixed, 57 differ with a reason (`D:/talenthub-figma/talent-rc/messages-community-settings/frames.json`). Shared shell differences (rail badges, public-profile card over the nav) are not counted per frame.
- Fixed: message notice widths, confidential chip, interview row preview, language panel ring and modal bubbles; mentor member button "Learn from"; one TOP PICK sticker; "Learning from" chip; Focused comment-input shadow and dialog ring; "Club replies" copy; Save disabled on an invalid email; "Requested · check your email"; demo "Your requests" row; "Opportunities" shortcut label.
- ✅ VERIFIED T-MSG-01 on the recruiter canvas is a copy of the talent file's Focused T-MSG-01 (512 of 516 layers identical, only two badge sizes differ), so the current talent inbox is already built at `/messages`. ❓ NEEDS-CLARIFICATION: redirect or retire `/recruiter/messages?view=talent`.
- Open: the signed-out demo Help links lose `?demo=1` (`HelpPopover.jsx`) and land on sign-in for `?help=article|report|contact|sent`; live contact form has no screenshot / reply-method / device-info controls.

## [2026-12-22] fix | Recruiter pass 2: real differences fixed, earlier "all within 0.5-5.4 %" claim corrected

- **Correction:** the entry below said every frame was 0.5-5.4 % apart with 0 code changes. That was wrong. Re-checking 69 frames by eye gave 22 that match and 47 that differ; the causes are fixed or listed here. Counts now come from the last valid capture per frame in `allres.jsonl` (a capture counts only if it has a percentage, a non-blank page and no error): 348 of the 399 frames have one (the other 51 are components and pieces of bigger frames). Of the 348: 68 under 3 %, 237 at 3-6 %, 34 at 6-10 %, 9 at 10 % or more (highest 17.4 %); all 9 are dialog frames where Figma's tall frame draws the dialog near the top and ours centres it (looked at 7249:77582, 10195:92692, 10194:23552), or the old talent-style Messages frames. The percentage is a hint, not a verdict; the verdict is the image.
- **Fixed (recruiter only):** onboarding shell (white page with the two ellipse layers and the grid, content centred, plan subtitle on one line); dashboard dialogs D31 (feedback), D51 (upload: real KYB document rows with status chips, drop zone with the privacy line inside, ghost Upload while disabled), D52, D71 / D72 (footer buttons 48 px, icon beside the label; invite Role is a select); feedback no longer pre-selects Strong for a real account; D03 sidebar skeleton while the org switches; D06 read-only banner sits under the hero (was above it); CT-04 template category list grows the dialog so "New category..." can be reached; RC-NW10 banner beside the tabs; RC-NW11 empty state full width (no right rail); RC-NW02 note box takes focus and shows its halo, no black ring round the whole dialog (keyboard focus on controls kept); R-MSG-01 "Help me reply" panel restyled to Figma (title, Close, three ideas with Use, note "Nothing is sent until you press send"). Also fixed a blank-page crash I introduced in Messages empty states (`conversation?.name`), caught on capture.
- **"Help me reply" was not inert before:** it already opened three short ideas that fill the composer; this pass restyled it to Figma and added `?reply=ideas`. The ideas are fixed local templates, editable, and never send themselves. No recruiter reply-suggestion endpoint exists (`wiki/backend-integration-gaps.md`).
- **Shared files:** `DashboardPageBackground.jsx` gained `variant="onboarding"`; only the recruiter onboarding shell uses it, other variants render the same markup (users: Admin/Agency/Institution frames, DashboardShell, RecruiterLoggedOut, TalentSearchFilterBar and many talent and parent pages). Before/after captures (stash on and off, 1440 wide): talent home, parent, community, circle and modal, profile are pixel-identical; institution, agency and admin show their sign-in page when signed out (also identical), so those three dashboards were not drawn. `styles/talentA11y.css` is unchanged (the first edit was reverted). `CircleDialogShell` and `CirclePage` branch on the recruiter path only (talent circle identical). `jobFormControls.jsx` `Select` grows its dialog only inside `[role="dialog"]`; its users are the recruiter job forms and dialogs only.
- **Still differs, with reason:** onboarding dialogs (OTP, loader, verified, request sent, org created, payment): the navbar is not dimmed by the overlay because the shared talent onboarding layout isolates it (shared with talent, left); R00 get-started shows the Focused/Playful pill and "Watch Tutorial" that the recruiter frames do not (shared page); 10068:41190 (D07) draws a "This dashboard is for recruiters" card for a talent account, ours shows the no-organisation dashboard (the frame is for a talent signed in; not built, no route); 7249:83993 / 84379 / 85147 / 85536 and T-MSG-01 draw the old talent Messages design on the recruiter canvas (talent pass, not changed); the "Milestone unlocked" dialog (10194:23552) draws "+50 pts" in Figma and ours (WP-R2-08 decision); the 7958:162080 toast stays an open question; dialogs in tall Figma frames sit higher than ours.
- **Viewed vs number:** every one of the 348 captured frames was looked at as an image; 69 re-checked plus 24 earlier plus about 20 more at full size as side-by-side pairs, the rest as contact sheets (both halves about 400 px wide: that shows layout and content, not 1 to 2 px details). 0 frames were judged by the number alone. Frames recaptured after a fix were looked at again singly.
- **Tests and checks:** new `recruiter-changed-screens-live.spec.js` (signed in, mocked GETs, writes blocked: upload dialog lists real KYB rows, feedback not pre-filled, onboarding plan draws) 3 pass; `recruiter-messages-frames.spec.js` gained a real reply-ideas test (open, Use fills the composer, nothing sent, Close works); `recruiter-community-network.spec.js` NW11 now asserts there is no rail. Messages, community network (12), dashboard, onboarding frames and job-postings frames specs all pass (4 network tests failed once on a cold dev server and passed on re-run). `npm run lint` clean, Prettier clean, build to D: ok, no horizontal scroll at 375 / 768 / 1440 on 13 changed routes.
- **Open for Gubli:** points and streaks that Figma still draws vs WP-R2-08 (also "+50 pts" in Milestone unlocked); Figma D50 frame is cropped; who fixes the shared onboarding header dimming and the R00 pill.

## [2026-12-22] fix | Parent Settings › Security crashed for a signed-in parent

- **Cause:** the disabled Google row (`28f2d927`) read `signIn.google.title`, but a signed-in parent has `google: null` (ADR-15), so the page went blank. The demo suites have a sample Google account and missed it.
- **Fix:** the row has its own title. New `tests/e2e/parent-settings-live.spec.js` opens all seven Settings tabs signed in, with mocked GET answers and writes blocked (7 pass; the Security test fails on the old code). `parent-settings.spec.js`: 18 pass.
- **Seen on screen:** Google and 2-step rows are visible, disabled, each with its reason.

## [2026-12-22] fix | Recruiter portal re-compared with Figma after the partner merge

- **Scope:** 379 source files changed since the last compare, including shared chrome (`ui/`, `shared/`, dashboard shell), so every frame counted as affected: 399 frames on the 10 recruiter canvases, of which 347 are 1728-wide screens that were compared one by one (348 now have a valid capture); the other 55 are components, section wrappers, old prospecting copies or frames that are part of a bigger frame (nothing to compare on their own). `✅ VERIFIED` (measured).
- **Result (CORRECTED 2026-12-22, see the entry above): this first claim was wrong.** It said 344 compared, 0 app code changes needed, every frame 0.5-5.4 % apart (font metrics, the shell's name, dialogs centred in the viewport instead of the taller Figma frame). A re-check of 69 frames found 22 match and 47 differ, with causes listed in the entry above. Original wording kept for the record: every frame is 0.5-5.4 % apart (font metrics, the shell's name, dialogs centred in the viewport instead of the taller Figma frame). Frames first read as high were a wrong comparison route (talent profile `/people/...` needs `/recruiter/community/people/...`, Settings Invite role-menu frame needs `tab=team`, pipeline `SEL` / `SC` placeholders) or a page still loading; each was re-run and now matches.
- **Pairs looked at myself:** the 69 re-checked frames plus the earlier 24 side-by-side images (D42, D50, D23, TS-01, TS-12, TS-17, CT-03, RC-NW02, RC-NW10, RC-C09, RC-C10, R04, R04b, SR-05, SR-09, SR-26, messages dropdowns and the Career Buddy frame, among others).
- **Real differences kept on purpose:** "· +20 pts each" under Grow your network and "Hiring streak reminders" in Notifications, "Top Recruiter" and "+50pts" in the profile menu are not drawn (WP-R2-08, no gamification for recruiters); the logged-out heading drops "Joel" when no name is known (ADR-08).
- **Overflow:** no horizontal scroll at 375, 768 and 1440 on 12 recruiter routes (there are no phone frames).
- **Signed-in mocks:** bulk move, extend offer (drag to Offer extended), hired column and handoff toast open with the right copy; Save template with an empty form is disabled with the reason shown (recorded in recruiter-click-through).
- **Tests:** 154 recruiter specs: 138 passed first run, 16 failed: 4 were load flakes (pass on re-run), 12 were stale specs (they expected gamification copy, or opened Settings signed-out without the demo flag). Specs updated; all pass now. `npm run lint` clean, build to D: ok. Settings specs need a dev server on `127.0.0.1:5199` (`--host 127.0.0.1`).
- **Open for Gubli:** keep no-gamification where Figma still draws points and streaks (suggest: yes, update Figma); Figma D50 frame is cropped (content ends at the verification card).

## [2026-12-22] fix | Parent portal re-compared with Figma after the partner merge (uncommitted)

- **Scope:** 132 commits and 40 parent source files changed since 2026-11-29, including shared chrome (sidebar, top bar), so every frame counted as affected: 183 frames compared (sign-up 54, home / wards / flags / opt-out / link ward / review 59, evaluate / wallets / notifications / settings / help / buddy / career buddy 70), plus 19 signed-in views with mocked GET responses in the backend's real shapes and 9 phone captures. No phone frames exist in Figma for any parent canvas. Two talent-flow placeholder frames (7958:184429, 7958:184665) have no parent screen and were skipped.
- **Result (my classification of the agents' tables):** 112 match unchanged, 43 fixed and now match, 28 still differ for a stated reason (sum 183).
- **Fixed (21 files, all uncommitted):** page content sat about 11 px low on Home, wards, ward, review and help (stray top padding removed); sidebar card 327 px and small text 11/12 px; top bar 88 px; greys `#6b6b6b` on tabs and subtitles (`UnderlineTabs` is used only by parent pages); link-ward spacing and sign-up toast size (existing `Toast` options, `Toast.jsx` untouched); Evaluate start, question, result, loading and error restyled to PE-01 to PE-05, with a Discard on the resume card (existing `POST /parent/evaluations/:id/discard`, with a confirm; Figma PE-01b draws it); Ask Buddy "Stop generating" pill also while thinking (PB-01); sidebar "2 fixs" typo and a double count ("2 fixes" showed "4 waiting"); PW-08b expired request state (demo only, the API has no expiry).
- **Still differs, with reason:** Home frames draw a sage page background, ours is cream (other parent frames are cream: looks like a Figma inconsistency); My wards legend card also shows on PW-08b / 15b / 08c; a Search button on PW-07 / 07c that Figma does not draw; link ward 2939:48804 draws a grey Confirm and 78 % progress where ours is green and 57 %; Done and Flow B welcome (Figma draws an older header or a text lock-up); Flow B verification step off by design; Security loading (ours opens the dialog at once); PN-05 / 06 / 07 (phone mock wrapped in a page); CB-09 (photo); heading width (Figma's Bricolage looks narrower: 434 px vs 468 px, font cut, not CSS); bell panel does not light Notifications in the sidebar; modals centred where Figma places them freely.
- **Verification:** 59 slice-2 frames re-captured and diffed by a second agent, 43 pairs looked at (all Home, My wards, ward page and chrome, plus 15 more), which found and fixed one more Help padding; 33 frames re-run for sign-up and slice 3 with no change over 1 point (the 1920-wide frames use an adapted `cmp.mjs`). Lint (`eslint src tests`) and `vite build` to D: pass. Mocked parent specs (12 files): 342 passed, 14 failed in the first run; 4 passed on re-run and 5 passed when run alone on a warm dev server (cold-start timeouts under load); 5 fail identically on a clean copy of HEAD, so they predate this pass (top-bar accessible names, Help icon now opens the search panel, To review "approve then Undo" strict-mode on two Review buttons, PS-06b logged-out copy, log-out flow "See you soon, Emma").
- **Open decisions for Gubli:** keep the partner's bare logged-out page or the Figma dimmed chrome; keep real-data link-ward copy and neutral "Your ward's talent story"; short loading state on the Security submit; the top-bar search placeholder (partner's "Search your wards, reviews, wallets, help…" vs Figma "Search opportunities…"); Home background colour; whether the 5 partner-caused spec failures get fixed in the specs or the code.
- **Facts settled:** the parent tutorial shows a video view (4 chapters, "Got It") that leads into a 4-step stepper (Back / Next / Done), so both Figma designs are built (step 1 reads "Your ward is already live", not "Pick your role"). Flow B skips the Ghana Card ID check, not contact verification: the backend sets the invited parent verified only when the email matches the invite, else at first login by a code to that email, and nothing in it requires an ID check, so a real parent can finish sign-up without one (the phone number is stored without a code in that call path).
- **Not done:** nothing committed (held until Gubli decides); real write flows and the test account were not used for pixel comparison; hover and focus states, and widths other than 1728 / 1440, were not compared; the bell badge count was not reproduced with the mocks.

## [2026-12-23] fix | Parent portal: every frame viewed next to Figma (182 pairs), real differences fixed

- All parent frames were re-captured on HEAD 12d6fcb5 and every Figma/ours pair was looked at on contact sheets (sign-up 54, home / wards / review 59, evaluate / wallets / settings / buddy 69). Verdicts per frame: `D:\talenthub-figma\parent-rc\frames.json`. 45 match, 137 differ: 69 real-fix frames found, 34 product decisions, 32 Figma quirks, 2 backend or data.
- Fixed here: ward-page tab count chip amber when active; 12 px extra top room removed on Settings, Help article and Wallets; Evaluate and Wallet row pitch 83 px; top-up amount "50.00"; parent login subtitle 482 px wide; Security heading breaks "Create a / strong password"; OTP empty boxes show "-"; Data Processing consent accent green.
- Buttons that did nothing are now visible and marked unavailable with a reason: Invite a teacher, Change photo, Invite by SMS, Help related links without an article (see backend-integration-gaps.md).
- Not fixed, listed for Gubli: Career Buddy hero font, panel width and stepper (shared profileFilling files), Flow A page vertical rhythm (24 px header gaps vs about 12 / 20 / 18 in Figma), wallet / Evaluate dialog height, bell panel row height, the welcome left-panel tint, talent home buttons (TC-01 / 02, talent side).

## [2026-12-22] fix | Parent portal: owner decisions applied

- Home with wards uses the sage page background (`#e1eae2`, Figma PD-01 / 01d / 02 / 07); the My wards "Statuses" legend card shows only on PW-01 (hidden on PW-08b / 08c / 15b); the top-bar search placeholder reads Figma's "Search opportunities, skills, communities…"; the sidebar lights Notifications while the bell panel is open (PN-01).
- Logged-out page: the dimmed parent chrome of PS-06b with the fixed nav labels only, and no name, ward or account detail ("See you soon", no first name). Specs now expect that.
- Security tab (signed in): the two-step row and the Google row stay visible, disabled, with a plain reason. The sign-up Security step has no network request, so there is nothing for a spinner to wait on (none added, no artificial delay).
- Kept as built: real-data link-ward copy, wallets "not available yet", tutorial step 1, ".com" placeholder, Evaluate Discard, the Search button on PW-07 / 07c.
- The 5 specs that failed on a clean HEAD: top-bar names, Help icon and approve-then-Undo failed only because the new search placeholder contained "reviews" / "help" (the placeholder change fixes them, no spec edit); the two logged-out specs changed to the new no-name copy.

## [2026-12-22] feat | institution: six differing frames brought toward Figma, ten data frames checked with mocked API

- Commit `35546df7`. 11.2.2d: bad rows editable in the dialog ("Check again" re-runs the check on the edited cells, client side only). 11.2.4g/4h: review step (Was/Now table, summary) after the entry step. 11.3.1a: Details are a first step, Who can apply matches Figma. 11.3.2e: Board PDF (opens the board report print view) or CSV; Alumni stories row disabled with a reason (no endpoint). 11.2.4f: real revoke already lands on the list with the toast (verified); the `?state=revoked` URL shortcut still shows the detail page.
- Mocked checks (Playwright route interception, GET only, all writes aborted): 11.2.1c, 2i, 2l, 2.3f, 3.2c, 3.2d, 3.3d-g. Aggregate-only view renders (no Figma frame).

## [2026-12-22] verify | institution Figma comparison, 60 frames on the real account

60 of 60 compared, 42 match, 18 differ (reasons in wiki/institution.md, new section). Fixed the student record avatar stacking and the lone Overview tab.

## [2026-12-20] feat | Roster levels and year groups (add-one form, tabs, filter)

- Deleted the unused `useParentNotifications.js` (nothing imported it); kept the institution home Customise button (owner decisions).
- Add one student: level, year group, gender, student ID, Ghana Card per the platform rule, student phone, parent contacts; sent through the import endpoint as one row (the single-add endpoint only knows Form 1-3). Roster tabs are the year groups present, with a Level filter; rows, transfer dialog, record and home table show the year group label. Edit record shows the year group read-only for students with a level.
- Needs backend: level and grade on add/update, per-year-group counts. Tests: `tests/unit/roster-levels.test.mjs` (8 pass). Not driven in a browser (needs a signed-in institution session).

## [2026-12-20] fix | recruiter dialog pass, round 3 (backend back up)

Fixed: Settings > Hiring "Choose screening" listed sample names ("Senior design screening" etc.) for a signed-in recruiter; it now lists their own saved criteria plus "No screening". Help > Report a problem no longer shows the sample "Kwame A. · applicant · Senior UX Designer" line when signed in. Tested live and fine: hiring location/screening pickers and the four auto-message editors (Esc closes), accessibility switches + Save/Cancel, Export CSV (toast), device log-out row, Contact support, Report dialog (Esc, outside click), template builder pickers (category, screening) and Preview toast, Ask Hiring Assistant. By design: Pause hiring is disabled with a reason when signed in (no API). Still data-gated: bulk move, extend offer, hired, handoff (the one candidate is in Interview until 22 Dec). ✅ VERIFIED

## [2026-12-20] fix | recruiter dialog pass, round 2

Fixed: JT-03 frame (the partner's WP-R2-05 had also stripped "1,240 talents nearby" from the demo location list, which Figma shows; restored for demo frames only, signed-in recruiters keep the count-free LIVE_LOCATIONS); Talent Search suggested skills no longer show invented "In 74% of top matches" when signed in (control and skill kept); archived-conversation banner no longer says "Ama" on a real thread. Tested live: Help me reply, archive and unarchive, thread menu items, settings change-password dialog, billing links. Blocked: the local backend stopped and port 3000 now serves another project, so remaining data dialogs could not be driven. ✅ VERIFIED

## [2026-12-20] fix | recruiter dialog pass with live data

Local backend, TEST recruiter built through the app (org, onboarding, 1 live job, 1 draft, 1 applicant from the test talent). Driven live: pipeline card menu, drawer, Not progressing, Schedule interview (+ Book / keep editing confirm, interview card), job card menu, Pause, Close posting, Duplicate as template, Delete draft, messages thread/sort menus, talent-search filter dropdowns. Fixed: job-card menu and messages thread menu now close on Esc and outside click. Open: Schedule dialog ignores Esc/backdrop (opens a Cancel confirm instead, by design); JT-03 e2e frame fails on the merged branch with or without these edits (job form skills change). ✅ VERIFIED

## [2026-12-20] merge | origin/main into fix/real-backend-role-passes

- Ten conflicts. Admin notice: partner's 2-step card plus our fallback. dashboardNav: partner's badge helper (signed-in sessions with no recruiter shell show none). Parent notifications panel and home loading: kept ours (same kinds and chips as the page; no ward names when live); partner's `useParentNotifications.js` is now unused. Game run: ranked-used comment only. Institution: partner's import options (level, year group, file name), aggregate-only roster, notified / opted-out consent statuses; home keeps our Customise layout and gains the partner's aggregate view and optional-accreditation note.
- Wiki lines on roster levels, loading names and the admin 2-step notice updated.

## [2026-12-20] fix | Owner decisions on the assumption review

- Org size bands, pitch length and opt-out reason: kept as built; markers reworded.
- Pitch 18+: the backend has no age check on submitVideoPitch (only hides the stage for JHS); logged as a backend need.
- Cooldowns: only games enforce one (7-day ranked, GAME_COOLDOWN / RANKED_USED with nextRankedAt, 403 AGE_RESTRICTED); assessments have unlimited retakes and no caps in the API. Frontend now maps RANKED_USED to the cool-down notice and hides a useless Try again on AGE_RESTRICTED. Test: tests/e2e/game-gate-states.spec.js (3 passed).

## [2026-12-20] check | ASSUMPTION review, sweep complete (all areas triaged)

- **Method:** every area was triaged by marker text. About 95% say "Figma does not draw this" (copy, menus, extra options, phone layouts, mock data); a user story cannot settle those. The 11 backend story files (Engagement 1-3, Highlighting 2, Job Prospecting, Onboarding, Guidance, 3 analysis files) were searched for each behavioural marker.
- **Docs silent (markers left):** Skills Lab games (282), public data (80; no story mentions it), admin (143; 4 passing mentions), agency (53; only onboarding/MFA), recruiter settings (38), community copy, notifications, talent jobs/learning/assessment screens, parent wallets, landing.
- **Contradictions for the owner, not changed:** see wiki/backend-integration-gaps.md "Assumption review". Pitch length (docs 90 s, Figma 60 s), parent opt-out reason (docs required, build optional), org size bands, retake cooldowns not built, minors blocked from the pitch not built.
- **Final tally:** 1,098 markers at start. Settled 4, behaviour changed 2, 5 owner decisions, about 1,090 left.

## [2026-12-20] check | ASSUMPTION markers vs backend user stories (first pass)

- **Count:** 1,098 markers in 636 files. Largest areas: talentSkillsLab 282, admin 143, parent 94, publicData 80, agency 53, talentCommunity 51, institution 43, profileFilling 42, recruiterSettings 38. Most say "Figma does not draw this" (copy, menus, extra options), which the user stories cannot settle.
- **Docs read:** the 8 files in srt-backend docs/wiki/user-stories and the 3 in docs/user-story-analysis. GTH_Highlighting_Batch1 is empty in the repo. No doc mentions the Skills Lab games, so those 282 stay.
- **Settled (marker replaced by a doc note): 4.** Contact-verification OTP by SMS and/or email; recruiter company-size bands; pipeline "Move to" list and next-stage order (the 8-stage workflow).
- **Changed: 2 behaviours.** Institution contact step and parent security step now enforce the documented password rule (8+ characters, 1 upper, 1 lower, 1 number) with the recruiter step's Figma wording. Company-size top band now reads "500+" (was "501+"). Test: tests/e2e/password-rule.spec.js.
- **Conflict for the owner:** recruiter Settings size bands (11-49, 50-200) differ from the docs (11-50, 51-200); Figma draws "50-200". See wiki/backend-integration-gaps.md.
- **Left:** about 1,094 markers (docs silent or Figma-only gaps). Not done yet: talentCommunity, notifications types, parent, publicData, agency, admin sweeps.

## [2026-12-20] check | Admin portal on real data (local backend, real Super Admin)

- **Method:** real sign-in (Super Admin from the backend env, OTP bypass code), 34 routes at 1440 and 375 with every API call recorded, a click sweep of the safe buttons, and the institution accreditation review driven against the test college left by the institution pass.
- **Works (real data):** sign-in, home, accounts list, moderation (empty queues), verification queue (empty), reports, live ops, observability, comms, support, billing, AI usage, site copy, product names, handbook, and the Settings > Organisations accreditation review (list, open, 7 documents, View file returns base64 JSON, approved status shown).
- **Fixed:** a 403 `TWO_STEP_REQUIRED_FOR_AREA` (Settings, Staff accounts, Audit log for staff without 2-step) read "Your role can't see this"; now "2-step verification needed" with a Set up 2-step link. The profile card said "2-step sign-in on" for an account without 2-step; it reads the sign-in set-up hint now. Home stats strip overflowed at 375 (three fixed 150px columns); now fluid. Stale ASSUMPTION headers settled (real staff session, content_editor exists, real account detail).
- **Not verified:** Staff accounts, Audit log and Platform config content (blocked by 2-step on the shared Super Admin; not enrolled on purpose); every write that emails people or is hard to undo (decide, suspend, delete, bulk send, publish, staff create).
- **Open:** see wiki/backend-integration-gaps.md section "Admin real-backend pass".

## [2026-12-19] check | Agency portal on real data (local backend, real agency admin)

- **Method:** real sign-in (temporary password changed, code 123456), then every agency route at 1440 and 375, plus a click sweep of Demand, Home, National, Queries, Data requests, Programmes and Settings. Network and console recorded per page.
- **Result:** 28 routes x 2 widths, 0 failed API calls, 0 console errors. Demand (skills, trends, success), national, regions, compare, districts, report, settings, analysts, keys, audit, queries, MoU all answer 200 and draw real data. Saved-query create / refresh / delete, API-key create / revoke, districts CSV and welcome-seen verified against the real API.
- **Fixed:** national filter row (Show by) overflowed sideways at 1440 with the rail open (idle nowrap moved from xl to 2xl); suppressed hero text ("<5 hired or placed") shrinks; stale MOCK / ASSUMPTION headers on settings, demand and trend data files replaced by what the backend settled; unused agencyCoreData.js mock removed.
- **Follow-up:** Settings Change / Upload seal / Cancel checked directly: all three work (sweep artefact); seal is preview-only because the backend has no field. 375 skeleton pages load fully with a longer wait.
- **Open:** see wiki/backend-integration-gaps.md section 7 (agency real-backend pass). UI-driven writes (data request, programme, analyst invite / remove, MoU upload, sign-up) not exercised.

## [2026-12-18] check | Institution portal on real data (local backend, real account)

- **Method:** real sign-in, accreditation uploaded and submitted through the UI, approved by a Super Admin (Gubli's session), then every institution screen driven against the real API at 1440 and 375. Details: [institution.md](institution.md) › Real-backend pass, [backend-integration-gaps.md](backend-integration-gaps.md) › Institution real-backend pass.
- **Fixed:** roster aggregate-only 403 copy, "· joined" with no pronouns, credential dialog errors shown behind the modal, public verify of a short ID, guardian consent wording (backend is opt-out), CSV import `fileName`, stale mock-session comment, institution-bulk spec wait for the 403.
- **Open:** roster levels / year groups and the 10,000-row rule are not in the UI (needs a design); dual approval, transfer acceptance and SMS were not exercised; `institution-bulk.spec` cross-institution step hits 403 MFA_ENROLMENT_REQUIRED for the shared second account. eslint clean on changed files; vite build to D: passes. Nothing committed.

## [2026-12-17] fix | Recruiter controls: freelancer, Message, Next candidate, Copy link

- Continue as freelancer (signed in) opens Create job; candidate Message opens the inbox with the candidate's conversation selected when it exists; Next candidate steps through the search list; Copy link in the published dialog confirms with Copied; Messages badge shows real unread. Preview as talent left (no design). Nothing hidden. eslint clean on the 4 changed files. Details in recruiter-click-through.md. Nothing committed.

## [2026-12-17] check | Recruiter dialogs with the real account

- Drove about 70 of 241 dialog states (Esc, backdrop, every button): all close correctly; destinations correct. Pipeline and message dialogs need applicants and conversations the account lacks. Fixed a blank posting dialog for unknown postings. Details in recruiter-click-through.md. eslint clean on the changed file; nothing committed.

## [2026-12-17] fix | Recruiter click-through with a real staging account

- **Method:** signed in as the throwaway freelance recruiter (staging, no mock), clicked every button and listed every link on 17 recruiter routes (1440), 13 (375), 6 (768). Details: [recruiter-click-through.md](recruiter-click-through.md).
- **Matches:** live home equals the no-organisation Figma frame apart from real data and the SF Pro Rounded fallback; earlier frame tables (mostly 2-5 %) unchanged. No overflow at 375/768/1440; no failing recruiter API call.
- **Fixed:** Career Buddy launcher opened the talent buddy for recruiters; sample 3 badges on the phone tab bar and tablet rail for a real account.
- **Does nothing:** Preview as talent, Next candidate. **Questionable:** Continue as freelancer re-opens the type step; candidate Message opens the inbox.
- **Not done:** talent search, candidate profile, pipeline, messages still sample data; dialogs inside flows not re-clicked (existing specs cover them); desktop Figma re-diff not re-run.
- **Verified:** eslint on the two changed files, vite build to D: passes. Nothing committed.

## [2026-12-14] fix | Agency, admin and public data Figma comparison and click-through

- **Compared (local API mocks, no staging login):** agency 112 frames, mostly under 5 %. Admin 187 frames: chrome, fonts and colours match; 62 of 94 (7.0-7.7) and 20 of 95 (7.8) read over 5 %, almost all live data or Figma dialogs with no equivalent in the real-data build. Public data 100 frames with a URL: about 50 desktop frames under 5 % (landing 2.4 %, stats fallback 2.2 %); region pages 5-8 % (Figma draws districts, which are not public), story detail 14 % (no stories from the API), mobile and tablet frames 6-37 % (blurry 0.5x exports). 7 public-data frames have no URL and were not compared.
- **Fixed:** agency rail highlight, analyst remove default, report headline colour, `dark` option on the checklist and feature cards; admin Merge dialog validation and phone bottom sheets for publish dialogs (`AgencyDialog` `sheetOnPhone`, `PublishModalShell`); public data mobile hero padding and the filter sheet "+6" chip.
- **Click-through:** agency and public data: every link resolves and no button is dead (735 controls, 26 routes in public data). Admin: work-queue checkboxes and the fields demo controls do nothing; "Ask Buddy" on admin pages leads to a talent route.
- **Not done:** admin real staff sign-in and data; Figma-only admin dialogs with no URL not built; admin has no responsive-gate routes (own overflow check, none found); public data fine mobile spacing only partly checked; bulk-onboarding frames still need the owner's file key.
- **Verified:** eslint on every changed file, vite builds pass, overflow check 375/768/1440 clean for admin and public data. Nothing committed.

## [2026-12-05] fix | Institution Figma comparison and click-through (3 agents)

- **Compared:** settings 11.6.1a-g 2.2-3.4 %; sign-up, accreditation, status, welcome and tour, public verify all under 5 % except sign-up filled 9.3 % and already-registered 6.2 % (the app has four sign-up fields Figma does not draw). Pages behind the gate were compared against a local mock of the institution API: most are 3-5 %, the rest is sample data or dialog centring. States that need client state (bulk approve, preview, CSV checking/review) were compared through their flow, not their URL; the three CSV states were not compared.
- **Fixed:** status hero buttons now match Figma (under review: Contact support; needs info: Upload document; View documents on the GTH review row); already-registered dialog title on one line; reject dialog note is one line high; audit-row arrow is a plain icon when the API sends no link; verify page shows a check time and Report a problem; accreditation header shows the drawn STEP 5 OF 7 stages; verification screens use the drawn grey text via a `dark` option on AgencyChecklistCard and AgencyFeatureCards.
- **Not done:** the 11 bulk-onboarding frames (no image from the old file key; the owner must give the file key where they now live); 11.1.2e "Start an appeal" not built; mobile home 11.2.1c extra sections not built; report pages 1-8 not checked with real data.
- **Verified:** eslint src tests clean, vite build passes; responsive gate: settings 3, onboarding 30, /institution/ at 768 and 1440 42 passed (375 partial); accreditation routes cannot be gated signed out. institution-register passed (creates a staging account by design); institution-bulk failed on a Playwright response-body protocol error in its own logging, not rerun. Nothing committed.

## [2026-12-06] check | Parent with a linked ward (throwaway ward account)

- One throwaway ward (talent minor) now exists on staging and is linked to the local parent test account; sign-in details are only in the git-ignored `wiki/test-accounts.local.md`. Naming the parent at sign-up did not link; the link worked with a 6-character code the ward's own session generated (`POST /parent/link-code`, which no screen calls), entered in the parent's "I have a link code" dialog.
- Works: Home with a ward, My wards, ward page tabs, Flag a field, Opt-out and Restore access. By design not available yet: ward Evaluations, Wallet, Crew, Evaluate, ward wallets. Not exercised: Approve (needs the ward to correct a flag), Unlink (dialog only).
- **Other role accounts (2026-12-06, throwaway, staging; details only in `wiki/test-accounts.local.md`):** created talent (adult), recruiter (freelance, Free plan) and institution admin; each signs in at /login. Not created, needs a person: **agency** (sign-up only sends an access request that a Super or Senior Admin approves in Platform Admin; the contact then gets a temporary password by email) and **admin / staff** (not self-serve; an existing Super Admin must create or invite, and the first sign-in uses that person's own password). The institution account stays on /institution/accreditation until platform staff approve its accreditation, so institution home, roster and credentials cannot be seen until an admin account exists. Public data pages need no account. Staging's organisation-registration endpoint returned 500 twice before a third try worked; `vite preview` has no `/api` proxy, so account work used the dev server.
- New gaps (details in `backend-integration-gaps.md` section 4, "Signed-in parent with a linked ward"): no UI to create a link code; link dialog shows no success state; To review stays on "Loading…" and never lists the pending flag; flags and approvals create no notifications; relationship chips lack Mother and Father (as drawn). No source changed.

## [2026-12-05] fix | Parent demo data no longer shown to a signed-in parent

- **Bell panel:** `NotificationsPanel.jsx` now uses the real feed for a signed-in parent (same hook and row mapping as the Notifications page, newest 6) and shows "No notifications yet…" when empty; "Mark all read" calls the feed. The sample rows stay for the signed-out demo and frame URLs.
- **Home loading text:** `ParentHomeLoading.jsx` / `ParentHomePage.jsx` say "Getting your wards' updates" when live; the demo keeps "Abena and Elliot".
- **Milestone page:** `ParentMilestonePage.jsx` shows the shared "This update isn't available" card with a Back to notifications button when live (no milestone route exists); the demo keeps Abena's milestone.
- **Sidebar links "Ward wallets" / "Home":** the earlier reports were script artifacts. 16 clicks with navigation waits from 8 parent pages all landed correctly. No change.
- ✅ VERIFIED signed in (no ward) and signed out in the browser; eslint and prettier clean; parent specs (states, wiring, flows, review, wallets, spaces, dashboard-evaluate) 281 passed, 0 failed; production build to D: passes. Not checked: `/parent/buddy` timed out once on load and was not investigated. Frontend only; the two parent-token calls (403 opportunities, 400 journey) are still open.

## [2026-12-05] check | Signed-in parent click-through (no ward)

- Signed in as the local parent test account on staging (production build, private port, headless). Works: Home, My wards, To review, Evaluate, Wallets, Notifications, Help (6 articles), Settings Account / Your roles tabs, log-out confirm, account menu, accessibility panel; all show intentional empty states; no horizontal overflow at 375 on 11 parent routes.
- Broken (new): the bell panel shows demo data while the Notifications page says "No notifications yet"; the Home loading text names Abena and Elliot; `/parent/notifications/milestone` shows a hard-coded ward. Both findings were checked in the source (`notificationsData.js`, `ParentHomeLoading.jsx`, `ParentMilestonePage.jsx`). Details and the two parent-token errors (403 opportunities, 400 journey): `backend-integration-gaps.md` section 4, "Signed-in parent check 2026-12-05".
- Not done: ward-dependent pages (needs a child account naming the parent, a link code, or the ward data file); a hand re-check of three controls the script could not drive. Nothing fixed in code. Career Buddy re-diff was already done (2026-11-29 entry).

## [2026-12-05] feat | Build queue built: everything that needs no designer

- Built from existing patterns by five builders (misc, parent, recruiter in two runs, talent in two parts); the list is in assumptions-and-built-states.md ("Build queue result"). Parent SMS / WhatsApp previews (PN-05 to PN-07) now use the drawn text and colours, read from Figma over REST.
- Fixed the recruiter security spec: Log out now calls POST /users/logout first, so the spec mocks it.
- Verified: full `eslint src tests` clean, `vite build` passes. Browser checks were done per screen by each builder. Not run: the whole e2e suite and the full responsive sweep (only the specs and routes named in each builder's report). Stale wiki pages to refresh: recruiter-application-pipeline, recruiter-job-screening-flow, recruiter-community-clubs (they still describe the old behaviour).
- New backend gaps: backend-integration-gaps.md, "New gaps from the build queue (2026-12-05)".

## [2026-11-30] docs | missing-designs.md cut to real design needs

- Only new features with no frame stay for the designer (Share my story, Apply step 2, recruiter public profile, invoice, tour, market report and lists, Who viewed list, parent inbox, tutorial video and steps, one prototype link). Everything that reuses a drawn screen or component moved to a build queue in assumptions-and-built-states.md; copy-only items listed as content to write.

## [2026-11-30] docs | missing-designs.md rewritten for the designer

- `missing-designs.md` now lists only screens and states with no Figma frame, by portal, in plain language (no routes, file names, assumptions or what-the-app-does notes). The previous content, with all assumptions, chosen destinations and built-from-pattern states, moved unchanged to `assumptions-and-built-states.md` for developers.

## [2026-11-30] feat | Parent Customize, Review profile, Newest first menu; docs

- **Parent home Customize** now works like the talent Edit home (`/parent?edit=1`: banner, Drag, Hide/Show, "Add a card" tray). The talent pieces are reused: `createHomeLayoutStore` in `TabsHomeLayoutStore.js` (talent store unchanged), optional `layout` prop on `EditHomeBanner`, `HomeCardChrome`, `EditHomeTray`; parent cards in `parent/home/parentHomeLayout.js`. Verified in the browser (banner, hide chip, tray, Done).
- **Review profile** (ward header) always opens `?tab=profile` (was only when the ward had flags).
- **Notifications "Newest first"** is a real menu now (`ui/MenuPanel` rows, Newest / Oldest first, closes on outside click); was a native select.
- **Docs:** parent controls waiting for integration (Invite by SMS, Mark all read, Account and Data tab buttons, Invite a teacher, certificate viewer, WhatsApp, Customize persistence) added to backend-integration-gaps; See all, the 5 missing help articles and top-bar messages added to missing-designs. Top-bar messages opens the talent inbox for a parent who is also a talent.

## [2026-11-29] fix | Parent: Write my own, See all unwired, Buddy panel handover

- **Milestone "Write my own"** (`/parent/notifications/milestone`) opens a text box (`ParentTextField`, 200 characters); Send reaction is disabled while it is empty and the toast quotes the typed message. Not sent anywhere (no endpoint).
- **Home "Who viewed Abena" › See all** unwired on purpose (was a guess at the Activity tab); recorded in missing-designs.
- **Ask Buddy panel stayed on screen while the full chat loaded** ("Opening Career Buddy…"): the panel is a portal on `<body>`, which React does not hide while a lazy route suspends, and a plain state change is not re-rendered in the hidden old page. History and Expand now `flushSync` an unmount before navigating (`ParentBuddyPanel.jsx`). ✅ VERIFIED in the browser (panel gone within 30 ms); `parent-buddy`, `parent-career-buddy`, `parent-wiring` specs 33 passed. ❓ Not checked: other portals' side panels that navigate to a lazy page may show the same.

## [2026-11-29] fix | Talent welcome screen gets the tutorial button

- `/onboarding/talent/welcome` had no Watch Tutorial button: its panel is the `simple` variant, which never draws the shared one, and the step panels draw their own circle. `TalentWelcomePanelContent.jsx` now draws the same button-only circle (`StageWatchTutorial`), which opens the talent tutorial. ⚠️ ASSUMPTION: the welcome frame was not checked for it. The labelled "Watch Tutorial" card was removed from all talent steps on 2026-10-16 (commit 3c5406c) because the Figma frames hide the label (opacity 0); not restored. ❓ Product owner: bring the label card back?

## [2026-11-29] feat | One tutorial dialog for every role

- New `shared/RoleTutorialModal.jsx` + `roleTutorials.js` replace the two near-copies; `LoginTutorialModal` and `ParentTutorialModal` are thin wrappers. Flow: video, "Got It" or play, step 1 … last step, "Done". Talent keeps its Figma-drawn look and copy (old and new render 0.000 % different); the parent video differs 0.097 % (chapter 3 copy only).
- Parent: Figma's step 1 was the talent role-picker copy; replaced with the parent's own four steps. Recruiter no longer shows the talent tutorial; institution's Watch Tutorial opens a tutorial (it only logged); `/get-started` has a tutorial button and tutorial. Copy not in Figma is listed in missing-designs P3.
- ✅ VERIFIED: `npm run lint` clean; new `tests/e2e/tutorials.spec.js` 10 passed (5 roles × open, Got It, steps, Done, Esc); production build; dialogs checked at 375 and 768 (no horizontal scroll, no tap target under 24 px). ⚠️ Not compared with Figma by percentage (the talent frames did not export over REST).

## [2026-11-29] fix | Parent Figma follow-up: tutorial, dev status, comments, Career Buddy

- **Tools:** the Figma MCP was unreachable at first (its tool list failed to load; the Figma token itself was fine, REST worked throughout) and later loaded but dropped calls, so REST was used for the data: file structure, `devStatus` and comments.
- **Dev status (all 18 parent and onboarding pages, depth 3):** one frame is Ready for dev, "Security" on Parents onboarding PATH A, which the app builds. No frame is Completed. **Comments:** 13, all open, all 2026-10-19/20 review chatter on other frames (Home, Opt out, To review, Evaluate, bulk onboarding); nothing contradicts the build.
- **Tutorial (see missing-designs, Parent):** cannot be settled from the file (same section, no status, no comments, one save). The stepper frames look unfinished. The app builds both views, so nothing changed. Decision left to design.
- **Career Buddy re-diff:** 9 frames, 3.9–4.5 % after two fixes. `WardAccountSetupModal.jsx`: Bricolage Grotesque semibold headings (accent word upright), password modal 574 wide, scrim #1C2A21 at 70 % (frames CB-07 6.3 → 4.0 %, CB-08 7.2 → 3.9 %). ✅ VERIFIED: `parent-buddy.spec.js` 8 passed, `parent-career-buddy.spec.js` 7 passed, eslint and prettier clean. The layout gate filter matched no routes, so it was not run for these pages (width change only).

## [2026-11-29] fix | Parent Figma comparison and click-through (3 agents)

- **Figma:** all parent frames re-compared (Focused, 0.5x, framecmp). Slices 2 and 3 are under 5.5 % everywhere (remaining diff: 52 px browser strip, scrims, sample data). Slice 1 sign-up frames were 9 to 19 % and are now about 4 to 9 %: photo crop and heart badge on Welcome, one-line headings, 64 px CTA gap, centring, flow A breadcrumb labels (14 px, `large`), consent and code scrims 50 % to 70 %, Done page fonts (Bricolage 600 instead of Instrument Serif). What still stays above 5 %: Figma draws different login photos, a grey Link-ward CTA, a text lock-up instead of the logo in Flow B, overlapping text layers on Done.
- **Click-through (demo, signed out):** every control on every parent screen tried. Fixed: Welcome "Create" first click only dismissed the toast; Home "Who viewed › See all" was log-only; ward Activity and Crew filter chips did nothing; Ask Buddy History and Expand opened nothing (now the full-page parent Career Buddy, ⚠️ ASSUMPTION); Help topic grid ran under the support card at 1440; switch-space menu overflowed phones.
- **Still does nothing (justified):** Home Customize, Invite a teacher, Invite by SMS, certificate Open full file, Mark all read, Change photo, Download PDF, Disconnect, WhatsApp, Language pick (not saved), Career Buddy Copy / Edit / Regenerate (shared demo).
- **Shared components (additive):** `Toast` `nonBlocking`, `OnboardingPanel` `photoFit`, `ParentOnboardingBreadcrumb` `large`, `FilterChips` `onChange`; `SwitchSpaceMenu` clamped to the viewport.
- **Verification:** `npm run lint` clean; production build to D: passes; agents reported parent e2e 196 + 60 + 236 passed. The responsive gate does not cover `/parent`, the sign-up routes or the chrome pop-ups; the parent `?panel=a11y` pop-up still has 10.5 to 11 px text at 375 and 768 (shared talent `A11yPanel`, not fixed).
- **Not done:** nothing checked as a real signed-in parent; Career Buddy frames exported but not re-diffed; PN-05/06/07 not built. Gaps: `backend-integration-gaps.md` §4, designs: `missing-designs.md` (Parent).

## [2026-11-28] feat | Parent auth and dashboard inspection (3 agents)

- **Sign-up and login (`parent-signup.spec.js`, 1 new):** flow A is live end to end (contact code, register, two-step login) and verified on staging; verification upload, ward lookup and the Done ward stay simulated. Parent login is real (shared code step and danger toast extracted to `talentAuth/LoginSteps.jsx`). Flow B Back buttons go to the previous step by name. Done and Welcome opt-out links wired (⚠️ ASSUMPTION for the no-account opt-out).
- **Chrome and core:** every top-bar control opens something (`?panel=search|language|a11y|account`, ⌘K search, profile menu), phones get a tab bar + More sheet, tablets the collapsed rail; My wards and the ward page have loading and error states.
- **Evaluate, wallets, notifications, settings, help:** signed in, Settings, Notifications and Report a concern are live; Evaluate and Wallets show "not available yet" (no backend). Bug fixed: Settings › Log out never ended the session.
- **Not done:** nothing was checked as a real signed-in parent (no account yet); Figma pixel compare was not redone this pass. Gaps: `backend-integration-gaps.md` §2 and §4; designs: `missing-designs.md` (Parent).

## [2026-11-25] fix | Public data offline header

- Full responsive sweep at 375 and 768 (1,478 checks): 1,467 passed. The 11 failures were the /data top bar at 768 when offline: "Offline · showing cached data from 09:12" pushed Download PDF 11px off screen. The title now shrinks (`PublicTopBar.jsx`); the phone pill says Offline / Maintenance instead of always "Live". All 11 pass; offline checked at 375 / 768 / 1024 / 1280 with no overflow.
- The offline copy claimed cached data from the drawn 09:12, but nothing is ever cached. A real drop now reads "Offline · showing the last data loaded" / "You’re offline. Showing the data already loaded…" (⚠️ ASSUMPTION copy). With a cache it shows the newest saved time (`latestSavedAt`); `?state=offline` keeps the Figma copy. Gap recorded in backend-integration-gaps §8.

## [2026-11-25] refactor | One expanded recruiter sidebar (workspace card)

- `DashboardShell` now renders `WorkspaceSidebar` as the expanded rail on EVERY recruiter page (`renderSidebar` still overrides, e.g. Settings). Before, Clubs, My crew, Messages and the setup home (`?view=setup`) used the older "Getting started" rail, which always showed the Figma sample recruiter ("Joel Adade Kofie", 47 / 128 / 12) even when signed in. The older Figma club frames draw that card; the newer recruiter designs replaced it (user decision 2026-11-25: use the newer card everywhere).
- `DashboardSidebar` is now only the collapsed icon rail (expanded branch and `ExpandedNavItem` removed). Signed in, its avatar puck shows the recruiter's initials and plan badge instead of the sample avatar and "New".
- ✅ VERIFIED: `/recruiter/community?demo=1`, `/recruiter/community/circle`, `/recruiter/messages` and `/recruiter/home?view=setup` show the workspace card with the right item active, and no page errors.

## [2026-11-24] fix | Stage bar no longer flashes the drawn "1 of 9" while signed in

- `useLiveJourneyStatus()` (useLiveJourney.js) returns `{ live, loading }`: loading = signed in and the first journey read is still in flight. `EngagementStageBar` takes `loading`: grey pulsing segments, no count, aria-label "Loading your progress". Wired in `EngagementStageFrame` (all stages) and `AvatarPage`. Signed out / demo frames are unchanged. ✅ VERIFIED with the talent test account: "Loading your progress" → "9 of 9 stages done", no demo flash.

## [2026-11-24] chore | e2e output off the system drive

- `playwright.config.js` reads two optional env vars: `E2E_OUTPUT_DIR` (test-results + playwright-report) and `E2E_BASELINE_DIR` (desktop-visual baselines). Unset = the old in-repo folders. On the lead dev laptop both point at `D:/talenthub-e2e` (user env vars); the 1,303 stale baselines moved there (231 MB off C:). ✅ VERIFIED config resolves to D:.

## [2026-11-24] fix | Responsive gate on phones and tablets

- Full e2e on the merged build (f13cf64): functional specs green apart from staging timeouts; responsive 1440 / 1024 green; 768 / 375 / 320 had 22 / 48 / 49 failures, now fixed. desktop-visual baselines (Oct to early Nov) are stale: 474 diffs, 89 missing, many routes now redirect signed-out to /login. Regenerating them needs a known-good build and demo or mocked sessions (❓ NEEDS-CLARIFICATION).
- App fixes (phones/tablets only, desktop unchanged):
  - **Stage bar:** below sm the "Journey map" link folds to its arrow (named by aria-label) and the stage name truncates, so certs no longer scrolls sideways.
  - **Avatar steps:** "Edit name" is 24px; Back and Next stack so labels stay on one line.
  - **Interests:** tighter area cards.
  - **Recruiter home:** pipeline tiles two per row on phones; the drop chip doesn't break after the minus.
  - **Small text and targets:** inbox badges, Public-data sidebar labels and journey milestone captions are 12px below lg; Radio and Checkbox are 24px tall below lg; the region title stays on one line; the recruiter help FAQ is tighter.
  - **Landing (zoomed by vw/430 under 430):** links get 33px design height, which is 24px on screen at 320. Below a 0.6 fan scale the opportunity cards are a picture (aria-hidden, no links); "Browse all opportunities" is the action. Step numbers are 12px; FAQ questions are 17px on phones.
- Responsive probe (`tests/e2e/helpers/responsive.js`), rule 5 "button labels wrap":
  - A label wraps only when ONE text node breaks across lines. Stacked title and sub buttons ("Applied / submitted") are designed that way.
  - Checkbox option cards are exempt, like radio cards.
  - Accordion triggers inside headings are exempt.
- ✅ VERIFIED: the 320 list from the full run plus every affected group at 320 / 375 / 768, and `/` at all five widths, pass. Lint and build are clean.

## [2026-11-24] fix | No sample data in signed-in sessions (ADR-15)

- One rule (`src/utils/sampleMode.js`): Figma sample data only with `?copyPreview=`, `?demo=1` (also starts a per-tab demo session, `?demo=0` ends it), the Demo navigator (starts the demo session) or, in dev builds, localStorage `gth:demo=1` (Playwright sets it in `playwright.config.js`). ✅ VERIFIED (node check of the rule and route list).
- Protected pages (`src/utils/protectedRoutes.js`) sit behind `GatedRoutes` (`src/components/shared/SignInGate.jsx`, App.jsx): signed out → `/login?next=…`; a non-recruiter account on `/recruiter/*` → its own home. Signed-out design checks of protected pages now need `?demo=1` once per tab.
- Signed-in screens: recruiter rail / More sheet / public-profile card (`useSidebarProfile`), nav badges (`useDashboardNav`), recruiter notifications panel + bell (GET /notifications), pipeline drill-in (applications received), job preview (form values via router state), template visibility, templates footnotes + screening criteria (GET /recruiter/screening-criteria), Settings pause-hiring row (no API: off), talent `/notifications` side panels, circle pending count (GET /circle/summary), interests role matches (GET /guidance/jobs), Done page without a sign-up, `/wallet` (coming-soon state, no API), parent notifications page + bell panel, parent settings (`useParentSettingsData`), loader copy per portal, login card "Example profile". 🔶 LIKELY on the integrated build (not browser-checked here).

## [2026-11-22] fix | Profile-building UX follow-ups

- Skills stage lists platform-verified skills first (display only); Goals dialog names each missing required field (shared `Field` error, focus moves to the first missing input); Pitch stage opens an existing pitch on its published / review screen ("Loading your pitch…" meanwhile; Edit / Replace reach the chooser); Avatar stage shows skeletons while the saved avatar loads (signed in). Copy for errors and loading is ⚠️ ASSUMPTION (not drawn). ✅ VERIFIED demo + signed in.

## [2026-11-22] fix | Skills Lab games and signed-in profile stages

- All 13 Games v2 and 18 Arcade games play to their end (246 frame URLs × 2 looks, no page errors). Fixed: demo dialogs and Arcade links dropped `?demo=1` and started live runs; Makola Haggle "Time's up" inert and wrong result chips; the correct answer was always first in five games (now a stable shuffled order; `?f=` frames keep the drawn order); failed lab "Back to Skills Lab" restarted the lab; Team leadership / Strategic thinking ignored `?from=engagement`.
- Signed in: avatar name tag said "KofiA_23" and the stage bar "1 of 9" for everyone; Skills stage showed "Verified 0" (now reads verifications with the shared rule: 4); Goals couldn't be saved outside tech (Industry offered only Fintech); Interests placeholder was tech-only. New backend gaps: banner not saved, portfolio role dropped, onboarding interests invisible.

## [2026-11-22] feat | My crew right column, Playful grid and photos

- Talent My crew now matches the current NW frames: "Grow your crew" checklist, "Mentors to learn from", "You both know · 8", "Linked up …" lines, updated dialog copy, under-18 and empty right rails. The three right-rail people cards are one `CircleMiniPeopleCard` (recruiter wrappers unchanged). Playful card grid is three per row as drawn; photos re-exported from the current frames (`src/assets/talent-circle/people/`, 30 old files removed). NW diffs: worst Playful frames 13-14 % → 7-9 %. Signed in, the checklist / mentors / mutual cards stay hidden (no backend data, see gaps). ❓ Pending product decision: "+20 XP each" on the grow card vs US-5.3.1-02 (connections earn no XP).

## [2026-11-22] feat | Opportunities toolbar selects follow Figma

- Every `/job-postings` toolbar select is now the Figma "GTH · Select" (`JobsMenu.jsx`, Default / Open / Active): sort pill on Matched, Saved and Applied ("Best match" / "Most recent", really reorders, kept in `?sort=`; defaults per Figma), and the Browse all filters (Location, Job type, Pay, Industry) instead of 28px chips. Removed the "Sorted by …" label and the chip variant. Option labels are ⚠️ ASSUMPTION (no open-menu frame).
- Bug fixed: the Matched quick filters (80%+, Remote / Hybrid, Internships, Accra) did nothing; they now filter. With a filter on, the footer says "Showing N of M matches. Show all" (or "No matches for this filter yet.") instead of the drawn "That's all 6".
- Backend gap: saved roles have no `savedAt` (sorted by the bookmark id's time meanwhile).

## [2026-11-22] fix | Figma comparison, public data and recruiter

- Compared all 370 frames in the wiki tables (103 `/data`, 267 recruiter) at 0.5x; diff columns updated to today. Fixed: recruiter `?modal=invite` opened "Invite a friend" on top of page dialogs (friend invite is now `?modal=invite-friend`; `RecruiterHelpPopover.jsx`, `RecruiterProfileMenu.jsx`); `/recruiter/messages?view=talent` frame showed the sign-in page (`MessagesFrame.jsx` skips the talent home API in demo); `/data` overview printed "<5" and "Median age null" before data arrived. Remaining >7% are live API data on `/data`, dialogs centred in taller frames, or old frames replaced by newer designs. Flagged: recruiter community pages show an older sidebar card than other recruiter pages.

## [2026-11-22] fix | Apply flow label and visibility links

- The apply preview said "STEP 1 OF 2" but "Continue application" submits and no step 2 exists (Figma draws none; the backend has no screening questions). Label is now "PREVIEW" (`talentJobsData.js` APPLY_COPY.step). Step 2 and screening questions are recorded in `missing-designs.md` and `backend-integration-gaps.md`.
- "Edit visibility" now goes to one place from the job page and the Messages pre-apply dialog: `/profile?manage=1` (the Manage-what's-visible drawer in demo; signed in it forwards to Settings › Privacy).

## [2026-11-22] fix | One rule for verified skills

- Home hero and sidebar showed 10 (raw verification rows incl. a duplicate, games and a Career Buddy conversation), My Assessment "7 verified" (any non-self evidence), the assessment card "3 skills proven" (only the first 6 rows), Skills Lab 4. New `src/utils/verifiedSkills.js` (`countVerifiedSkills`, `countProvenSkills`, `isPlatformVerified`) following US-5.1.2-02: verified = distinct skills with a platform-assessment pass; proven = assessment or game evidence. Used by `talentHome.api.js`, `talentHomeLive.js`, `liveOverview.js` and the profile header stat (`talentProfileLive.js`; the profile's "Verified" group still lists Skills Lab game evidence for display). ✅ VERIFIED against the test account's real rows: 4 verified, 8 proven.

## [2026-11-22] fix | Signed-in check of the talent app (phases 3 and 4)

- Checked every talent page with a real test account. Fixed: Opportunities showed the Figma demo numbers for ~10 s while the live feed loaded (now skeletons only); notifications older than a week sat under "This week" (now "Earlier"); Playful notifications header showed drawn stickers when signed in; community milestone dialog said "Kofi" for everyone; Learning Saved / Certificates cards read "Course" (now the bookmark title); "1 role match" → "matches"; "1 days lit" → "1 day lit"; Settings › Language date example now today's date. Backend problems (bookmark re-save 500, localhost certificate links, verified-skill counts) added to `backend-integration-gaps.md`.

## [2026-11-22] fix | Inspection pass, phase 9 (public data)

- `/data`: outcomes loading crash fixed (no stories from the API); top-bar and 404 search now go to a region page or the matching directory; 500 "Try again" goes back to the failed page; freshness pill / suppression chips open on click; "Ask the data team" and footer Contact open email; landing and overview have one `<h1>`. Sidebar toggle and phone Live pill consolidated. Theme 8 canvas moved to `iErYj7O3ft6WAG2FBT6aEw`. Details in `wiki/public-data.md`. Pixel comparison not done.

## [2026-11-22] fix | Inspection pass, phases 1, 2, 5, 6, 7, 8, 10, 11

- One agent per phase checked every control (and Figma prototype links) on the public site and sign-in, profile and profile building, parent, recruiter, institution, agency, platform admin and the HTML emails. Details, destination tables and confidence tags are in each portal's wiki page (landing-site, talent-profile, talent-engagement-revamp, parent-wiring / parent-settings / parent-dashboard, recruiter-dashboard, institution, agency, admin, talent-emails, parent-emails).
- Highlights: recruiter top bar now works on every `/recruiter/*` page; agency portal now renders SF Pro Rounded; institution `/institution/verify` is public again; all 38 emails link to real routes (`{{APP_URL}}`), new TE-13; landing footer wired with `#section` scrolling; parent settings Accessibility / Language / Change password; many log-only buttons wired across portals.
- Components consolidated: landing FAQ item, job-card destinations, parent sidebar toggle and toast, recruiter top-bar panels, institution nav item, agency/institution persona card, admin settings nav, profile empty-state avatar.
- Figma files moved: agency, institution and public-data canvases now live in `iErYj7O3ft6WAG2FBT6aEw` (same node ids); login / role picker / tutorial node ids in `onboarding-redesign.md` no longer exist.
- New gaps and undesigned items merged into `backend-integration-gaps.md` (§1-§10, new §10 Emails) and `missing-designs.md` ("All portals (inspection 2026-11-22)"). Not covered: real-data checks for parent, recruiter, institution, agency and admin (no accounts), pixel comparisons where data was missing. Phase 9 (public data) still running.

## [2026-11-22] feat | Club Events tab opens

- The Events tab on the club page (demo and live) and post pages was inert: Figma draws the tab but no Events screen (searched the whole talent file: none), and clubs have no events API. It now opens an Events empty state ("No events yet" + "Back to the feed") on the club's own dashed empty card, now shared as `DashedEmptyCard` (`CommunityFeedParts.jsx`, also used by the empty feed). `EventsPanel` in `CommunityTabPanels.jsx`; `events` added to `COMMUNITY_TABS`. Owner page tabs stay inert (About / Members / Events have no owner panels). ✅ VERIFIED talent + recruiter club pages, no errors. Copy is ⚠️ ASSUMPTION.
- Known, pre-existing: signed-out club demo URLs (`?joined=1`, no `demo=1`) redirect to /login once the shell's API calls return 401.

## [2026-11-22] fix | Talent shell: one collapse button, one collapsed rail

- The talent shell drew two different « collapse buttons: on the profile card (Home, Settings) and a different icon above the card (Opportunities, Messages, Wallet, Clubs, Skills Lab, Streak, Notifications, My Assessment). Now one button on the card's top-right corner on every page, working with both the `?collapsed=1` URL and pages' own `rail` state (`TalentDashboardShell.jsx`).
- Two collapsed rails existed: the newer icon rail with the Wallet tile (`TalentRailHome`) and an older one without Wallet (`TalentRailCollapsed`, deleted). Every page now collapses to `TalentRailHome`. ✅ VERIFIED on Home, Opportunities, Wallet (button position identical, collapse works, no errors).

## [2026-11-21] fix | Destinations for the remaining talent controls

- 27 of 29 log-only / inert controls across Home, Career Buddy, Notifications, Opportunities, Wallet, Learning, Streak, My Assessment, Skills Lab and Clubs now lead somewhere (per-page details in each feature wiki page's "Control destinations (2026-11-21)" section). Figma prototype links were read for every frame involved: only Career Buddy "Maximize" (→ expanded Career Buddy) and Wallet "See payouts" (→ escrow) are linked in Figma; the rest follow existing app patterns or are ⚠️ assumptions, listed in `missing-designs.md` P3. Not wired: the demo post's "View replies" links (no drawn replies). ✅ VERIFIED in the browser.

## [2026-11-21] feat | Home: smoother edit mode, save hearts on matched roles

- **Edit home:** every layout change (Customize / Done, move, hide, show, add, reset) now runs as a View Transition (`src/utils/smoothLayout.js`, used by `TabsHomeLayoutStore.js` and the edit toggles): cards glide to their new place, new pieces fade in (320ms eased, timings in `index.css`). The dashed edit frame is now an outline, so cards no longer grow 8px on entering edit mode, and the card wrapper keeps the same tree in and out of edit mode (no remount). Browsers without View Transitions or with reduced motion change instantly. ✅ VERIFIED: 5 transitions, 0 failures, card size unchanged, no errors.
- **Matched to you:** the heart on each match card was a plain icon. It is now a save toggle: signed in, it saves / unsaves through `/guidance/bookmarks` (same as Opportunities; live cards carry `live`, `saved`, `bookmarkId`); demo toggles on the card. Saved = the green heart on a light green circle (no saved state is drawn). ✅ VERIFIED (demo toggle).
- **More for you:** Verified skills "Manage skills" → `/profile/filling/skills` (same as the MyAssessment tab); "All badges" → the profile Badges card (`/profile#badges`; `ProfileCard` takes an `id`, the profile page scrolls to the hash).

## [2026-11-21] fix | Profile menu Privacy / Terms

- The talent profile menu's footer links "Privacy" and "Terms" only logged. They now open the shared `PrivacyPolicyModal` / `TermsModal` summaries (same as the site footer and the sign-up Done page) over the menu; "Got it", × or Escape closes both. While a pop-up is open the menu ignores its own outside-click, Escape and arrow-key handlers (`ProfileMenu.jsx`). There are no full Privacy / Terms pages yet (the pop-ups say "The full policy is coming soon"). ✅ VERIFIED in the browser, no errors.

## [2026-11-21] fix | Journey map pop-ups on every stage; search focus ring

- `/profile/engagement`: only Skills had a hover pop-up (the only stage with drawn copy). Now every stage opens it (`journeyData.js` `STAGE_TOOLTIP_TEXT` + `stageTooltip()`; `JourneyMapCanvas.jsx`): the stage's own icon, its milestone ("Counts towards Discoverable / Top 20% / Top Talent"), and Start / Continue / Edit by state. Stages near the left edge open the pop-up to the right; it stays inside the map. Skills keeps Figma's copy. ✅ VERIFIED (all 9 stages, no errors). Copy for the other stages is ⚠️ ASSUMPTION, listed in `missing-designs.md` P3.
- Talent pages: the A11Y focus ring (`talentA11y.css`) landed on the bare text field inside the top-bar search box on click. Text fields are now exempt (they show focus through their box), and the top-bar search box border turns green on focus (`DashboardTopNav.jsx`). Buttons and links keep the keyboard ring. ✅ VERIFIED

## [2026-11-21] style | Sidebars: slim scrollbar, pinned cards

- New `.slim-scrollbar` class (`src/index.css`): 4px rounded thumb on a clear track. Applied to every portal sidebar / rail scroll area (talent, parent, recruiter workspace, dashboard, admin, agency, institution, collapsed rails); `DashboardSidebar` used to hide its bars entirely.
- Talent and parent sidebars: profile card (with the collapse button) pinned at the top and the bottom card (public profile / "You're also a talent") pinned at the bottom; only the page links scroll (min ~120px). Below ~740px of window height the whole sidebar scrolls instead so nothing is cut off. ✅ VERIFIED at 900 / 760 / 700 / 520px, both looks, no errors.

## [2026-11-21] fix | Talent app inspection pass (phases 3 and 4)

- Five parallel passes over the talent chrome, `/home`, `/career-content`, `/job-postings`, `/messages`, `/notifications`, `/learning`, `/streak`, `/wallet`, `/settings`, `/community`, `/my-assessment` and `/skills-lab`, both looks, against Figma REST exports (no 429).
- Shell: sidebar is now the same everywhere (Home, My Assessment, Opportunities, Wallet, Clubs, Messages, Skills Lab, My Learning, Profile); `?demo=1` is kept across navigation; demo URLs never call the talent API or redirect to /login (`talentHomeState.js`); search placeholder says clubs; top bar 90px; scroll area clears Ask Buddy.
- Figma renamed Community → **Clubs** and My circle → **My crew**: copy updated across the area; "Create a club" placement and the Clubs | My crew switch follow the frames.
- Fixes per page are in each feature wiki page's "Inspection (2026-11-21)" section: talent-home, talent-jobs, talent-messages, talent-notifications, talent-my-learning, talent-wallet, talent-settings, talent-community(-create), talent-my-circle, talent-assessment, talent-skills-lab.
- New gaps added to `backend-integration-gaps.md` §3 and `missing-designs.md` (Talent); fixed inert items ticked there.
- Not covered: live signed-in pages; Skills Lab game boards and their dialogs weren't click-tested; My crew right column not built.

## [2026-11-21] feat | Talent sign-up states built from existing patterns

- **Address step:** Region, District and Town/City now show their required error once left empty (same rule as the parent step; before, the errors only appeared after a submit, which the disabled button never allowed). Region error is new. `Select` gained an opt-in `onClose` (fires when the open list closes) so a searchable dropdown counts as visited. ✅ VERIFIED in the browser: no errors on first paint or while the list is open; each error appears on leaving empty and clears on picking/typing; no console errors.
- **Contact lockout pop-up ("Something went wrong"):** Playful now gets the ink edge, hard shadow, HEADS UP sticker and stars; red medallion kept. Focused unchanged. ✅ VERIFIED (both looks, centred, no errors).
- `missing-designs.md`: contact code states and address errors moved to Done; sign-up phone layouts removed (auth screens won't get mobile designs).

## [2026-11-21] docs | Talent sign-up gaps audit (18+ and under-18)

- Re-swept `/get-started`, `/login` and `/onboarding/talent/*` against the two handover docs.
- `backend-integration-gaps.md` › Auth and onboarding: added role choice not saved, curriculum not collected, Review page data the app doesn't hold, the Done page's fixed "Phone and email verified" row, and the unconfirmed parent email for under-18s.
- `missing-designs.md`: added the address error state, tutorial steps 2–4 copy, sign-up phone layouts, and P3 items (under-18 Done page wording, live Done page, kept Watch tutorial, Review Talent Score strip). The contact-code item now notes the modals are missing in both looks.

## [2026-11-21] design | Step pop-up Playful spot illustrations

- Exported from Figma (REST, SVG 1x): `talent-onboarding/step-dialog-spot-saved.svg` (green bookmark, Identity captured) and `step-dialog-spot-learning.svg` (open book, Address confirmed / Education recorded / Not quite yet; the three Figma copies are identical apart from sub-pixel rounding).
- `StepDialogParts.jsx`: `DialogHero` now takes `spot`, `spotTop` (the spot's top in the designed card) and `padTop` (the card's top padding in code). In Playful it renders the 96px spot (80px on phones) with the three doodle stars anchored to it; `DialogStars` was removed (stars used to sit ~22px too high). Focused still shows the icon tile.
- ✅ VERIFIED in the browser at 1440×900, Playful: spot at card x172 / y60, 67, 60, 69 and stars at (370,118), (346,150), (40,124) for all four pop-ups, exactly the design's positions; phone (375) checked visually; Focused unchanged; no console errors.

## [2026-11-17] design | Step pop-ups get the Playful look; education grade fixes

- **Identity captured, Address confirmed, Education recorded, Not quite yet** now use the shared `talentAuth/StepDialogParts.jsx`: rendered into `<body>` (the Not quite yet pop-up was off-centre inside the form column); Playful adds an ink edge + hard 4px shadow, a tilted gold sticker (SAVED! / HEADS UP) and three stars, and Playful button labels ("Nice! Next up: Contact", "Next up: Education", "I'm ready"). Focused is unchanged. ✅ VERIFIED (Not quite yet, both looks: centred, no errors). The other three need a backend session to reach and weren't screenshotted.
- Playful spot illustrations: done 2026-11-21 (see that entry). The contact lockout pop-up has no Playful frame, so it is unchanged.
- **Education:** choosing Primary School opens the "Not quite yet" pop-up straight away and locks Grade ("GTH starts at JHS"); University offers Years 5 and 6.
- Backend gaps (`backend-integration-gaps.md` › Auth and onboarding): talent sign-up section added (school search 2-char minimum, no JHS schools in the directory, hard-coded grades and nationalities, test code, parent email rule, Keep me logged in, tutorial video, done page, Year 5/6 support unconfirmed).

## [2026-11-17] fix | Ghana phone fields accept a leading 0 / pasted +233

Contact (phone, WhatsApp) and parent info counted every digit, so "0503177216" (10 digits) failed "Enter a valid 9-digit Ghana number". `ghanaLocalDigits` (services/onboardingMappers.js) drops the trunk 0 or a pasted 233 country code; validation uses it, and on blur a complete number is tidied to its 9 local digits (0503177216 → 503177216). `toGhanaE164` already handled both for the API. ✅ VERIFIED: 0503177216 and +233 24 123 4567 are valid and tidied; 05031 still errors.

## [2026-11-17] fix | Select menu flips above the field when there is no room below; local `.env` for sign-up

- `ui/form/Select`: the menu always opened downward (`top-full`, max 340px), so near the bottom of the screen it was cut off by the scrolling form column. On open it now measures the visible area (viewport ∩ every overflow ancestor). If the menu doesn't fit below and there is more room above, it opens upward (`bottom-full`, shelf shadow flipped); its height is capped to the room it has (min 160px). It re-measures on scroll and resize, and the phone scroll-into-view only runs when it opens downward. Shared by every `Select` in the app. ✅ VERIFIED: Nationality on personal info at 1440×760 (opens up, fully visible), 1440×1200 and 390×760 (opens down, fully visible).
- "Organization not found" on date of birth: there was no `.env`, so `VITE_TENANT_ORG_ID` was blank in `POST /v1/onboarding/start`. Local fix: copy `.env.example` to `.env` (gitignored) and restart Vite. ✅ VERIFIED (staging returns a session with the ID, the same 404 without it).

## [2026-11-12] fix | Landing: "Hiring? See GTH for recruiters" (hero) and "See GTH for recruiters" (For everyone › Recruiters tab) now open `/get-started?role=recruiter` (role picker, Recruiter selected; `LANDING_ROUTES.getStartedRecruiter`). Figma draws no target, so this is ⚠️ ASSUMPTION, chosen by the product owner. The other For everyone tab buttons now lead to their role's sign-up too:

- Students "Create my free profile" → `/get-started?role=talent`
- Parents "Invite my parent" → `/get-started?role=parent`
- Schools "Bring GTH to my school" → `/institution/sign-up`

The routes are in `LANDING_ROUTES`. The home FAQ link "Ask Career Buddy or email info@ghanatalenthub.com" was plain text and is now a `mailto:info@ghanatalenthub.com` link (`FaqSection.jsx`). How it works step 03 photo: the 300px-tall `object-cover` frame cropped the subject's head on wide single-column cards (≈600-1280px). The step now carries `imageFocus: 'top'`, so it renders with `object-top`.

## [2026-11-17] design | Talent auth: under-18 pop-up, Figma fonts, error states — final pass

- **"Almost There" pop-up** (under-18s, after date of birth) rebuilt from the frames in both looks. Playful: "FOR YOUR PARENT" sticker, stars, hearts illustration, ink edge. Focused: gold star, 3px pale green edge. It stays open until the user acts: Continue goes to Personal info, close or Esc stays on date of birth. It used to vanish after 1.2s. ⚠️ Figma's button says "Next up: Education" / "Continue To Education"; ours names Personal info, the real next step. The old bitmap crops (`almost-there-*.png`) are replaced with Figma SVGs (`almost-*.svg`). ✅ VERIFIED (both looks, flow).
- **Fonts:** Figma draws the sign-up and login screens in SF Pro Rounded, with Focused headings in SF Pro Rounded Semibold and Playful headings in Bricolage. The bundled rounded font (styles/parent.css) now also applies under `[data-ui-style]`, and the step headings use `focused:font-sans`. ✅ VERIFIED.
- **Error states:** fields whose helper icon is the green diamond now switch to a red diamond on error (`Field`). The education "A few fields need attention" card is a top-right toast on desktop, as drawn, and stays inline on phones. Contact, address and education error frames otherwise match (red edges, wording). ✅ VERIFIED.
- Address, education and review checked side by side with their Focused frames: they match. Address keeps the 6-field layout from the later frames, while the default frame still shows the older 4 fields.
- Under-18 date of birth now follows the latest frames (page 2431), at the product owner's request: full-width 698px field and Continue (replacing the 386 / 260 sizes from 2026-11-15), and the under-18 notice is a full-width cream card with an amber triangle, bold "One more step coming up" and one line of detail (`dob-minor-warning.svg`). ✅ VERIFIED (screenshot vs 8308:28544).
- Lint clean; `npm run build` passes.

## [2026-11-15] design | Panel tutorial a11y, login in both looks, parent info rebuilt, personal info field states

- **A11y:** `OnboardingPanel` hid every layer, caller overlays included, under one `aria-hidden` wrapper. Only background layers 1-6 are hidden now. The step panels' tutorial buttons sit on their own non-decorative layer (`PanelStage decorative={false}`; the contact overlay has a second, visible layer). ✅ VERIFIED: each step's panel exposes only the tutorial button to assistive tech, and it opens with the keyboard on all six steps. Login, forgot password and recruiter panels expose only their tutorial button too.
- **Login in both looks:** the "Focused · Login Screen" frame draws no style switch, so `/login` and `/forgot-password` open the style scope without the switch (`followsStyle` in `OnboardingNavbar`) and follow the look picked in sign-up. Focused: flat photos at the frame's centres; flat mint Data Protected chip, white compliance chip and soft score card; no sparkle, stars or brand sticker; plain WELCOME BACK pill; standard checkbox; soft field and sign-up card shadows. Corner dots are clipped inside the photos, and the tutorial label is hidden (circle only, as drawn). ✅ VERIFIED (screenshots, both looks).
- **Parent info** rebuilt to the current frames: "06b Parent / Guardian" tag (amber pill / gold sticker + stars), "One More Thing", First + Last name, Relationship + Phone (SMS), full-width Email, blue "Your data is protected under Ghanaian law" card, full-width CTA, no white sheet, personal-info panel with the living-room photo. ⚠️ Deviation: Figma says one contact method is enough; email stays required (the opt-out notice is emailed and the backend rejects the step without it), and the helper and card copy say so. ✅ VERIFIED (screenshots, both looks).
- **Personal info field states:** "Looks good" under first and last name once filled. Photos over 5MB are refused, with a red dashed slot and "File is too large — maximum size is 5MB". The photo slot is now Figma's dashed upload circle; the 86px slot art had been shrunk to a 16px dot inside the Upload button. ✅ VERIFIED.
- Focused code pop-up states (code sent / expired / verified) checked against their frames: already matching.

## [2026-11-15] design | Sign-up: Focused look matched to the "Focused ·" frames; Playful pop-ups; tutorial wiring

- **Focused panels** (product owner: "change everything to match the Focused screens"). The Focused frames draw every panel photo flat (contact's green photo stays at -18deg) at their own centres, with flat white chips, soft shadows and no sparkles, arrows, snow dots or stars. `StageCard` / `PhotoCard` take `focused: { cx/cy | centerX/centerY, rotate? }` (flat by default under Focused). Positions come from the frames (date of birth, personal info, contact, welcome), and every Focused photo gets the softer frame shadow. Welcome cards: Focused flat (1,580 at 13.78/32.63, My Experience at 81.43/25.5) with soft shadows; Playful keeps tilt and hard ink shadows. ✅ VERIFIED (date of birth / personal info screenshots vs frames at 1728×1065).
- **Look switch motion:** `.gth-mode-move` (index.css) glides left/top/width/transform/shadow over 520ms when the style switch flips; off for reduced motion. ✅ VERIFIED (photo mid-transition sampled).
- **Sizes:** date of birth uses the 386px field and 260px Continue in both looks (under-18 frames; product owner picked these over the 18+ frames' 698px). Every other step's field, button and heading sizes are identical in both looks and match ours. The helper line and under-18 notice stay on one line on desktop and wrap left-aligned (icon pinned) on phones. The DOB field uses Figma's calendar glyph and the green diamond helper icon. ✅ VERIFIED.
- **Pop-ups:** the code and verified dialogs get the Playful sticker, stars, ink edge, spot illustrations and "Sorted! Next up: Address"; the active Playful code box gets a green edge with a hard shadow. Legal dialogs, success page and welcome page Playful touches are logged below. ✅ VERIFIED (screenshots).
- **Tutorial:** the watch-tutorial buttons drawn in the step panels had no click handler. `TalentOnboardingPanel` now opens `LoginTutorialModal` and hands `open` to the in-art buttons through `talentTutorialContext`. Steps view: steps 2-4 get icons (🎂 📝 👪, ⚠️ ASSUMPTION; Figma only draws step 1's 🎓). Inactive chapter numbers get the ink edge (Focused keeps the pale one). ✅ VERIFIED (opens on date of birth, personal info, contact, address, education, parent info).
- **Toast:** dismissing during the slide-in left the toast mounted and invisible (the slide-in's finish reset the phase). Fixed in `ui/Toast`; a press anywhere closes the welcome card in both looks. ✅ VERIFIED.
- ⚠️ Open: the panel art is `aria-hidden`, so its tutorial buttons are clickable but hidden from screen readers. The login Focused frames exist but login stays one look (earlier product-owner decision).

## [2026-11-15] fix | Talent welcome toast on the shared toast system; short-screen clipping on welcome + login

- **Welcome toast:** "Welcome to GTH, Student!" was a one-off element drawn inside the welcome panel art. It now uses `ui/Toast` with a new `variant="welcome-card"` that keeps its original look (309px, #f8f8f4, pale green edge, green check / title / X). It gets the system's slide motion and scrim, and the Playful ink edge and hard shadow. It sits below the nav at the top right, so it also shows on phones, and auto-dismisses after 3s (Playful: 6s minimum and pauses on hover, as for all toasts). `WelcomeToast` removed from `TalentWelcomePanelContent`. It appears 1.5s after the page loads (`TOAST_DELAY_MS`, product owner: "so the user actually notices it"). ✅ VERIFIED (screenshot, no page errors; not present at load or after 1s, present at 2s).
- **Short screens:** the welcome and login content columns centred with `items-center` inside an `overflow-y-auto` box. When the content was taller than the box, centring pushed its top out of view where it couldn't be scrolled to. They now centre with `my-auto` on the inner column, which collapses to 0 when there's no room. ✅ VERIFIED at 1440×635 (heading 219px from the top, below the 91px nav).

## [2026-11-15] design | Auth phase 3: policy dialogs, success page, welcome panel

- **Policy dialogs** (`LegalModalShell`: Terms, Privacy, Data Processing): Playful adds a tilted gold "QUICK READ" sticker on the top-left corner, three stars on the intro banner, an ink edge on the banner icon tile, and the CTA "Got it, I accept" (only when the default label is used). Focused is unchanged. The dialog is now portaled to `<body>` at z-60: the sign-up layout's `isolate` section had put the nav above the scrim. ✅ VERIFIED (screenshots, both looks).
- **Success page** (`OnboardingDonePage`) rebuilt to the current Focused and Playful success frames: 640px column, new stats (welcome bonus "+50 pts" / "+50 XP", badges earned, rank in Ghana), welcome-email banner, duotone icons (Focused) or sticker-style spot illustrations (Playful), "pts" vs "XP" pills, green gradient share card with a gold Copy link, one-line footer. Playful: ink-edged cards, "YOU'RE IN!" and "BOOST YOUR SCORE" stickers, tilted Gold Tier sticker, hero stars, Bricolage headings. Live mode still hides score, stats and points. ⚠️ ASSUMPTION: the confetti burst in the frames is not built. Old `done-*` icons replaced (`done-check`, `done-check-circle`, `done-stat-*`, `done-next-*`, `done-spot-*`, `done-verified-*`, `done-welcome-mail`, `done-chevron-right`). ✅ VERIFIED (screenshots, both looks).
- **Welcome panel** (`TalentWelcomePanelContent`): "My Experience" card matched to Figma (hard 4px ink shadow, title/pencil/bar offsets, 30px Submit button with #224626 drop). The main photo keeps its Playful tilt in Focused (product owner): `StageCard` and `PhotoCard` now flatten in Focused only when a page gives explicit Focused geometry. ✅ VERIFIED (screenshot, Focused).

## [2026-11-15] fix | All washi-tape strips removed from the auth screens

Product owner: the plain tape strips read as empty rectangles. They are gone from the login panel, the tutorial modal and the sign-up step panels (`StageTape` deleted). Stars, stickers and the brand sticker stay.

Verified: 0 tape-coloured elements on /login, with the tutorial open, and on /onboarding/talent/dob (Playful); no page errors; lint clean.

## [2026-11-15] design | Auth phase 3 (in progress): tutorial modal, shared step panel looks, date of birth

**Tutorial modal** (`LoginTutorialModal`, login = one look, Figma "Tutorial page" over login):

- **Box:** ink border @55% and a hard 4px shadow.
- **Decorations:** "WATCH ME · 3 MIN" gold sticker on the top edge and three doodle stars. The two tape strips drawn on the video's corners are left out (product owner).
- **Video:** solid gold 68px play disc with an ink edge, centred; logo above, title below.
- **Active chapter:** ink-edged number dot, 1.5px green row border, and a gold tilted "Playing" sticker.
- **Fix:** focus now moves back into the dialog when Play switches to the step view (Esc and Tab escaped before).

**Login panel:** the pink tape on the top-left photo was removed (product owner); the yellow bottom tape overlaps its frame edge.

**Sign-up step panels** (`TalentPanelParts`):

- **`StageCard`:** takes its position, size and tilt from CSS variables. The `focused:` variant swaps in the Focused-frame position with no tilt (`focused` prop); Playful keeps the tilted layout.
- **`DataProtectedChip` / `GdpaBadge` / `AdultYouthCard`:** get `playful:` sticker looks (ink border, hard 3px shadow, tilt; GDPA gold).
- **New:** `StageTape`, `StageStar` and `StageBrandSticker`, shown in Playful only.

**Date of birth:**

- **Panel:** Focused photo positions added; Playful tapes, stars and brand sticker added.
- **Eyebrow:** new shared `StepEyebrow` (Focused pill / Playful gold sticker with stars).
- **Spacing:** 71px above Continue on desktop, as drawn.

**Header and backgrounds:**

- `OnboardingHeader` label reads "COMPLETE" in Focused and "GOOD START" in Playful.
- Step pages no longer paint white over the layout's cream (DOB, personal info, contact, address, education, done).

**Percent kept as computed:** the frames show fixed numbers (12% at DOB); the app computes from the trail (14%).

Verified by screenshot against both DOB frames; lint clean; no page errors.

## [2026-11-15] design | Auth screens phase 2: role selection with Focused / Playful, the style switch on sign-up, auth footer

**Product owner (2026-11-15):** sign-up screens have two looks (Playful = the original frames, Focused = the "Focused ·" copies `8308:*`), switched from the top bar as drawn. Login stays one look.

**Switch and scope.** `OnboardingNavbar` exports `hasStyleModes(pathname)` (`/get-started`, `/onboarding/talent/*`). On those routes it renders `StyleSwitch inNav` and `UiStyleScope`, so the `playful:` / `focused:` variants apply. `/login` and every other onboarding route get neither. Verified: `/login` has no `data-ui-style` and no switch; `/onboarding/talent/dob` has both.

**Role selection** (`GetStartedPage`, Playful `2153:13443` / Focused `8308:55896`):

- **Eyebrow:** Playful = gold sticker (4deg, ink border, 2px ink shadow) with three doodle stars; Focused = the `#faf4e8` pill.
- **Cards:**
  - Playful: 1.5px borders with a hard 4px offset shadow (selected green @65%, others ink @45%, `#fffefc`). Phone rows get a 3px version (⚠️ ASSUMPTION, no phone frame).
  - Focused selected card: 1px green border with a soft shadow, as drawn; this drops `Card`'s old green shelf.
- **Talent benefits:** Playful starts "engagement with ai career buddy"; Focused "Free talent assessment". Parent / recruiter rows are the same in both.
- **Footer:** new `components/shared/AuthFooter.jsx` (both looks): copyright, partner squares with "+246 partner companies", About · Privacy · Contact, and the 5px kente stripe (340px green/yellow/red thirds).
  - Privacy opens the shared privacy dialog; Contact is mailto.
  - About → `/` (⚠️ ASSUMPTION: there is no About page).

**Figma inconsistency kept out:** the recruiter-selected frame labels the talent card "STUDENT/GRADUATE"; every other frame says "TALENT".

**Verified** in Chromium at 1728×1117 (both looks) and 390:

- Clicking "Focused" in the bar flips `data-ui-style` live.
- Computed shadows: Focused selected `0 2px 8px … , 0 1px 2px …`; Playful selected `0 10px 24px rgba(56,116,64,.15), 4px 4px 0 rgba(56,116,64,.65)`; Playful others `… 4px 4px 0 rgba(28,42,33,.45)`.
- Footer present in both looks; no page errors; lint clean.
- Note: headless Chromium reports 1.5px borders as 1px even on a plain test box (rounding), so border widths were checked by class.

## [2026-11-15] design | Auth screens get the Playful touches: phase 1, Login

**Source.** Figma pages "onboarding screens-Talent 18 and abover" (`2093:6547`) and "onboarding-talents below 18 years" (`2431:46798`).

- Every auth section now has its original frames with Playful touches (stickers, washi tape, doodle stars, ink borders with hard shadows) plus a later "Focused ·" copy (`8308:*`).
- Product owner (2026-11-15): auth screens have **one** look, the original frames ("a touch of focused and playful"). There is no style switching on auth, and the Focused copies are ignored.

**Phase 1, Login** (`2968:49708`):

- **"WELCOME BACK":** gold sticker (`#ffd86b`, 1.2px ink border, 2px ink shadow, 4deg) with three doodle stars at Figma offsets from its centre.
- **Checkbox:** new `Checkbox look="sticker"` (1.2px #ccc, 2px ink offset shadow; ticked state ⚠️ ASSUMPTION).
- **Register card:** #fefefd, 1.5px ink @55%, radius 16. Its button is 38px tall, 23px sides, 14px Bold, person icon only.
- **Right panel** (`TalentLoginPanelContent.jsx`):
  - "Data Protected": mint, ink border, 3px ink shadow, 3deg; second line 12px Instrument Sans as drawn.
  - Compliance chip: gold sticker, -3deg, sized to its text.
  - Score card: 1.5px ink @55% border plus 4px ink @45% shadow.
  - New: three washi tapes pinned to their photos (offsets from each photo's centre, so they hold on taller panels), three gold doodle stars, and the "🇬🇭 Built for Ghana's next gen" brand sticker (-4deg).
- **Background** (`TalentOnboardingLayout`, all talent auth screens): cream gradient `#fbf6ea → #f4f6ec` plus the grid at 70%. The section is now `isolate`, so the z:-1 glows stay above it.
- **Shared icon:** `GenzDoodleStar` added to `shared/assets.jsx`.
- **Kept:** the Phone / Email switch (env `VITE_LOGIN_IDENTIFIER=both`; not in Figma).

Verified in Chromium at 1728×1117, by eye against the Figma frame at the same scale: no page errors; checkbox ticks; phone 390 layout intact; lint clean.

**Next phases:** role selection → talent 18+ steps (DOB, personal, contact + code, address, education, review, success) → under-18 additions (parent info). The DOB step frame also shows the same panel touches and a Focused / Playful switch in the top bar (open question).

## [2026-11-15] fix | Login: the show-password eye now changes with the state

The toggle did switch the field between masked and visible, but its icon followed whether the field had text (`login-eye-a` grey / `login-eye-b` dark, the same open eye), not the visibility.

- **Masked:** the Figma open eye, unchanged.
- **Revealed:** the same eye with a slash drawn over it, in the eye's colour. This matches `PasswordInput`'s Eye / EyeOff pair (the icon shows what the next click does).
- ⚠️ ASSUMPTION: Figma draws only the masked state.

Verified in Chromium: type password→text→password, `aria-label` "Show password"→"Hide password"→"Show password", `aria-pressed` false→true→false, slash only while revealed; no page errors.

## [2026-11-15] fix | Get started (`/get-started`): centred on phones, no white strip, button band only when pinned, roomier mobile spacing

- **Centring.** The section is a flex column one screen tall below md, and the content uses `my-auto`. It sits in the vertical middle when there is room and starts at the top (and scrolls) on short screens; `justify-center` would have pushed overflow above the top edge.
- **White strip.** The section's min-height was `100vh - 160px`, but the header is 91px, so tall desktop windows showed an empty white strip (69px at 1920×1080). It is now `100dvh - 91px` (`- 53px` below md).
- **Button band.** New `StickyActionBar` prop `surfaceWhenStuck`: the white background, hairline and blur show only while the bar is pinned to the bottom, i.e. while the content after it is below the fold. Used on this page only; the onboarding forms keep their always-on bar.
- **Mobile spacing.**
  - Column gap 12 → 20, padding 16 → 32 top and bottom, gutter 16 → 20.
  - Heading block gap 8 → 12.
  - Role cards gap 8 → 12, padding 12 → 16, inner text gap 2 → 4.

Measured:

| Viewport         | Space above / below              | Bar                                                  |
| ---------------- | -------------------------------- | ---------------------------------------------------- |
| 390×844          | 17 / 17                          | see-through                                          |
| 430×932          | 79 / 79                          | see-through                                          |
| 375×667, 320×480 | starts under the header, scrolls | white while pinned, see-through at its natural place |

Document height = section bottom at every size, 834 to 1920 included. No page errors; lint clean.

## [2026-11-14] fix | Coming soon: no empty cream strip below the page

The bottom-left gold glow (`-bottom-[140px]`, blur 120) poked 140px below the green page because the root only clipped sideways (`overflow-x-clip`). That made the document taller than the page, with an empty cream strip to scroll into. The root now uses `overflow-clip`. Measured at 1914×950, 1440×900, 1024×768, 834×1112, 390×844 and 360×740: document height = page height, no sideways overflow. The page still scrolls where its content is taller than the window (1105px at 1914 wide).

## [2026-11-14] fix | FAQ page: whole card toggles, sticky topic pills on phones and tablets, Buddy mascot centred

- **Whole card toggles** (`FaqAnswers.jsx` `FaqItem`): a click anywhere on an FAQ card opens or closes it. The inner button keeps `aria-expanded` and keyboard use; its click bubbles to the card, so the handler runs once. A click that ends a text selection in the answer does not toggle, so answers can still be copied.
- **Sticky topics below xl:** the pill row sticks under the fixed nav (`top 72 / md 88`) with a translucent backdrop. The "Browse by topic" label shows only on desktop (it is in the xl side card; the phone and tablet frames draw pills only). Tapping a topic now uses `smoothScrollTo` with an offset of nav + pill row + 16, so the group title lands below both bars (smooth on iOS too).
- **Buddy mascot** (`FaqHelp.jsx`): the PNG (160×147) has its drawing at x 13–135, y 17–139 (centre 74, 78, not the canvas centre), so `object-cover` left it about 2px left and 1.5px low. It is now positioned so the drawing's centre lands exactly on the 46px circle's centre (measured 23.00, 23.00).

Verified in Chromium:

- **Card:** a click on the padding opens it; button click and Enter / Space toggle once; a click with the answer selected keeps it open.
- **Topic bar:** stuck flush under the nav at 30% and 60% down the answers on a 390px phone.
- **Topic tap:** the group title lands 16px below the bar at 834px.
- **Label:** hidden at 390, visible at 1440.
- No page errors; lint clean.

## [2026-11-14] fix | Landing: FAQ open item shadow, closing-CTA sticker, story chips

- **FAQ page items** (`FaqAnswers.jsx`, Figma 7797:31776): the open item had a green bar shadow (`0 6px 0 #387440`), copied from the home FAQ. Figma gives open and closed items the same grey hard shadow (`5px 5px 0 rgba(28,42,33,.2)`); only the fill changes, white when open and `#fffdf7` when closed. Checked against the product owner's Figma screenshot; the Figma tools were offline. The home FAQ (`home/FaqSection.jsx`) still uses the green bar and has not been re-checked.
- **"NO CV NEEDED" sticker** on the closing CTA (`FinalCta.jsx`): on tablets it was placed at `left: 84.6%`. On cards narrower than about 780px the ~120px sticker ran past the card's clipped edge. It is now anchored right (`md:right-3`). Measured at 390 / 768 / 834 / 1024 / 1279 / 1440: never past the edge.
- **Story timeline chips** (`stories/FeaturedStory.jsx`): the phone layout was a 2-column grid, so "3 recruiter views · Week 5" broke onto two lines. The chips now flow and wrap as whole pills (`flex-wrap`, `whitespace-nowrap`). One line at all six widths.
- **FAQ search hint:** confirmed with an emulated Mac platform: the chip shows "⌘K" and ⌘K focuses the field. On Windows it shows "Ctrl K" and Ctrl+K works.

## [2026-11-13] docs | New [missing-designs.md](missing-designs.md): handover to design

Screens, states and controls the app needs but Figma does not draw, in three priorities:

- **P1, features with no design:** Share my story, footer pages, parent dashboard destinations, recruiter profile / invoice / tour.
- **P2, missing states:** opportunities sort / pay / no results, verification code lockout, game end states, community tabs, pipeline states, wallet errors, …
- **P3, our stand-ins to confirm.**

Gathered from this week's inspection and the "not drawn" notes across the wiki.

## [2026-11-13] fix | FAQ page: Ctrl+K / ⌘K focuses the search; the contact cards lead somewhere

- **Ctrl+K / ⌘K** anywhere on `/faq` focuses and selects the search field (`aria-keyshortcuts`). The hint chip reads "⌘K" on Mac and "Ctrl K" elsewhere (⚠️ ASSUMPTION: Figma draws ⌘K only). Search still has no results state (see missing-designs).
- **"Start chat"** goes to the account's Career Buddy. Signed out: `/login?next=/profile/filling/career-buddy`. Signed in: talent → `/profile/filling/career-buddy`, recruiter → `/profile/filling/recruiter-buddy`, parent → `/parent?buddy=open`.
- **"Send an email"** stays `mailto:info@ghanatalenthub.com`.
- **"Open WhatsApp"** is `https://wa.me/<VITE_SUPPORT_WHATSAPP>` with a greeting, in a new tab. No support number exists anywhere (the parent help data's `+233 30 000 0000` is a placeholder), so until `VITE_SUPPORT_WHATSAPP` is set the button stays inert. The variable is added to `.env.example`.

Verified in Chromium: Ctrl+K focuses the field at the top and after scrolling; Start chat → `/login?next=/profile/filling/career-buddy`; email href; no WhatsApp link without the variable; with it set, `https://wa.me/233200000000?text=…`, target `_blank`, rel `noopener noreferrer`.

## [2026-11-13] fix | "Bring GTH to my school" goes to the institution sign-up and is drawn as Figma's sixth benefit row

- **Where it goes.** Both copies follow `landing/shared/schoolSignUpPath.js`: For parents & schools › Schools (was `/get-started`, a dead end because the role picker has no school option) and home For everyone › Schools.
  - Default → `/institution/sign-up` (11.1.1a, live).
  - Signed-in school staff → `/institution`. Staff are recognised by `metadata.isPrimaryContact` / `institutionRole` only, not by `organizationId`, which students carry too.
- **Look.** Figma 9553:246776 is not a filled button. It is a sixth row of the benefit list: green check tile plus 17px Medium `#1c2a21` text, 24px below the previous row. The section now renders it as that row, a link whose text underlines on hover or focus (`lp-ul-hover`, triggered from the whole row).
- **Not checked:** the tablet (7815:297339) and mobile (7815:298503) frames; the row reuses the list's responsive sizes.

Verified in Chromium: signed out → `/institution/sign-up`; fake signed-in staff profile → `/institution`; student profile → `/institution/sign-up`; home Schools tab → `/institution/sign-up`; same font, weight and colour as the row above, 24px gap; underline 0 at rest and 100% on hover or focus; no page errors.

## [2026-11-13] fix | "Invite my parent" goes to the child's sign-up and matches Figma

- **Where it goes.** The button speaks as the child, so both copies follow `landing/shared/inviteParentPath.js`: the For parents & schools button and the home For everyone › Parents tab (that tab went to the parent sign-up before).
  - Signed out → `/get-started?role=talent`. Under-18s give a parent's contact at `/onboarding/talent/parent-info`, which sends the invite.
  - Signed-in talent → `/settings/guardian?state=invite`. That form's send is not wired yet.
  - Anyone else signed in → their own home.
- **Parent link.** Added "Are you a parent? Sign up as a parent" → `/get-started?role=parent` under the button (⚠️ ASSUMPTION: not in Figma).
- **Look.** The button was the green primary with an arrow. Figma 7797:29742 is the tertiary lg: `#e1eae2` fill, `#c1d4c4` border (1 top / 2 sides and bottom), `#165d3a` SF Pro Rounded Bold 16/24, radius 14, shadow `0 1px 2px rgba(27,36,44,.12)`, no icons. It now measures 56px tall as drawn (padding minus border, since Figma strokes sit inside).
- **Width.** 190px against Figma's 203, because the landing site loads Nunito, not SF Pro Rounded (see the font note below).

Verified in Chromium: both buttons → `/get-started?role=talent` signed out; parent link → `/get-started?role=parent`; colours, border, radius and height measured; no page errors.

## [2026-11-13] docs | New [backend-integration-gaps.md](backend-integration-gaps.md): what runs without the backend, page by page (mock data, inert buttons, values not saved), from a sweep of every route plus spot checks; api.md "Not wired" marked stale

## [2026-11-13] feat | Opportunities cards open the role, the heart saves it, and login carries on to the destination

- **Card and heart.** On `/opportunities` the card title is a link stretched over the whole card (`::after`). It goes to `/job-postings?tab=browse&job=<id>`. The heart is a separate link above it: `/job-postings?tab=saved&save=<id>`. Signed out, both go through `/login?next=<destination>` (`utils/authNext.js` `loginThen`).
- **Login.** `LoginPage` now follows `?next=` after the code step (`resolveNext`). It only follows a same-app path that fits the signed-in account's area: talent pages for talents, `/recruiter/…` for recruiters, and so on. Otherwise it goes to the usual home. Paths starting `//` and paths with control characters, whitespace or backslashes are refused.
- **Saving after login.** `/job-postings` reads `?save=<id>` (`talentJobsState.pendingSave`). Once the live feed has loaded it saves that role through `toggleSave` if it isn't saved yet, then removes the key.
- ⚠️ **Sample ids.** The landing roles are sample ids the backend doesn't have. Today `job` falls back to the Browse list (the existing unknown-id handling) and `save` is dropped. Both become real with a public jobs endpoint ([backend-integration-gaps.md](backend-integration-gaps.md)).

Verified in Chromium, signed out: a click on the card body and a click on the heart go to the right `/login?next=…`. `resolveNext` passed 11 cases: talent→jobs kept; recruiter→talent page, talent→admin, `//`, `https://`, tab, newline and backslash all go home; no next goes home. A signed-out `/job-postings?save=…` drops the key. Not verified: a real sign-in, since no test account was used.

## [2026-11-13] fix | Opportunities: real counts, working filters, sort menu, Load more only when there is more

All of it runs on the 8 sample roles in the browser. There is no public jobs endpoint yet; see [backend-integration-gaps.md](backend-integration-gaps.md).

- **Matching and counts.** `opportunitiesFilter.js` holds the one matching, sorting and counting logic. The heading ("N roles match your filters" / "No roles match your filters"), the type-chip counts and the sheet's "Show N roles" button all use it. They replace the fixed Figma numbers 312, 1580 and so on.
- **Filters.** LEVEL / WORK STYLE / REGION now filter. Each sample role has `level` / `style` / `regions` / `payMin` / `payMax`, read off its card (⚠️ ASSUMPTION). A group with nothing ticked does not restrict. The pay bar is a two-handle slider (`?pay=min-max`, 0–15,000, default 2,000–8,000 as drawn); roles with no pay figure always pass. With the Figma-drawn defaults the page opens on 5 roles, not 8. The sheet's Reset also widens pay to the full range.
- **Sort.** The "Sort: Best fit" chip opens a menu built on `FilterSelect` (now accepts a node icon and `chevron={false}`). The options are Best fit (featured first, then the drawn order), Highest pay and Company A–Z, stored as `?sort=`. ⚠️ ASSUMPTION: Figma draws the chip only.
- **Load more.** It shows 8 roles at a time (the 8 cards Figma draws) and appears only when more match. It resets on any search, filter or sort change, and the cards keep the sorted order.

Verified in Chromium: region ticks change the counts and the URL; the pay keys move the range; sort reorders A–Z correctly; Escape closes the menu; Load more was exercised at page size 3; no console errors.

## [2026-11-13] fix | Opportunities search applies on Search, not while typing

On `/opportunities` the query and location fields are now local drafts. Pressing Search (or Enter) writes `?q` / `?loc`, which filters the listing, closes the on-screen keyboard and scrolls smoothly to the listing (`#opportunities-listing`), stopping 16px below the fixed nav (`[data-landing-nav]`). The scroll uses the new `src/utils/smoothScrollTo.js`, a requestAnimationFrame animation, because iOS Safari only supports `scrollIntoView({ behavior: 'smooth' })` from 15.4. It re-measures the target each frame, stops if the user touches, scrolls or presses a key, and jumps straight there under prefers-reduced-motion. Back / forward still restore the fields from the URL. Verified in Chromium at 1440px: typing leaves the URL and the cards unchanged; Search sets `?q=design`, and the page scrolls from 0 to 665 over several frames, so the listing ends 120px from the top (nav 104 + 16). 🔶 LIKELY on iOS: not run in WebKit or on a device (WebKit is not installed).

## [2026-11-11] docs | Screen inspection plan: wiki/inspection/ (README + one file per phase, 11 phases, 293 screens) and an interactive checklist page (https://claude.ai/artifact/2XYzEPjfCCJhBU39gdLTaC)

Click maps generated for Phases 1-10 (262 screens, 2,941 controls) by clicking every visible control on a production build with `/api` answered 401 (no session). 532 controls showed no visible effect and 450 could not be tested automatically; both are flagged for checking by hand. 99 screens need a signed-in session, mostly Institution (28), Agency (30) and Platform admin (18), because their gates call the staging backend (`/api/*/me`). They were deliberately not probed signed in, so the clicks could not change staging data. The two email-token pages need a live link. Phase 11 (emails) is a list only.

## [2026-11-07] fix | Recruiter Settings: buttons that had no destination re-checked against the whole Figma file

The Settings canvas draws no prototype links (all `ON_CLICK` reactions have a null target), so the other recruiter canvases and the repo were searched. Wired: Ask Hiring Assistant → recruiter AI chat; Compare plans / Upgrade / Change payment method → onboarding R05 / R06 (⚠️ ASSUMPTION); rail plan-card Upgrade → Plan and billing. Still not drawn anywhere: WhatsApp us, invoice download, Leave organisation, Preview as talent / View my recruiter profile, Privacy, Terms, Replay the tour. New `recruiter-settings-destinations.spec.js`. See [recruiter-settings.md](recruiter-settings.md).

## [2026-11-07] build | Recruiter Settings & Account + Help (Figma 10161:75722, 38 frames: SR-01…27, R-FB/IV/HS-01, R-HP-01…08)

`/recruiter/settings?tab=…` (nine tabs) and `/recruiter/help`, built on the talent Settings / Help pieces by four parallel builders + lead integration; top-bar Help pop-over and profile-menu slots (`DashboardTopNav panels`), the help pop-over also wired into `/recruiter/job-postings`. Frames 0.3-7.0 % (shell, fonts, dialog centring); 60 specs pass; 39 URLs in the responsive gate pass at 320/390/1024/1440; eslint + build clean; the login-bounce regression now covers Settings and Help (renamed `recruiter-no-login-bounce.spec.js`). Found on the way: a truncated Figma PNG export (read as a false 16 % diff), nav glyphs the builders had not compared (four exported from Figma). See [recruiter-settings.md](recruiter-settings.md).

## [2026-11-07] docs | Recruiter Application Pipeline (24 frames) verified by the lead: re-measured 1.9-4.4 % (new frames) and 2.9-5.8 % (7 older), eslint and build clean, responsive audit on the production build (27 URLs x 4 widths), click-through of menus, drawer and cross-flow links; fixed the talent profile toast navigation bug; see [recruiter-application-pipeline.md](recruiter-application-pipeline.md)

## [2026-11-07] build | Recruiter Application Pipeline board, new design (Figma 'Recruiter - Application Pipeline' 10172:10101): PL-01, PL-01b, PL-02, PL-04, PL-06, PL-15 (1.9-3.4 %)

New board (`PipelineBoard`, `PipelineCandidateCard`, `PipelineCardMenu`, board data model + `pipelineBoardModel` helpers, stage chips, qualified switch, search, card menu, drag, bulk bar, empty pipeline), workspace rail with opt-in Settings row. The older board stays for `sidebar=collapsed` (AP3-AP9, re-measured 2.9-5.8 %), hand-off and live data. Dialogs / drawer / toasts: `actions/` (separate agent). See [recruiter-application-pipeline.md](recruiter-application-pipeline.md).

## [2026-11-07] build | Recruiter Messages inbox (Figma 'Recruiter - Messages' 10124:23474): R-MSG-01…11 on `/recruiter/messages` (1.8–6.5 %), replaces the V2.0 recruiter view

New `recruiterMessages/RecruiterInbox*` (list, thread with application card, archive view, empty states, toasts), 25 purpose-named Figma exports in `assets/recruiter-messages/`, e2e 5 tests incl. 320/390. `?view=talent` untouched; T-MSG-01 (talent frame on the same canvas) NOT rebuilt. See [recruiter-messages-inbox.md](recruiter-messages-inbox.md). `✅ VERIFIED`

## [2026-11-06] build | Recruiter Community Engagement (Figma 10026:36840, 48 frames: RC-C01…C17 clubs, RC-CC02…CC17b host, RC-NW01…NW11 network)

The talent Community pages now serve `/recruiter/community…` in the recruiter shell (`communityVariant.js`, per-audience copy hooks, `base` links). Three parallel builders + lead integration. Frames 2.0-11.6 % (font metrics, shell, dialog centring); 35 specs; 59 URLs in the responsive gate pass at 320/390/1024/1440 after the `CircleToast` target fix; eslint + build clean. Top-bar name/search still the shared recruiter shell's. See [recruiter-community.md](recruiter-community.md).

## [2026-11-06] fix | Recruiter job flows: replaced the hand-drawn glyphs with Figma's exported `Icon/*` instances (37 purpose-named svgs in `src/assets/recruiter-jobs/`, inlined via generated `jobGlyphData.js`); e2e 10/10 (two toast tests passed on rerun after slow-server timeouts)

## [2026-11-06] build | Recruiter job flows (Figma 'Recruiter - Job Postings' 10103:59491): 32 new frames (JT-01…11, CT-01…08, JM-01…13, JS-15) + screening flow JS-01…14 by a parallel agent

New `recruiterJobs/` (shared job form, preview, posting detail, manage menu, dialogs), routes `/recruiter/job-postings/new|new/preview|:postingId|:postingId/edit` and `/recruiter/job-templates/new|product-designer/preview`; Job Postings gained the manage menu, five dialogs, toasts and the new posting; Job Templates gained details dialog, My templates, card menu and the Screening criteria tab (`?view=screening`). All 32 frames 1.9–7.5 % (framecmp), eslint/prettier/build clean, e2e 10 passed incl. 320/390. Not verified: exported glyphs (drawn, see page), real API. Details: [recruiter-job-postings.md](recruiter-job-postings.md). `✅ VERIFIED`

## [2026-11-06] docs | Recruiter Talent Search (19 frames) verified by the lead: re-measured 1.3-7.9 %, eslint and build clean, responsive audit on the production build (22 URLs x 4 widths) with the false positives explained; see [recruiter-talent-search.md](recruiter-talent-search.md)

## [2026-11-06] build | Recruiter Talent Search list (Figma 'Recruiter - Talent Search' 10102:34349, TS-01 … TS-10): workspace rail, sort, filter menus, More filters drawer, loading / no-results / first-visit states

`/recruiter/talent-search` re-drawn from TS-01 (3.4 % vs the frame; the old 7249 build differed: "Invite to apply", "View profile", Sort control, removable filter chips, workspace rail `WorkspaceSidebar` via `renderSidebar`, SF Pro Rounded via `useScopedRoundedFont`, 34px title). New: `ui/MenuPanel.jsx` (popover card + rows), `ui/TogglePill.jsx`, `hooks/useDismissableLayer.js`, `sections/talentSearch/` menus, suggestions, More filters (popover at >=1280x960, sheet on smaller viewports so the Ask Buddy button never covers it), states, URL state hook (keys documented in `TalentSearchSection.jsx` header). Mock rules and every ASSUMPTION are tagged in `talentSearchFilterData.js`. `RecruiterPageHeading` got add-only `accentClassName`. The old `TalentSearchFilterSheet` was replaced by the More filters sheet.

## [2026-11-06] verify | Recruiter AI chat follow-up: exact fonts, signed-in recruiter, accessibility, e2e

Follow-up to the 2026-11-04 entry. Fonts: SF Pro Rounded scoped to the recruiter chat (`hooks/useScopedRoundedFont`, shared with the parent screens), Bricolage Grotesque, Instrument Sans and Raleway self-hosted from npm (`@fontsource-variable/*`, imported in `main.jsx`, removed from the Google link); Raleway on the manual-form prompt and the salary captions. Frames re-measured: 2.8 to 4.7 %, the scrolled company frame (`company-edit-scrolled`) 7.4 % (Figma's stray toast and wash). Signed-in recruiter checked with a mocked API (found and fixed: the company edit form now draws only the rows the panel gives it). Accessibility with axe 4.14 + accessibility tree + keyboard (no real screen reader): fixed the unlabeled file input, the trail scroller, missing h1 and landmarks, a second banner in the job form, an unnamed month select, and `ui/Modal` now traps focus and restores it. Full e2e: ran 4,623 of 4,928 before the session ended; 709 visual-baseline failures (no baselines on this machine), 125 responsive failures on pages this work does not touch (e.g. the "Journey map" label wrap in `engagementShell`, `/recruiter/home` labels), 3 `community-browse` failures that pass on rerun, 1 `home` hero-text failure; the last 305 tests (skills-lab responsive) did not run. Details: [recruiter-ai-chat.md](recruiter-ai-chat.md). Nothing committed.

## [2026-11-04] docs | Recruiter job prospecting V2.0 verified and documented: 29 frames re-measured (1.2–7.4 %), eslint/prettier/build clean, responsive audit 39 URLs (phone checkbox targets fixed; bare /recruiter/home label wrap left to the dashboard session); see [recruiter-job-prospecting.md](recruiter-job-prospecting.md). Removed a duplicated home entry from this log.

## [2026-11-04] docs | Recruiter Figma page map: the file has separate recruiter pages (Job Postings 56 frames, Talent Search 19, Messages 12, Pipeline 24, Community, Settings) that were not in the Prospecting link and are not built; listed in [recruiter-figma-pages-map.md](recruiter-figma-pages-map.md)

## [2026-11-04] build | Recruiter AI chat (Figma 'Recruiter - AI Chat' 7958:160771): 30 frames compared with the existing recruiter Career Buddy and aligned

The recruiter Career Buddy (`/profile/filling/career-buddy?role=recruiter&live=0&cb=<state>`) already existed; this canvas re-draws it, so every frame was compared (framecmp 2.4 to 4.8 %, one scroll-position frame 7.4 %; a verbatim text check) and fixed: talent trail with muted checks, Switch Modes, Emma label, wider Bricolage panel, hero and chips as drawn, new one-line `WelcomeBackToast`, the whole company Q&A / job conversation / upload copy verbatim, a new company edit form, an uploading file chip in the composer, fallback form headline, 14 new `cb=` states and `?jobform=` scroll / dropdown states. 12 Playwright tests, 24 URLs in the responsive gate (96 runs at 320 / 390 / 1024 / 1440 pass), no console errors, lint, prettier and build pass. Not verified: the signed-in recruiter, a screen reader, a machine with SF Pro Rounded. Figma inconsistencies (talent trail and 'Talent Profile Panel' on recruiter screens, 'Emma' vs 'Mr.Whitmore') kept as drawn. Details: [recruiter-ai-chat.md](recruiter-ai-chat.md). Nothing committed.

## [2026-11-04] build | Recruiter shell V2.0 (DashboardSidebar/TopNav/PageBackground/PublicProfileCard): 303px rail with Figma card+nav+Profile item, 87px top bar, #F9FBF9 canvas with correctly sized ellipses (`variant="recruiter"`), solid nav badges; new RecruiterSidebarIcons.jsx. Job Postings frame 4.2% -> 1.6%. Profile item has no destination (assumption).

## [2026-11-04] build | Recruiter Messages V2.0: 5 frames reachable by URL

Frames 7249:83993/84379/84775/85147/85536 → `/recruiter/messages` with `view`, `tab`, `conversation`, `thread`, `menu`, `compareMenu`, `forceHover`, `rail` (see useRecruiterMessagesUrlState.js). New list rows, sans title, thread menus, talent-side mirrored thread + dark proposal card; avatars exported to `src/assets/recruiter/messages/`.

## [2026-11-04] docs | Recruiter design-system gap audit (Figma OHG2xsfCCskT8xEn356njv, canvas 1:2): 12 missing shared components, persona colour token missing, per-portal duplicates; see [recruiter-design-system-gaps.md](recruiter-design-system-gaps.md)

## [2026-11-04] build | Platform Admin 7.8: Site copy, Product names, Media library, Content Editor role (92 new frames) + 4 corrections

Compared the Government file `8520:12` against the build using version history (7.8 was the only recent work), built every missing 7.8 frame (foundation by lead, seven parallel builders), corrected sign-in form, support data, Live Ops restricted view and nav. Frame diffs 1.5–8.2% (media up to 10.8%), responsive audit clean at 4 widths on 104 routes, cross-flow 19/19, eslint clean, build passes. Details, URLs, assumptions: [admin.md](admin.md).

## [2026-11-01] build | Talent Games v2: Games tab, 13 ranked / practice games, shared shell, result card (53 frame pairs)

Figma canvas "Talent - Skills Lab" `7500:92564`, sections "Games v2 · 1 … 14" (new since the Arcade build): GV-01 Games tab (new "Skill games" block above the Arcade, which gets the "Arcade" head and "Play style games"), GV-02/03/09/13 details / cooldown / resume / expired dialogs, GV-04…GV-12 Memory Match + quit / time's up / connection lost + result cards (ranked, under 18, play style), and the games Pattern Pulse, Word Shuffle, Switch Sort, Three in a Row, Grid Logic, Sum Grid, Tower Shift, Errand Run, Chess Tactics, Chess Match, Crisis Room, Makola Haggle (PP/WS/SS/TR/GL/SG/TS/ER/CT/CM/CR/MH frames). New route `/skills-lab/play/:gameId` (`GameV2Page`, games auto-discovered from `gamesV2/games/*.jsx`), all state in the URL. Legacy Arcade games untouched. Existing files edited add-only: `App.jsx` (route), `SkillsLabHubPage.jsx` (dialog layer), `SkillsLabGamesTab.jsx` + `skillsLabGamesData.js` (new block + copy), `scripts/playful-leak-check.mjs`, `tests/e2e/helpers/responsive.js` (98 URLs). Built by seven parallel builders on a lead-built foundation; frame table with diff %, assumptions and Figma inconsistencies: [talent-games-v2.md](talent-games-v2.md).

## [2026-10-28] fix | Parent flows wired together: To review → Wards wallets, My wards ↔ Link a ward, Link a ward → Opt out, Evaluate, Report, Notifications → Settings, sidebar and top bar

Ten buttons that only logged now navigate to the flow built in another session; 9 Playwright tests. See [parent-wiring.md](parent-wiring.md). PW-08c is built (toast + three-ward sidebar); PW-08b is not.

## [2026-10-28] fix | Parent Career Buddy aligned with the Parents-file canvas "AI CHAT parent screens" (14 frames, most already built)

The flow existed (`parentBuddyScript.js`, parent role); compared every frame, added `?role=` to `CareerBuddyRoleProvider`, and fixed parent-only differences (Switch Modes button, Avatar step, Emma label, placeholder, welcome copy, 80 % / 48 % panel numbers, [Auto] bubble, the drawn education conversation, file chip, ward e-mail). 5 Playwright tests, errscan clean, build passes; E3's expanded Personal Info sheet is not built. Details: [parent-career-buddy.md](parent-career-buddy.md).

## [2026-10-28] fix | Parent onboarding Flow B: headings in Bricolage like the Figma frames, "Parent / Guardian" pill in the header

Compared Flow B (canvas "Parents onboarding(PATH B)" `2864:36854`, 1920 x 1200 HTML-import frames) with the build: routes, structure and most copy match. Two visual gaps fixed: (1) every Flow B headline (welcome, identity, verification, contact, security, link ward, consent) and the five right-panel headlines were Instrument Serif with an italic accent; Figma draws Bricolage Grotesque 600, accent coloured but not italic (welcome 52/57, step 36/43, panel 30/36 and 34/41, letter-spacing -0.02em), the same as Flow A; the step panels now break the heading where Figma does ("Your identity / builds trust."). (2) `OnboardingNavbar` shows the "Parent / Guardian" pill (`#faf4e8`, border `#eedeb8`, Figma shield icon `assets/onboarding/parent-guardian-shield.svg`) on the six Flow B step routes; ⚠️ ASSUMPTION: Figma draws it instead of "Log In", we keep both. Not changed (data-driven or deliberate): ward banner / link-ward card fields (the invite has no age or curriculum), "Kofi Mensah's" vs "Kofi's", the Ghana Card step off by default (`VITE_PARENT_ID_VERIFICATION`), the standalone "almost_there_popup" frame (talent under-18 content, not a Flow B screen). Verified: eslint + prettier clean; `parent-invited` + `parent-flows` specs pass (one timing-out test passes alone); responsive audit 35/35 and the short-screen run 14/14; every Figma text found except placeholders and Figma's own stand-ins. Pixel diffs stay 4.8 to 7.2 % because the Figma frames carry HTML-import layout glitches (overlapping captions, wrapped headings).

Audit of the whole app found 15 separate plain-toast implementations (parent `ActionToast`, agency Briefing / Query / Settings, institution Roster / Credential / Settings, public-data Share, community Circle / OwnerLive, learning Saved, messages Language, talent Wallet, voice Saved) plus the separate banner system `ui/Toast`. All plain toasts are now variants of `ui/StatusToast` (polite live region, auto-dismiss timer, optional portal, enter / exit motion); the two identical settings toasts are one `ui/SavedToast`, Briefing is `ShareToast` with its own text and offset. Classes are copied verbatim, so the look is unchanged. `ui/Toast` (scrim, queue, Playful skin; auth and profile flows) stays as the banner system. `ui/DialogCard` and `ui/StatusToast` fade / rise in (200 ms) and leave in 140 ms through a clone (`utils/ghostOut.js`), so every close path is animated; reduced motion has no movement. `ParentTextField` gained `labelClassName` / `asteriskClassName` (Figma ink `#1c2a21` / `#387440` by default); the five wrapper overrides are gone. `Turning18Notice` now uses `DialogCard`.

## [2026-10-28] build | Parent Ask Buddy panel: the five reply-in-progress states (PB-01 … PB-05)

Figma canvas "Parent · 13 Ask Buddy" `10089:2105`: `?buddy=thinking|working|writing|slow|stopped|open` on any parent page, built on the shared `ui/BuddyThinking`; diffs 1.8–2.0 %; 8 Playwright tests pass, errscan clean. Add-only edit to `ParentFrame` (the Ask Buddy button now opens the panel). Details: [parent-buddy.md](parent-buddy.md).

## [2026-10-28] fix | Responsive probe: a label beside a smaller chip is one line, not a wrapped button label

The audit's "button labels wrap" check (`tests/e2e/helpers/responsive.js`, below lg) bucketed text boxes by `top / 8`, so the parent home tabs ("Abena" 18 px + "1 flag" chip text 14 px, 2.8 px apart) were reported as wrapped at 768 px whenever the pair straddled a bucket edge; nothing wrapped (tab height 46, measured 640–1023 px). Boxes are now grouped into lines by vertical overlap; a real wrap is still flagged (90 px button test). Parent routes: 298 of 300 combos pass, the other 2 were dev-server navigation aborts and pass alone (`/parent/link-ward` 5/5). No page code changed. See [parent-notifications.md](parent-notifications.md).

## [2026-10-28] build | Emma's talent home (`/home?as=emma`, TC-01 / TC-02) completes the parent-who-is-also-a-talent flow

One talent home, a persona layer: `emmaPersona.js` plus add-only edits to `talentHomeState`, `talentShellData`, `TalentSidebar`, `DashboardTopNav`, `TalentHomePage` and the new `SpaceBanner`. TC-01 7.7 %, TC-02 7.0 %; 10 Playwright tests pass, errscan clean, build passes; Kofi's home verified unchanged. See [parent-spaces.md](parent-spaces.md), [talent-home.md](talent-home.md).

## [2026-10-28] build | Parent notifications and milestones: bell panel, Notifications page, milestone shared with you, "Abena created a GTH account" notice (5 of 8 frames)

Figma canvas "Parent · 09 Notifications and milestones" `10057:67396`: built PN-01 (`/parent?notif=open`, the bell panel on any parent page), PN-04 (`/parent/notifications`, five tabs by `?tab=`), PN-03 / PN-03b (`/parent/notifications/milestone`, `?toast=sent`) and PN-05b (`/parent?notice=abena-joined`). Focused only, mock data. Diffs 3.3 / 1.2 / 1.3 / 1.3 / 4.8 % (`framecmp`); copy check: every Figma text found except the "...clubs..." search placeholder (Figma's own inconsistency); 23 interaction checks, errscan, eslint and a production build pass; responsive audit passes for all new routes except the home's own 768 px "button labels wrap" finding. **Not built (decision 2026-10-28):** PN-05 / PN-06 / PN-07, the SMS and WhatsApp frames (messages the backend sends, not app screens; plan in the wiki page). PN-02 belongs to canvas 12 and was built by the spaces session on the same panel. Add-only edits to `ParentFrame`, `ParentTopBar`, `ui/StatusPill` (`ink` tone). Details and assumptions: [parent-notifications.md](parent-notifications.md).

## [2026-10-28] build | Parent who is also a talent: switch-space menu, build-career dialog, bell panel with both spaces (3 of 5 frames)

Figma canvas "Parent · 12 Parent who is also a talent" `10057:67476`: built PD-02 (`?menu=switch`), PD-04 (`?career=none&modal=career-profile`) and PN-02 (`?notif=open&spaces=both`) on any parent page; diffs 3.4 / 4.4 / 5.0 %; 6 Playwright tests pass, errscan clean. **Not built:** TC-01 / TC-02 (the talent home as Emma, needs a persona layer in the talent home). Add-only edits to `ParentSidebar`, `ParentFrame`, `NotificationsPanel`. Details: [parent-spaces.md](parent-spaces.md).

## [2026-10-28] build | Parent Settings and account: five tabs, log out, close account (9 frames)

Figma canvas "Parent · 11 Settings and account" `10057:67440` (Parents file, Focused only): new `/parent/settings` with Account, Your roles, Notifications, Security and sign-in, Data and account (`?tab=`), the log-out confirm and logged-out screen, and the close-account confirm (type CLOSE) and account-closed screen. Whole-frame diffs 0.8–3.7 %; 18 Playwright tests (`tests/e2e/parent-settings.spec.js`) pass; build passes. Add-only edits to `SettingsLayout` (optional `items` / `hrefFor` / `onLogout`) and `ParentFrame` (optional `dimSidebar`). Details, assumptions and consolidation candidates: [parent-settings.md](parent-settings.md).

## [2026-10-28] build | Parent Help and safety: the help article (PH-02)

Canvas "Parent · 10 Help and safety" `10057:67418` (4 frames). PH-01 / PH-03 / PH-03b were already built by the opt-out flow and match; new: `/parent/help/opting-out` (PH-02, `HelpArticle`, `articleData.js`) and the topic card link. Details: [parent-dashboard.md](parent-dashboard.md).

## [2026-10-28] test | Parent flows: Playwright specs, visual baselines, accessibility pass (and the fixes it found)

New `tests/e2e/parent-flows.spec.js` (20 tests) and `parent-a11y.spec.js` (19 tests); 20 parent routes added to `helpers/responsive.js` `ROUTES`, so the existing responsive gate (100 runs) and `desktop-visual` (40 baselines, git-ignored) cover them. All green on a production build served by `vite preview`: flows 20/20, a11y 19/19, responsive 100/100, baselines 40/40 on two compares. Accessibility: axe-core 4.14.0 (scratch install, no new dependency) + the accessibility tree + keyboard probes + hand-computed contrast; no real screen reader was run. Fixed: nameless profile button on phones (critical), top-bar names that did not start with their visible text, 10 px badge text on phones, focus dropping to `<body>` after Approve fix / Flag again / Opt out / Restore (`focusAfterRender`), every parent page titled "TalentHub" (`useDocumentTitle`), and the "Parent view" chip overlapping the Help icon from 1280 to about 1500 px (now hidden below 1536 px). Left open and written down: six colour-contrast failures that are Figma's own values (pale greys in the chrome, `#999` subtitles, white on the amber chip), the 4 s toast that carries "Undo" (WCAG 2.2.1). The SF Pro Rounded bundled for the parent screens was confirmed loaded on every page, dialog and toast; the Figma diffs barely moved (the ~2.5 % floor is the half-scale export), tables re-measured. Details, how to run, open list: [parent-testing-a11y.md](parent-testing-a11y.md).

## [2026-10-27] build | Parent To review: tabs, certificate / evaluation / assessment reviews, all caught up, collapsed rail (14 frames)

Figma canvas "Parent · 06 To review and approvals" `10057:66783` (Parents file, Focused only): `/parent/review` now has the five tabs (All, Certificates, Evaluations, Corrections, Payments) with counts, the certificate dialog (approve + undo toast, decline with a reason and note), the teacher evaluation page (approve + undo toast, "Don't show Elliot" confirm), the personality results page and its flag dialog (`?view=assessment`, URL-only entry), the all-caught-up card, and the collapsed sidebar rail (`?rail=collapsed`, works on every parent page). New folder `sections/parent/review/`; `ParentReviewPage` now renders it and no longer imports the Flags session's `flags/ReviewCorrections.jsx` (left in place, unused; its `?tab=corrections` frame re-measured 1.3 %). Shared files touched, add-only with unchanged defaults: `ParentFrame` (reads `?rail`), `ParentSidebar` (optional `onCollapse`), `ui/UnderlineTabs` (optional `showZero`), `ParentRailCollapsed` (new). Verified: eslint + prettier clean on the new/edited files, `npm run build` passes, `framecmp` Focused 1.3–3.7 % on all 14, dialogs compared by eye, a scripted browser run of the real flows (tabs, approve / undo, short and valid decline note, hide, flag a trait, caught up, rail toggle, Check into the re-review dialog) with no console errors, no horizontal scroll or text under 12 px at 320 / 390 / 834 for 13 states, the other parent pages re-rendered after the shared edits, and the Playful leak check on the 13 URLs. A real bug found and fixed on the way: two URL updates in one click (toast Undo then its close) overwrote each other; `update()` now reads the live address bar. Not verified: `test:visual` / `test:e2e`, the toolkit `errscan.mjs`, the all-routes leak sweep, screen reader. Tables, assumptions and consolidation list: [parent-review.md](parent-review.md).

## [2026-10-27] build | Parent Help and guides page (`/parent/help`) with the report dialogs: the rest of the Opt out and restore canvas

The two context frames of canvas `10057:1302`, PH-03 and PH-03b, are drawn over a full Help and guides page; it was first left out, now built: `/parent/help` (search that filters six topic cards, the "Talk to the GTH parent team" card with "Chat on WhatsApp" and "Report a concern") hosting the report dialogs (`?modal=report`, `?modal=report-sent&about=abena`). The report dialogs moved into one URL-driven `optout/ReportConcernLayer`, shared by the Help page and the ward page; "Opt Abena out" on the Help page goes to `/parent/wards/abena?modal=opt-out`. Files: `pages/parent/ParentHelpPage.jsx` (+ route line in `ParentApp.jsx`), `sections/parent/help/`, five new `help-spot-*.svg` exports. Verified: PH-03 4.7 % / PH-03b 3.4 % against Figma (was 5.0 / 3.8 over the ward page; the rest is the dialogs sitting lower than Figma's hand-placed ones, measured −66 px), 26 Help-page checks (search, report flow, opt-out hand-off, who/about cases, 390 / 768 / 1100 no overflow, no console errors), the 38 ward-flow checks rerun, earlier screens re-shot at 0.000 %, eslint + `npm run build` clean. Details: [parent-opt-out.md](parent-opt-out.md).

## [2026-10-27] build | Parent opt out and restore: paused ward page, opt-out / restore / report dialogs (6 frames)

Figma canvas "Parent · 05 Opt out and restore" `10057:1302` (Parents file, Focused only): on `/parent/wards/:id` — PO-01 `?modal=opt-out`, PO-02 `?state=opted-out` (the paused ward page), PO-03 `&modal=restore`, PO-04 `?toast=access-restored`, plus the PH-03 / PH-03b report dialogs. Own folder `sections/parent/optout/`; `ParentWardPage` swaps to the paused view and mounts the dialog layer, `WardShell` got `onOpenOptOut`; new shared `ui/ChoiceChips` (the flag dialog's severity chips moved onto it, pixel-identical). Verified: whole-frame diff 2.5–3.0 % on PO-01…04, 38 browser checks (real opt-out, restore, report flows, Elliot wording, Esc, 390 / 768 no overflow or text under 12 px, no console errors), 19 pre-existing URLs re-shot at 0.000 %, eslint + prettier + `npm run build` clean. Not verified: Playwright baselines, screen reader. Details and gaps: [parent-opt-out.md](parent-opt-out.md).

## [2026-10-27] build | Parent evaluate: section A · Start (3 frames)

Figma canvas "Parent · 07 Evaluate my child" `10057:66837`, section A: `/parent/evaluate` (choose ward and type), `?state=resume` (continue where you left off), `?state=none` (no ward to evaluate yet). Parent files only plus one route line. Details: [parent-dashboard.md](parent-dashboard.md).

## [2026-10-27] refactor | Parent dialogs use the design-system `TextInput` (via `ParentTextField`); error shelf fixed

The flag dialog note and the Unlink reason switched from a raw 51px input to `ui/form/TextInput` wrapped in `parent/ParentTextField` (green diamond helper icon, helper line grey even in error, value ink / error red 400, as PW-04c draws it). This fixes the grey error shelf (Figma: dark red #922b21) and gives the dialogs the design-system focus look and flat phone look. Compared with the Figma crops in rest, focused, error and phone; 41 browser checks pass, focus + Esc fine in all six dialogs, no console errors, eslint + `npm run build` + prettier clean. Cost: TextInput is 52 px tall vs Figma's 51, so these dialogs are 1 px taller (0.8–0.9 % whole-dialog diff). Not wrapped: `link/LinkField` (page form), `link/LinkCodeBoxes` (code boxes). Details: [parent-flags.md](parent-flags.md).

## [2026-10-27] refactor | Parent dialogs share one `ui/DialogCard`; flag dialog close icon fixed to Figma's grey

The modal card and its 36px close button moved from `link/LinkDialogShell` to the neutral `ui/DialogCard` (+ `DialogCloseButton`, tone `green` | `grey`); `LinkDialogShell` / `LinkDialogClose` are now thin wrappers, so no Link file changed. `UnlinkDialog`, `VisibilityDialog`, `FlagFieldDialog` and `RecheckDialog` use it. Verified on a dedicated dev server: Unlink, Who can find and Flag again 0.000 % different, Flag a field / note error / Re-review 0.001 % (one 8×8 px box); the six dialogs and the Link institution dialog keep focus inside and close on Esc; 41 browser checks pass, no console errors, eslint + `npm run build` clean, prettier clean on every file touched. Fix: the PW-04 and PW-06 close icons are grey #575755 in Figma (the first flag dialogs drew the green one). Not merged: the dialog text input (design-system `TextInput` differs on focus / error; needs a design call). Details: [parent-flags.md](parent-flags.md).

## [2026-10-27] build | Parent Link a ward: search, link code, request sent, 100+ children dialog (8 frames)

Figma canvas "Parent · 04 Link a ward" `10057:1093` (Parents file, Focused only): `/parent/link-ward` (PW-07 search + "1 match", PW-07c no match, PW-08 request sent, PW-07b/07e/07f link-code dialog entry / error / expired, PW-07d "Caring for 100 or more children?") and `/parent?modal=ward-linked` (PW-09). Own folder `sections/parent/link/`; add-only edits to `ParentApp.jsx` (one route) and `ParentHomePage.jsx` (renders the PW-09 dialog); `wards/` and `flags/` untouched. PW-08c (toast) and PW-08b (expired row) are the My wards page and are handed to that session (details in [parent-link-ward.md](parent-link-ward.md)). Verified: eslint + prettier clean on the new/edited files, `npm run build` passes, `framecmp` Focused 1.5–4.3 % on all 8, every dialog compared by eye, scripted browser run of the real UI flows (typing, code boxes, wrong / expired / good code, Esc, both institution buttons, PW-09 close + link) with no console errors, no horizontal scroll or text under 12 px at 320 / 390 / 834 for all 8 states, and a targeted Playful-leak check on the 8 URLs (no `data-ui-style`, no blank page, no page error). Not verified: the toolkit `errscan.mjs` and the all-routes `playful-leak-check.mjs` sweep (both too slow against the shared dev server, stopped), `npm run test:visual` baselines, `npm run test:e2e`, screen reader, paste into the code boxes. Consolidation candidates (dialog card, text field, code boxes, chips, ward row, close icons, callouts): [parent-link-ward.md](parent-link-ward.md).

## [2026-10-27] refactor | Parent flags merged into the one ward page; shared UnderlineTabs and TabRow "roomy"

The Profile and Flags tabs are now `?tab=profile|flags` on `ParentWardPage` (rendered by `flags/WardFlagsSection`); `FlagsWardFrame` and the separate flags page are deleted, the old `/profile` and `/flags` paths redirect. New `ui/UnderlineTabs` replaces three copied tab bars (`WardShell`, `ReviewCorrections`, the deleted frame); `wards/tabs/TabRow` got an add-only `size="roomy"` used by the Flags tab and To review; `WardShell` got an optional `reviewProfileTo`; `WARD_TABS` Profile/Flags are routed. Verified: 19 URLs screenshotted before and after, the 14 pre-existing screens 0.000 % different, my 5 screens differ only by the ward header's existing "Who can find Abena" link; 41 browser checks pass, eslint + prettier clean, `npm run build` passes. Not done (waits for the Link-a-ward session): shared dialog panel / close button / text input. Details: [parent-flags.md](parent-flags.md).

## [2026-10-27] build | Parent flags and corrections: Profile tab, Flags tab, To review (10 frames)

Figma canvas "Parent · 03 Flags and corrections" `10057:604` (Parents file, Focused only): `/parent/wards/:id/profile` (flag a field, PW-03/04/04b/04c), `/parent/wards/:id/flags` (tracker PW-05, re-review PW-06/06b/06c), `/parent/review` (To review · Corrections PR-08). Own files only (`sections/parent/flags/`, two pages, add-only routes in `ParentApp.jsx`); the Ward pages work is imported, not edited. Verified: eslint + prettier clean, `npm run build` passes, whole-frame diff 1.3–3.1 % on all 10, 38 browser checks (flag/undo/approve/flag-again flows, no console errors, no horizontal scroll at 390 / 768 / 1100). Not verified: Playwright baselines, screen reader, errscan (it crashed on dev-server reloads). Consolidation list and gaps: [parent-flags.md](parent-flags.md).

## [2026-10-27] build | Parent dashboard: My wards and ward page (13 frames)

Figma canvas "Parent · 02 My wards and ward page" `10057:560`: `/parent/wards`, `/parent/wards/:wardId` with Overview, Evaluations, Wallet, Activity and Crew tabs, the turning-18 notice, "Who can find" dialog, unlink dialog and the toasts. Built by three parallel builders inside `src/components/sections/parent/wards/` only; shared files untouched except `App.jsx`/`index.css` one-liners. Details: [parent-dashboard.md](parent-dashboard.md).

## [2026-10-26] build | Parent dashboard `/parent`: home and dashboard (7 states)

Figma file `SCXc457vwiq6o7d9g4jVbh`, canvas "Parent · 01 Home and dashboard". New `/parent/*` router (`pages/parent/ParentApp.jsx`, outside `MainLayout`) with the talent-style chrome copy-adapted for parents (`ParentFrame`, `ParentTopBar`, `ParentSidebar`, the Ask Buddy icon in Focused look) and one page with seven states by `?state=`: busy (PD-01), caught-up (PD-01d), offline (PD-07), first (PD-01b), none (PD-01c), loading (PD-05), error (PD-06). Mock data only. Details and assumptions: [parent-dashboard.md](parent-dashboard.md).

## [2026-10-27] fix | Career Buddy: Continue after Stop shows the finished reply; match cards in the Ask Buddy panel

Live 2026-10-26 18:28 (Ama, local stack): Stop on a readiness reply, then Continue, sent "Please continue from where you stopped." as the talent's words; the agent read it as "continue my profile" and started an education gather. Same family as the 2026-10-25 "Try again" fix. Stop no longer cancels the request: the agent finishes the turn either way, so the reply keeps arriving in the background (not shown) and Continue shows it, waiting for it if needed; if it failed, the same message and chip action go again. A new message drops a stopped reply. (Reading it back from `/career-buddy/history` was tried first: the history call took 40 s+ locally.)

Also: the Ask Buddy side panel (`CareerBuddyFirstChat`) now draws the opportunity match cards (they only rendered on the full screen), as a narrower `compact` card (320 px) under the bubble; `useCareerBuddyLive` exposes `renderOpportunities`.

Verified in the desktop app's browser on the local stack (Ama): panel shows the cards, readiness from the cards asks by posting, Stop then Continue shows the full readiness answer within a second, and Mongo has one run for that message and no "Please continue" run. eslint clean.

## [2026-10-25] build | Platform Admin: Reports, Live ops, Comms, Settings, Audit log, Support, A4 report kit

7.3 Reports (overview, health, export dialogs) + Live ops (dashboard, alert, role-restricted) + the 8-page A4 health report at `/admin/report` (print CSS, `?page=1-8`); 7.4 Comms (inbox, message user, bulk, templates, version history); 7.5 Staff / roles / platform settings / audit log (`/admin/settings/:tab?`, `/admin/audit-log`, Senior masked view); 7.7 Support queue + query detail + reply / escalate dialogs. 94 of 95 frames built (the 7.3.1d v1 cover is superseded). Full URL contract: [admin.md](admin.md). Mock behaviour only; entry points not drawn in Figma (Version history, Export dialog, Support dialogs) are reachable via `?modal=`. ⚠️ ASSUMPTION: Download PDF on the health report does not link to `/admin/report`.

## [2026-10-25] build | Platform Admin (Theme 7): foundation, staff sign-in, five role homes

Figma canvas `8520:12` (84 screens + extras, Focused only, frontend only). `/admin/*` router mounted in `App.jsx` (outside `MainLayout`); chrome (`AdminFrame`, top bar, 303 / 80 rail, persona card, handbook card) is the agency chrome with staff data and reuses the agency button / hero / quick-actions / dialog / code boxes; mock `useAdminSession` with `?role=`. Built and compared against Figma PNGs: 7.0.1a-d staff sign-in (form, 2-step code dialog, locked, expired; working mock flow: demo code → role home, five wrong codes → locked) and 7.0.2a-e the five role homes (one structure, content from `data/adminHomeData.js`). Other sections are stubs. New: `wiki/admin.md`.

## [2026-10-25] build | Institution portal (Theme 11): foundation

Figma canvas `8520:10` (Institutions & Agencies; 87 frames, 79 screens + 8 board-report pages). Chrome copy-adapted from the agency chrome (top bar, rail 303 / icon rail 80 / phone bar + drawer, persona card with the accreditation gate `?verify=`, nav Home · Students · Programmes · Messages · Records · Credentials | Progress, "Your institution page" card), shared hero / banner / button / Ask Buddy re-exported from the agency folder, `institutionState` / `institutionNav` / `institutionFormat` / `useInstitutionSession` + `data/institutionCoreData.js` (Savannah Hills SHS), `/institution/*` router with 14 stub pages + profile-menu stub, `tests/institution/frames.json` manifest. Details and URL contract: [institution.md](institution.md).

## [2026-10-25] integrate | Career Buddy: live opportunity match cards

The live agent chat now draws matched postings as the Opportunity Matching cards (Figma `9053:80615`, card `9222:118005`) instead of a numbered list. Data comes from the agent turn's new `opportunities` field (srt-backend: `opportunityMatch.matchOpportunities` now returns company, work mode, city, pay, key skills held / missing). `careerBuddyLive.js` maps it (`opportunityMatchView`, `closesLabel`, `payLabel`); the per-posting chips are dropped when cards show (`cardChips`); history reloads keep the cards. "Why this match?" sends an `opportunity_detail` chip action with `focus=why` (agent answers from the backend's own match reason and key skills); "View opportunity" opens `/job-postings?job=<id>` (live job detail). Cards without a logo show the company's initials. Verified in Chrome against the local stack: matches turn, Why this match?, View opportunity, reload. Not changed: the scripted demo frames (`?chat=opp-*`).

## [2026-10-25] update | Career Buddy: "Buddy brain" mascot in the reply-in-progress row

Figma `Bin8roWL8sloyc36IgFMuT` (canvas `3641:6671`) replaced the robot avatar + spinner ring + orbit sparkles with a "Buddy brain" mascot (components `9325:546246` Playful / `9325:546762` Focused, instance 56x47 of a 60x50 component). Found by diffing node trees against file version `2413530732846276985` (23 Oct 12:18): no other frame in the canvas changed; the loading frames (CH-08, skeleton rows) are unchanged. `ui/BuddyThinking.jsx` `BuddyThinkingAvatar` now draws glow + brain SVG (`assets/career-buddy/buddy-brain-{playful,focused}.svg`): glow while thinking / working / slow, none while writing / stopped, mascot at 70 % when stopped. Placement checked against Figma PNG exports (< 1 px). Not changed: the penguin `CareerBuddyAvatar` in chat messages / header / FAB (not redrawn). ❓ The J-02 frame sidebar says "Clubs" and the search placeholder "...clubs..."; the code still says "Community" — not renamed (only one frame shows it).

## [2026-10-24] build | Agency portal (Theme 11): foundation

Figma canvas `8605:395409`. Chrome (top bar, rail 303 / icon rail 80 / phone-tablet bar + drawer, persona card, "Your agency page" card, Ask Buddy), shared hero / banner / button, `/agency/*` router with 20 stub pages, URL state hook, mock session (`?mou=`, `?quota=`), formatters, Figma icon exports, frame manifest `tests/agency/frames.json` (114 entries, 2 superseded), responsive-audit URLs. Plan, URL contract, packages and checklist: [agency.md](agency.md). Verified: eslint + prettier clean; chrome checked at 1728 / 1024 / 834 / 390, collapsed rail and drawer, no horizontal scroll. Not built: any page body.

## [2026-10-23] build | Public data dashboards (Theme 8): foundation

Figma canvas `8477:209484`. Chrome (sidebar 288 / rail 80 / mobile drawer, top bar, footer), `/data/*` router with 13 stub pages, URL state hook, suppression + number helpers, region list, Figma icon exports, frame manifest `tests/public-data/frames.json` (107 entries), responsive-audit URLs. Plan, URL contract, work packages and checklist: [public-data.md](public-data.md). Verified: eslint clean; chrome renders at 1728 / 1024 / 390 and the drawer, no horizontal scroll. Not built: any page body.

## [2026-10-23] build | Career Buddy re-check + panel states, voice live captions, opportunity matching, create-a-community, My circle

Career Buddy chat re-checked against the current Figma (36 frames): the Ask Buddy pop-up now shows the thinking / working / writing / slow / stopped rows + Stop generating; nav label "Change input mode"; demo URLs reproduce the Stop pill, actions menu and new-chat tooltip; voice live captions (VC-01..06 × 2 styles + settings row); Career Buddy Opportunity Matching (`?chat=opp-areas|opp-matches|opp-why`, J-02 IPMC page, Focused only). New talent screens: [talent-community-create.md](talent-community-create.md) (19 frames × 2) and [talent-my-circle.md](talent-my-circle.md) (12 frames × 2). Details and gaps: [career-buddy-chat-history.md](career-buddy-chat-history.md). Verified: build, eslint src; framecmp by the section agents (Playful 3–9 %, Focused 1.5–7 %), voice re-run by the lead 3.5–5.1 %; responsive audit + leak check see the build report. Not verified: real mic / speech engine for voice captions, errscan of every new URL, Focused phone widths on the later create-wizard steps, a clean re-run of the My circle NW-01..03/10/11 diffs.

## [2026-10-23] build | Parent emails PE-01..PE-07 (static HTML, Focused only)

From Figma canvas `3:3` of the comms file. 7 files in `emails/parent/focused/`; identical images across all emails were deduplicated into `emails/assets/shared/` (82 image files in total). Details and per-frame diff table: [parent-emails.md](parent-emails.md). Verified: same-size pixel diff 4.6–8.0%, every pair viewed, copy check 0 missing, 390px no horizontal scroll, talent email renders pixel-identical after the dedupe. Not verified: real email clients, dark mode; links are `#`.

## [2026-10-22] build | Talent emails TE-02..TE-12 (static HTML, both styles)

From Figma comms file `GwL8cVTsz2wI4H3jnqL8IH`, canvas `3:2`. 22 new files in `emails/talent/{playful,focused}/` (TE-01 came from an earlier session and is unchanged), ~200 PNG exports in `emails/assets/`. Details, per-frame diff table and known gaps: [talent-emails.md](talent-emails.md). Verified: same-size pixel diff vs Figma 0.5x exports (3.8–8.4%), every pair viewed, copy check 0 missing in TE-02..TE-12, 390px no horizontal scroll except TE-01. Not verified: real email clients, dark mode; links are `#`; mobile layout is our own.

## [2026-10-22] build | New landing pages (LP-01 v2, P-01..P-06, Coming Soon)

From canvas `7797:4614`, desktop + tablet 834 + mobile 430. Details, URL table and known gaps: [landing-site.md](landing-site.md). Verified: eslint, build, overflow/page-error sweep on 10 routes × 6 widths. Not verified: pixel diff; icons are hand-redrawn; PageHero heights differ from Figma.

## [2026-10-21] fix | Engagement layout: journey rail, personality intro + path chooser, certs stage label

Measured against Figma REST data (text tops, 1728 frames). Journey rail cards now within 1px (Career Buddy card was 16px short, Continue button 3px tall). PE-01 hero was up to 58px low; now within about 5px (leftover differences are font-metric / chip-padding artefacts). PA-00: heading block fixed to 148px; the first path card's chip row sits about 20px low (description wraps to an extra line with the fallback font, not verified with SF Pro Round). Stage bar for Certs reads "Certifications". Not re-measured: Focused, IN-04, other personality frames.

## [2026-10-21] build | Engagement revamp: Personality Arcade, CV upload, clamp fixes

Arcade hub + details + archetype modals, arcade-aware `usePersonalityRun`, `:gameId` route to `GamePage`; CV upload page; bulk hero/dialog clamp fixes. Status, URLs and open diffs: [talent-engagement-revamp.md](talent-engagement-revamp.md). Verified: eslint, build, Playful screenshots by eye. Not verified: Focused, pixel diff, skills labs mounting.

## [2026-10-21] build | Career Buddy chat: left history button, thinking states, new history drawer, new chat, Buddy settings

From the 21 Oct Figma update (canvas `3641:6671`). Details, URLs (`?chat=`) and what is not backed by the agent: [career-buddy-chat-history.md](career-buddy-chat-history.md). New: `BuddyThinking`, `CareerBuddyChatParts`, `chatHistoryModel`, `buddyDemoFrames`, `buddySettings`, `Buddy*Icon` set in `assets.jsx`, two spot SVGs in `src/assets/career-buddy/`. Changed: `ChatThread`, `CareerBuddyHistoryDrawer` (rewritten), `CareerBuddySection`, `useCareerBuddyLive`, `careerBuddy.api.js` (abort signal), `index.css` (animations). Verified: eslint/build clean, screenshots compared by eye; not pixel-diffed.

## [2026-10-21] plan | Engagement revamp (manual profile filling): inventoried, blocked on Figma access

Canvas `3125:10352` ("Engagement 1 - gamified"): 12 refreshed sections, 155 screens x Playful + Focused. Only the depth-2 inventory could be fetched (both REST tokens and the Figma MCP are rate-limited for about 4-5 days). Wrote [talent-engagement-revamp.md](talent-engagement-revamp.md) and `tests/engagement/frames.json` (ids, pairing, proposed URLs, resume plan). No screen built. Needs: a Dev/Full-seat token or exported PNGs.

## [2026-10-21] build | Talent Wallet `/wallet` — all five phases (33 screens, W-01 … W-27b)

Built every screen of Figma canvas `8817:693` (33 screens × Playful + Focused × expanded + collapsed sidebar = 132 frames): Home, Transactions, Top up, Withdraw, receipt drawer (phase 1), set-up and KYC (2),
Cycles, savings, redeem, under-18 (3), tuition financing (4), credit score and payouts (5). Phases 4, 5 and under-18 were first built from the node tree while the Dev Mode MCP quota was out; the
REST API then worked again and **every screen in both styles was re-verified against the REST node data** (positions, sizes, colours, copy, per-style spacing, prototype flows) and corrected
([talent-wallet.md](talent-wallet.md)); the four spot illustrations are placed and no assumption remains.
State hook `talentWalletState.js` (every frame is a URL), `WalletFrame`, mock data `walletData.js`. Shell wiring add-only: `activeNav="wallet"` in sidebar / mobile
nav / shell, `WALLET_PAGE` rail data with the opt-in `navGap` flag (card→nav gap 24, divider gap 6 — measured off Figma), `chrome.railHome` makes
`rail=collapsed` use the newer icon rail (with the Wallet tile) like Home. Wallet icons `Wallet*Icon` appended to `assets.jsx`; spot illustrations in
`src/assets/talent-wallet/`. Verified: framecmp 1.2–5.8 % on 106 of the frames, errscan clean on every URL, responsive audit 185/185, leak check clean, build + eslint + prettier clean.
Figma was read through the Dev Mode MCP first, then verified through the REST API.

## [2026-10-20] feat | Talent Messages `/messages` (foundation + four packages; Figma REST blocked)

Built `/messages` (Figma canvas 7387:104275, 49 Playful/Focused pairs + A-01c + HP): state hook `messagesState.js` (every frame is a URL, see top of the file and [talent-messages.md](talent-messages.md)), `MessagesFrame` (talent shell, Messages active, Wallet, badges 142/142/4, `?rail=collapsed`), inbox/conversation/composer (A), job + interview cards and the pre-apply dialog (B), Help me reply (C), accessibility / language "Coming soon" / Messages help copy (D). Shell wiring add-only: `talentShellData.js` (`MESSAGES_PAGE`, Messages nav route), `TalentSidebar`, `TalentMobileNav`, `TalentDashboardShell`, `DashboardTopNav` (messages icon -> `/messages`, EN pill -> `?lang=menu` on Messages), `HelpPopover` (`helpPage: messages`). T-MSG-05 is NOT a dialog: the inline job card in its Passing state. Figma REST was rate-limited (429, ~9 h, plan tier pro / limit low) for most of the build; the MCP was used for the Passed card, icons and gaps. **Nothing is marked verified**: see the "Recovery list" in talent-messages.md for everything that still needs REST (diff %, pdiff, errscan, phone checks). Follow-up 2026-10-21: responsive audit 150/150, leak check clean, build + lint pass; measured 41 rows against the 0.5x exports (37 pairs at 2–7 %); fixed the language modal (art-band height, tilts, doodle positions), the read-aloud bar room, the reaction/chip overlap, T-MSG-05 (thread ends after the recruiter's last bubble, no typing), A-02…A-04 URLs (panel closed), and the headless read-aloud reset. Nothing committed.

## [2026-10-20] fix | Figma token moved out of `.mcp.json`

`.mcp.json` no longer holds the Figma token: the `figma-console` server now reads `"FIGMA_ACCESS_TOKEN": "${FIGMA_ACCESS_TOKEN}"` from a user-level environment variable (each dev sets it once on their machine). The old token is still in git history (pushed) — **revoke it in Figma and set the new value in the env var**. Scripts (`tests/playful/lib/figma.mjs` `getToken`) read `FIGMA_TOKEN`, then `FIGMA_ACCESS_TOKEN` (the `.mcp.json` server's variable).

## [2026-10-21] feat | Messages wired to the API

`/messages` shows the signed-in talent's real recruiter conversations (`services/messages.api.js`, `useLiveMessages.js`, `messagesLive.js`; backend `talentMessages.service.js`, gateway `/api/talent-messages`). Inbox, requests (accept / decline / spam), sending with retry, read receipts, mute / archive / delete / report / block, and the linked job card (pass, apply → real application) all go through the API; drawn frames stay on `demo=1`, signed out, `state=` or drawn `c=` keys. `/messages/:conversationId` (notification links) opens that conversation. Details: [talent-messages.md](talent-messages.md#live-inbox-2026-10-21).

## [2026-10-21] fix | Career Buddy interview review after reopening a chat

Reopened Career Buddy conversations lost the practice / mock interview review card and showed the agent's plain text report instead, including raw placeholders like "[experience]". Cause: the agent's history endpoint dropped `practiceReview` (backend `apps/agent/src/server/career-buddy-routes.ts` TURN_FIELDS, fixed there). Here: `careerBuddyLive.js turnToBubbles` keeps only the verdict line when a turn carries the review card (the card holds the scores and feedback), and `PracticeReviewCard` shows "[experience]"-style placeholders as highlighted "your experience" blanks with a "Fill the highlighted parts with your own details" note.

## [2026-10-24] build | Public data dashboards (Theme 8): all packages integrated

Seven work packages built and wired (see [public-data.md](public-data.md)). Verified: build, eslint, errscan 76 URLs clean, responsive audit 130/130. Lead framecmp diffs are higher than the agents' own numbers (landing ~14 %); pairs viewed, differences mostly font and hero crop. Not verified: full-text checks per frame, phone/tablet pixel parity. Nothing committed.

## [2026-10-23] perf | Career Buddy voice: speak as the reply streams; the mic stays open

- `speechQueue.js` (new): in a voice call or with read-aloud on, each sentence is spoken as soon as it has streamed in (`delta` events), instead of the whole reply after the turn finished as one long utterance (slow to start; Chrome stalls on long utterances). The final reply is authoritative: only the part not spoken yet is queued.
- `useVoiceCapture`: the mic (stream + level meter) stays open for the whole call; only speech recognition stops while Career Buddy thinks or speaks. It used to tear down and re-open the mic (getUserMedia + AudioContext + recogniser) around every reply. The recogniser now restarts itself when Chrome ends it (silence / network), which used to leave the call deaf.
- `useUtteranceSender`: when the recogniser has finalised the words, the turn is sent after 0.6 s instead of 1.5 s (interviews keep their longer pause).
- There is no WebSocket in the Career Buddy path: replies stream over Server-Sent Events (`/career-buddy/turn-stream`). Backend side of the same work: srt-backend `perf/cb-reasoning-temperature`.

## [2026-10-25] build | Agency portal (Theme 11): all packages integrated

Canvas `8605:395409` (Government bodies / agencies), 112 screens under `/agency/*` (agency chrome with a mock signed-in session). Details, URL keys, verification and gaps: [agency.md](agency.md). Verified: build, eslint, errscan 108 URLs clean, framecmp over all frames (mostly 1-5 %), responsive audit partly fixed. Not verified: print/PDF, tablet beyond drawn frames, per-frame text check by the lead. Nothing committed.

## [2026-10-28] build | Parent Ward wallets (canvas 08)

`/parent/wallets` (PWa-01) with approve / decline / limits / top-up / open-wallet dialogs and five toasts over `walletsStore`, shared with the ward page Wallet tab (PW-12). 15 frames diffed 2.1-3.8 %, behaviour 61/61, e2e 57/57, axe clean apart from the shell contrast. Frame to URL table, assumptions, Figma inconsistencies: [parent-wallets.md](parent-wallets.md).

## [2026-11-04] update | recruiter talent-search + job-templates V2.0

Sans titles (RecruiterPageHeading titleStyle="sans-accent"), exported icons + candidate avatars (src/assets/recruiter/talent-search), per-card template tiles, URL state: talent-search ?tab= ?q= ?filters=open; job-templates ?category=. Playfair Display not loaded (banner heading falls back to Georgia).

## [2026-11-04] update | recruiterHome V2.0 (setup view)

New-user hero/gradient restyled (Forest Green #1f4a2b -> #3f7f4c, Bricolage title, shared tertiary Button for Customize, 176px hero). Added existing-user layout (?user=existing): RecruiterHiringOverview, RecruiterApplicantsTable (+ row-action menus via ?actionsMenu=<applicantId>&hoveredAction=<actionId>), recruiterHomeState.js, recruiterHomeApplicantIcons.jsx. Reached at /recruiter/home?view=setup (the dashboard agent owns the bare route). Diff vs Figma: new 2.7

## [2026-11-04] update | jobPostings + jobScreening V2.0

Job Postings/Screening rebuilt to Job prospecting V2.0: Bricolage titles (titleStyle sans-accent), Figma-exported icons (jobPostingsIcons/jobScreeningIcons), corner "..." pill, centred card menu, new Close dialog (scrim #1c2a21@70, 528x304, buttons right). URL state: /recruiter/job-postings ?status= ?menu= ?menuItem= ?modal=close-posting&posting=; /recruiter/job-screening ?dropdown=experience&dropdownItem=. RecruiterListToolbar gained additive `actionIcon` prop. Criteria switches are real toggles (Education off).

## [2026-11-04] build | Recruiter Application Pipeline V2.0: 9 frames reachable by URL

Frames 7249:79017/79474/79940/80546/81163/82719/83356/81797/82258 on `/recruiter/application-pipeline`. Keys `modal` (schedule-interview | cancel-interview | schedule-confirmation), `state` (empty|filled), `format`, `interviewers=open`, `dropdown=job-posting`, `forceHover`, `posting`, `sidebar=collapsed` (see pipelineUrlState.js). Schedule modal restyled to V2.0 (Bricolage titles, 3D time slots in a 4-col grid, Summary Action Bar, open interviewer row, avatars), confirmations now sit over the page; icons are Figma exports (scheduleInterviewIcons.jsx, pipelineBoardIcons.jsx); live wiring (useLivePipeline/pipelineLive) untouched.

## [2026-11-04] build | Recruiter dashboard (Figma OHG2xsfCCskT8xEn356njv, canvas "Recruiter - Dashboard" 10005:38660): 51 distinct frames at `/recruiter/home`

One page, every state a URL param (org switcher / single / pending / none / revoked, jobs row menu + pause + close + empty / suspended / error, talents filter + invite + hint + empty + loading, funnel filter + 7d + drill-in + empty + loading, verification verified / rejected / owner + upload, heat-map region / industry / national / sparse / none, feedback tab + form + validation + withdrew, notifications / language / accessibility pop-ups). New `ui/` primitives Chip, WidgetCard, FilterSelect, Callout, BannerToast, InlineState, SkeletonBlock; add-only props on Textarea, DashboardShell, DashboardTopNav. Old home kept at `?view=setup`. Not built: only the "5+" bell badge of D12. Frame table with diff %: [recruiter-dashboard.md](recruiter-dashboard.md). `tests/e2e/recruiter-dashboard.spec.js` (15). Found and fixed on the way: a URL helper that wrote over a stale copy of the params (org switch lost its `org`), and two org-switcher copies both reacting to outside clicks.

## [2026-11-05] update | Recruiter onboarding R00–R09 reachable by URL (Figma `7356:96249`, 41 frames)

`?state=` seeds on every step (`utils/frameSeed.js`), mock organisation directory for seeded pages, Figma scrim on the organisation / create modals, SF Pro Rounded scoped to the recruiter screens and dashboard. Table with diff %: [onboarding-redesign.md](onboarding-redesign.md). `tests/e2e/recruiter-onboarding-frames.spec.js` (7).

## [2026-11-06] build | Recruiter candidate profile `/recruiter/talent-search/:candidateId` (Figma "Recruiter - Talent Search" TS-11 … TS-19)

Profile, invite dialog, invite sent, save popover, saved, overflow menu, add-to-pipeline dialog, added, applicant profile; every state a URL key (see header of `TalentCandidateProfileSection.jsx`). Whole-frame diff 1.8–3.3% for page states, 7.2–7.8% for dialog frames (Figma centres them in a 1117px viewport). New `ui/IconTileDialog`; add-only `Modal initialFocus`, `Textarea counterInside`. `candidate-photo-*.webp` added (Figma uses one photo for both people).

## [2026-11-06] build | Recruiter screening flow `/recruiter/job-screening` (Figma "Recruiter - Job Postings" JS-01 … JS-14)

All 14 states are URL keys (header of `JobScreeningSection.jsx`, `wiki/recruiter-job-screening-flow.md`); whole-frame diff 2.3–5.1 %. Pipeline hand-off toast added to `ApplicationPipelineSection.jsx` (`?handoff=N`). e2e `recruiter-job-screening-flow.spec.js` 11/11 (JS-08 and the two toast checks re-run singly after slow-server timeouts).

## [2026-12-24] fix | Public pages on real iPhones

- **Cause:** pages under 430 wide were shrunk with CSS `zoom`. Safari sizes flex rows and container units differently inside `zoom`, so rows wrapped or left their boxes. Chrome's phone simulator does not show it.
- `useFitZoom.js` is deleted; `LandingShell` and `ComingSoonPage` have a real phone layout. Do not bring page-wide `zoom` back. This replaces the "zoomed by vw/430" note in the older entry above.
- Stage chips, audience tabs, stats, Skills Lab boxes and streak days are grids on phones.
- `--font-sans` now lists `ui-rounded`, the name Safari needs for SF Pro Rounded.
- Regex lookbehind (`(?<=`) stops a whole file loading on iOS before 16.4: replaced in three files. Do not use it.
- The responsive test measured against `innerWidth`, which grows on phones and hid overflow; it now uses the real width.
- Checked by eye in Playwright WebKit at 375 and 320 (some text pages at 375 only). Not yet checked on a physical iPhone.

## [2026-12-24] refactor | One school journey: v1 kept, the first sign-up flow deleted

- Decision (Gubli): `/institution/*` is the school journey. `/onboarding/institution/*` (32 source files, 8 images) is deleted and redirects. The product owner has not confirmed the wait for accreditation.
- **Sign-up:** three real consent boxes (privacy, Act 843, authority), each sent with the time it was ticked; no terms acceptance is sent any more. Unique address name per school, email proof dropped when a new code is asked for, 60 s / 5 tries / 15 minutes, clear messages when the email or school is already registered.
- **Upload dialog:** problems by type with tips, a failed-rows file that uploads again unchanged, formula-safe downloads, inline fixes for contact and full name now reach the server.
- **Found:** the download icon was invisible: its export has an empty `clipPath`, which hides everything inside. Fixed for that icon. Twelve more have the same fault (`messagesIcons.jsx` 2, `ProgressIcons.jsx` 1, `rosterIcons.jsx` 9) and are not fixed.
- Tests: mocked only. Live specs rewritten, not run. Details in `institution.md`.

## [2026-12-24] fix | White page on iPhone; taken email said early

- **White page while scrolling:** the public pages drew 16 glows (500 to 700px) with CSS `blur()`, which iPhone Safari redraws while scrolling. They now use `landing/shared/Glow.jsx`, a radial gradient of the same shape (compared before and after on eight pages at 375 and 1440: largest colour difference 4 of 255). Do not use CSS `blur()` for large glows. The fixed top bar has a live blur only from xl. Likely cause, not proven on a physical iPhone.
- **Parent sign-up:** an email or phone that already has an account is said on the Contact step (`parentSignup.api.js`, `parent-email-taken.spec.js`, mocked).
