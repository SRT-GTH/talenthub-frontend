# Backend integration gaps

> What the app shows or does **without the backend**, page by page. Use it to plan API work and to know what not to trust when testing.
> Started 2026-11-13 from a sweep of every route, plus spot checks. **Keep it current.** When you wire something, tick it and add the
> service function. When you find a new gap, add it under its page.

**How to read it**

- **Mock data**: the section renders hard-coded sample data, usually a `*Data.js` file next to the section.
- **Inert**: the control only logs (`log('… (inert)')`) or only changes local state where a real save is expected.
- **Not saved**: the UI collects the value but no request sends it.
- **"Live when signed in"**: most portals show the Figma mock in design frames (`?state=`, `?f=`, `?modal=`, `?demo=1`) or when nobody is signed in, and live data otherwise. Those demo frames are deliberate and are **not** listed as gaps. This page lists only what has no backend path at all.
- **Confidence**:
  - ✅ VERIFIED: re-read in the code.
  - 🔶 LIKELY: from the code sweep (file:line given), not re-read one by one.
  - `(inferred)`: the sweep itself was unsure.
- [`api.md`](api.md)'s "Not wired" list is 🪦 STALE: most of those areas are wired now. Trust this page and the code.

## Biggest gaps

| #   | Area                                                                      | Gap                                                                                                                                                                                          | Confidence                  |
| --- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| 1   | Talent Wallet `/wallet`                                                   | No wallet service at all; every screen and about 40 actions are local                                                                                                                        | ✅ VERIFIED                 |
| 2   | Recruiter portal                                                          | Dashboard, talent search, candidate profile, job templates, job postings CRUD, screening, messages, settings, help and community are all mock. Settings **Log out does not end the session** | 🔶 LIKELY (logout ✅)       |
| 3   | Parent sign-up without an invite (`/onboarding/parent-welcome` … `/done`) | Every step is simulated with a timer; the contact OTP is hard-coded to `123456`                                                                                                              | 🔶 LIKELY (OTP ✅)          |
| 4   | Parent portal                                                             | Evaluate, wallets, notifications, settings saves and help                                                                                                                                    | 🔶 LIKELY                   |
| 5   | Public data `/data`                                                       | Opportunities directory, partners, showcase, report, digest subscription, PDF export                                                                                                         | 🔶 LIKELY                   |
| 6   | Landing site                                                              | No data API anywhere: opportunities, stories, partners and the coming-soon waitlist are all sample data or local                                                                             | ✅ VERIFIED (opportunities) |
| 7   | Platform admin                                                            | Content Editor role is mocked; media uploads are simulated; the report kit shows Figma figures; comms test/schedule                                                                          | 🔶 LIKELY                   |
| 8   | Recruiter payment                                                         | Simulated by the backend: no Paystack; a card ending `0002` is declined (`recruiterOnboarding/billing/paymentApi.js`)                                                                        | ✅ VERIFIED                 |

---

## 1. Landing site

Pages: `src/pages/landing/*.jsx`.

### `/talent-map` ✅ VERIFIED (2026-12-29)

- [ ] **Everything is sample data** (`talentMap/talentMapData.js`): beams, ticker, totals, regions, demand by city, talent flows, hotspots, rankings, the skills preview.
- [ ] Needs a public, aggregate-only endpoint that applies the page's privacy rules **on the server**: 15 minute delay, counts under 5 shown as "a few", town or region level only, under-18s in totals only.

**Live:**

- Published site copy only: `copy/copyBundle.js` calls GET `/copy/bundle`, applied by `useCopySection`.

### `/opportunities` ✅ VERIFIED (2026-11-13)

Needs a **public (no login) jobs endpoint**, which does not exist yet. It should take `q`, `loc`, `type`, `level`, `style`, `region`, `pay`, `sort` and paging, and return results with real ids, a total, and counts per type.

- [ ] **Listing:** the 8 sample roles in `landing/opportunities/OpportunitiesData.js` (`JOBS`). The search, filters, sort, counts and Load more all work in the browser over these 8, in `opportunitiesFilter.js`. Swap that file's results for the API's.
- [ ] **Hero chip** "1,580+ live roles" is fixed text (`HERO.chip`).
- [ ] **Filter facets** (`level`, `style`, `regions`, `payMin` / `payMax`) are read off each card: ⚠️ ASSUMPTION.
- [ ] **"Best fit"** is the drawn order. A visitor has no fit score; the real score needs the API, and only applies once signed in.
- [ ] **"Newest" sort** is missing: the roles carry no real posted date (all say "Posted 2d ago").
- [ ] **Card and heart:** they route to `/job-postings?job=` / `?save=`, through login when signed out. The sample ids don't exist in the backend, so the role can't be found (the page falls back to the list) and the save is dropped. They become real once the cards carry backend job ids.
- [ ] **Fit strip** "Sign up to see your fit score" is static.

### Other landing pages 🔶 LIKELY

- [ ] **Home opportunity cards:** `landing/home/OpportunitiesData.js`. "Browse all opportunities" is inert (`OpportunitiesSection.jsx:197`).
- [ ] **Stories:** home and `/stories`, from `landing/home/StoriesData.js` and `landing/stories/StoriesData.js`. "Share my story" is inert (`ShareYourStory.jsx:40`).
- [ ] **Partner strip:** `PartnerStripData.js`.
- [ ] **FAQ page:** `landing/faq/FaqData.js`. FAQ search is inert (`faq/FaqSearch.jsx:18-20`).
- [ ] **For parents & schools:** `ParentsSchoolsData.js`.
  - "Approve" / "Review first" on the phone mock are inert (`ParentsSection.jsx:55,65`).
  - ✅ 2026-11-13: "Invite my parent" → talent sign-up or Settings › Guardian (`landing/shared/inviteParentPath.js`). The Guardian form's send is still not wired (see Talent › Settings).
  - ✅ 2026-11-13: "Bring GTH to my school" → `/institution/sign-up` (live), or `/institution` for signed-in staff (`landing/shared/schoolSignUpPath.js`).
- [ ] **Features, How it works:** `FeaturesData.js`, `howItWorks/HowItWorksData.js`. Static marketing copy; likely fine as it is.
- [ ] **Coming soon:** `ComingSoonData.js`.
  - The **waitlist email form only sets `?state=joined`**; no request is sent (`pages/landing/ComingSoonPage.jsx:63`).
  - Copy link and share chips are inert (`ComingSoonCenter.jsx:150,160`).
- [ ] **Language switch** (EN · GH) is inert (`LandingNav.jsx:55`).

- [ ] **`/coming-soon` joined state:** the referral link is the Figma sample `gth.com/join/kofi-k7` and the queue number "1,243" is fixed (`ComingSoonData.js:34`, `ComingSoonCenter.jsx`). 🔶 LIKELY (inspection 2026-11-22)

## 2. Auth and onboarding

**Live:**

- Login, forgot and reset password.
- Talent onboarding: `onboarding.api`, `location.api`.
- Parent **invited** flow: `parentInvite.api`.
- Recruiter onboarding: `recruiterOnboarding.api`.
- Institution onboarding: `institutionPortal.api`.
- Agency sign-up, set password and MoU.
- School links, guardian consent and complete invite: `institutionPortal.api`.

**Gaps:**

- [x] **Parent flow A (no invite)** is live since 2026-11-28 (`parentSignup.api.js`): contact code (`/auth/contact-verification/send|verify`), account (`/auth/register`, `entityType: 'parent'`), then the parent login (two-step). ✅ VERIFIED in a full staging run (`tests/e2e/parent-signup.spec.js`). Still simulated:
  - **Taken email found too late:** `/auth/contact-verification/send` does not check for an existing account, so a parent only heard "account exists" on the last step. Since 2026-12-24 the Contact step calls `/recruiter/signup/send-code` (checks email and phone, then sends the same code). **Wanted:** the same check in `/auth/contact-verification/send`, for parents and schools.
  - **False "already exists":** `/auth/register` also refuses when the part before the @ matches someone's username (ama@gmail.com blocks ama@yahoo.com), because `username` defaults to it. The early check cannot see this. **Wanted:** make the default username unique instead of refusing.
  - **Verification upload:** the Ghana Card and photo are not sent; no pre-account upload endpoint. The review says "Not uploaded yet". (`ParentVerificationSection.jsx`)
  - **Link ward (A):** shows the sample ward "Abena"; `/parent/link-ward`, `/parent/search-ward` and `/parent/wards/search` are all 404 (a lookup of wards whose registration named this parent, before the account exists). (`ParentLinkWardSection.jsx`)
  - **Done (A):** shows a sample ward with "WARD_AUTO_LINKED".
  - **Relationship is not saved:** `/auth/register` rejects `userData.relationship`.
  - **Phone is not verified:** the code goes by email only, as in the talent flow.
  - **Two codes:** `/auth/register` returns no session and ignores the contact `verificationToken`, so a new parent gets a second emailed code at first login. Needs a register option that returns a session or accepts the verification token.
  - **"Keep me logged in"** is not sent (no API option, same as `/login`).
  - **Consent "Read full document"** (three dialogs on Review): no policy page to open.
  - The flow B invited path needs ward tokens (`make_wards.js`, `C:/Backups/parent_wards.json`) to be tested end to end; 3 tests skip without them. ❓ NEEDS-CLARIFICATION
- [ ] **Talent sign-up and login (`/get-started`, `/login`, `/onboarding/talent/*`)** (checked 2026-11-17). The flow itself is live: `onboarding.api` start / capture / upload-photo / verify-contact / resend / activate / schools / status, and `location.api` regions, districts and towns. Still missing or front-end only:
  - **Local setup:** `/start` needs `VITE_TENANT_ORG_ID`. Without a `.env` it sends a blank id and staging answers "Organization not found" (copy `.env.example` to `.env`). ✅ VERIFIED.
  - **Education level / grade options** are hard-coded (`OnboardingEducationPage.jsx` `LEVEL_OPTIONS`, `GRADES_BY_LEVEL`). They are meant to come from the `education_grade` platform enums once those are seeded. The age limits on levels and grades are also front-end only (`MIN_AGE_BY_LEVEL`, `MIN_AGE_BY_GRADE`). Primary has no grades on purpose: GTH starts at JHS, and picking it opens the "level not eligible" pop-up. 🔶 LIKELY
  - **Institution search is live:** `GET /v1/onboarding/schools?q&level` returns registered GTH institutions plus the backend's school directory, and suggestions show after 2 letters. ✅ VERIFIED on staging: universities (KNUST, University of Ghana…) and SHS (Achimota, Prempeh, Wesley Girls') are found. **Gaps:** the directory has **no JHS schools**, so a JHS search returns nothing and pupils must type their school in. The endpoint rejects searches under 2 characters (`q` length ≥ 2), so suggestions start at the second letter; lowering this to 1 is a backend change.
  - **Degree years:** University now offers Years 1-6 (5- and 6-year degrees such as architecture, engineering, medicine, pharmacy, dentistry). `educationGrade` is sent as `year-5` / `year-6`; whether the backend's grade validation accepts these isn't confirmed (it needs a session that has completed every earlier step). ❓ NEEDS-CLARIFICATION
  - **Nationality list** is hard-coded (`OnboardingPersonalInfoPage.jsx` `NATIONALITY_OPTIONS`); no lookup endpoint. 🔶 LIKELY
  - **Contact codes:** staging accepts `123456` while the backend's test bypass is on, and SMS delivery isn't live (the code goes by email). The SMS / Email badges in the code pop-up are visual only. 🔶 LIKELY
  - **Parent / guardian:** Figma says one contact method (phone OR email) is enough, but the backend rejects the parent step without an email, so the page requires it. Needs a backend decision: accept phone only once SMS works. ✅ VERIFIED (page rule)
  - **"Keep me logged in"** on login is local state only; it isn't sent to the auth API and doesn't change token lifetime (`LoginPage.jsx`). 🔶 LIKELY
  - **Onboarding tutorial video** is a "coming soon" placeholder; no video source (`LoginTutorialModal.jsx`).
  - **Welcome toast** says "Welcome to GTH, Student!" for everyone: the role picked on `/get-started` isn't read back (`OnboardingWelcomePage.jsx`).
  - **Done page:** name, score, XP and rank are demo constants in demo mode; "Invite a friend" is inert; "Copy link" copies the site address, not a profile link (`OnboardingDonePage.jsx`).
  - **Photo size limit** (5MB) is checked in the browser only; confirm the backend's upload limit matches.
  - **Role choice isn't saved:** `/get-started` waits 700ms and navigates; nothing is sent ("replace with the real /role POST when the endpoint lands", `GetStartedPage.jsx` `handleContinue`). ✅ VERIFIED (2026-11-21)
  - **Curriculum isn't collected:** the Education recorded pop-up in Figma lists a Curriculum row, but the education step has no curriculum field and none is sent. Needs a product decision plus a field in `captureStep`. ✅ VERIFIED (2026-11-21)
  - **Review page data the app doesn't hold:** the Talent Score strip isn't rendered (no score before activation), and the Ghana Card "Verified" badge, "Phone & WhatsApp" and the nationality flag aren't shown, because the session summary doesn't return them. 🔶 LIKELY (from `onboarding-redesign.md` › Still open)
  - **Done page contact row** always says "Phone and email verified" (`OnboardingDonePage.jsx` `liveSteps`), but codes go by email only until SMS is live, so the phone isn't really verified. Should come from the backend's verified channels. ✅ VERIFIED (2026-11-21)
  - **Under-18 flow:** the parent step is live (`captureStep` with name, relationship, email, phone). The Done page shows "Notified by email" only when the backend returns `guardianNotified`. Whether staging actually sends that email hasn't been checked. ❓ NEEDS-CLARIFICATION
- [ ] **Recruiter payment:** simulated by the backend (no Paystack) ✅. Organisation search uses mock results on frame URLs only (`organisationData.js:77`).
- [ ] **"Watch tutorial":** the school sign-up has no button (Figma hides it), so the school tutorial cannot be opened. Talent sign-up and login now open the onboarding tutorial (2026-11-15).
- Stale "mock data" comments in code that is now live:
  - `OnboardingReviewPage.jsx:67`
  - institution `ValidateSection.jsx:53`, `ConfirmSection.jsx:53`, `ReportSection.jsx:61`, `ContactVerificationModal.jsx:44`

## 3. Talent app

### `/home`

Live: `talentHome.api`, `quests.api`, `streak.api`, `xp.api`, `settings.api` (recruiter activity) and global search.

- [ ] **Evaluations and badges** have no backend (`useLiveMoreForYou.js:23`). The sidebar shows "–" when there is no data (`talentShellData.js:335`).
- [ ] **Home layout editing** is local, "mock; swap for an API" (`TabsHomeLayoutStore.js`).
- [ ] **A11y preferences** are stored in localStorage only (`useA11yPrefs.js`).
- [ ] **"People to link up with" card** is demo only; the live home hides it and never calls the circle API (`HomeColumns.jsx` `CrewCard`). ✅ VERIFIED (2026-11-21 inspection)
- [ ] **Sidebar Clubs badge** ("3") is a demo constant; there is no live circle-invitations count (`talentShellData.js` `withClubsBadge`). ✅ VERIFIED (2026-11-21 inspection)
- [ ] **Bell pop-up signed out** always calls GET /notifications and shows "We couldn't load your notifications" on demo URLs; the drawn mock in `notificationsData.js` is unused (`useNotificationFeed.js`). ✅ VERIFIED (2026-11-21 inspection)

### `/notifications`

Live: `fetchNotifications`, mark read, mark all read.

- [ ] **Inert actions:**
  - Interview "Add to calendar" and "Prep" (`NotificationsScreen.jsx:515,518`)
  - ~~Pop-over Settings~~: fixed (2026-11-21 inspection), opens `/settings/notifications`
  - Help WhatsApp (`HelpPopover.jsx:261`)
- [ ] **Ping settings** ("Instant", "Daily digest"…) are hard-coded (`notificationsData.js` `PING_SETTINGS`); `GET /notifications/preferences` exists in `notifications.api.js` but is unused. ✅ VERIFIED (2026-11-21 inspection)
- [ ] **Recap and Coming up cards** are static copy. ✅ VERIFIED (2026-11-21 inspection)

### `/job-postings`, `/opportunity-guidance/job`

Live: `talentJobs.api` (feed, detail, apply, save / unsave, withdraw) and `interviews.api`.

- [ ] **Inert:** Share, "Boost: have it / learn it" (`JobDetailScreen.jsx:288,558,561`). "Prep with buddy" now opens Career Buddy (2026-11-21 inspection).
- [ ] **Saved roles have no saved date:** the live feed sends no `savedAt`, so the Saved tab's "Most recent" sort reads the creation time inside the bookmark id (`talentJobsLive.js` `savedAtOf`). The backend should return `savedAt`. 🔶 LIKELY (2026-11-22)
- [ ] **Browse demo rows** have no `industry`, so the Industry filter only appears with live data (`talentJobsData.js` `BROWSE_ROWS`). ✅ VERIFIED (2026-11-21 inspection)
- [ ] **`/opportunity-guidance/job` is fully mock** (`opportunityGuidanceData.js`); it never uses the live feed (`OpportunityJobPage.jsx:38`).

### `/messages`

Live: `messages.api`, `interviews.api`.

- [ ] **"Help me reply"** AI drafts are mock (`talentMessages/helpReplyData.js`). Tone, "shorter" and "more formal" are inert (`HelpReplyPanel.jsx:247,319,326`).
- [ ] **Smaller items:**
  - Language menu ("coming soon")
  - Read-aloud speed (`MessagesA11yReadBar.jsx:75`)
  - "View role" (`MessagesThreadParts.jsx:185`)

### `/learning`

Live: `learning.api`, `learningPath.api`.

- [ ] **Lesson media and quiz content** have no backend (`services/learning.api.js:21`). "Mark module done" is a stand-in (`LessonPlayer.jsx:244`).
- [ ] **Weekly goal and level cards** appear in demo mode only (`LearningInProgress.jsx:363`).
- [ ] **Inert:** certificate Share and Download (`LearningCertificates.jsx:88,98`). The "Ask Career Buddy" buttons now open the chat (2026-11-21 inspection), but the text typed in the lesson box isn't passed into it.

### `/wallet` ✅ VERIFIED: no service

- [ ] **Everything is mock:**
  - Data: `talentWallet/walletData.js`, `walletCyclesData.js`, `walletFinancingData.js`, `walletCreditData.js`, `walletKycData.js`.
  - Withdraw, KYC, top-up, savings, payouts, financing, credit and receipts run in local state or only log. That is about 40 actions across `WalletFinancing`, `WalletPayouts`, `WalletSavings`, `WalletHome`, `ReceiptDrawer`, `WalletCycles`, `WalletUnder18`, `WithdrawDialogs`, `WalletCredit`, `WalletOnboarding` and `WalletTransactions`.

### `/settings`

Live: `settings.api` (account, preferences, notifications, privacy, block, pause, password, sessions, data download, deactivate, logout) and `support.api`.

- [ ] **Guardian tab:** sending an invite only logs (`SettingsGuardian.jsx:35`).
- [ ] **Two-step verification:** local state only (`SettingsSecurity.jsx:62,162`; `SettingsBSecurityDialogs.jsx:237,242`).
- [ ] **Help centre:** topics, FAQ and articles are static (`talentSettings/helpData.js`). Article helpful / related / ask Buddy / WhatsApp / Report only log (`HelpArticleView.jsx:79,278-322`).
- [ ] **Send feedback:** only logs (`SendFeedbackDialog.jsx:58`).
- [ ] **Parent Figma re-check 2026-11-29 (new gaps):**
  - **Flow A shows a fictional ward to a self-serve parent:** the welcome toast, the "Ward status: Active · Kofi Mensah" card, the log-in toast and the link-ward step ("Abena") are static sample text (`ParentWelcomeSection.jsx`, `ParentLoginSection.jsx`, `ParentWelcomePanelContent.jsx`). mock
  - **Live Home has no data routes beyond `/parent/me`:** `/parent/home`, `/summary`, `/activity`, `/waiting`, `/review`, `/who-viewed`, `/profile-views` all 404, so Who viewed, Waiting-for-OK, activity and readiness have no source. ✅ VERIFIED (probes 2026-11-29)
  - **Home Customize** has no persistence (`/parent/layout`, `/parent/preferences/home` 404). ✅ VERIFIED
  - **Ward page throws on an empty payload:** `GET /parent/wards/:id` returning 200 with `{}` fails with "reading 'gender'". Found with a fake session, may be an artifact. 🔶 LIKELY
  - **Ward Activity and Crew filter chips** are client-side over mock rows; live wards only expose "All" (no per-category activity). 🔶 LIKELY
  - **Invite a teacher** and **Invite by SMS** (unmatched ward) have no endpoint found; SMS would also need the ward's phone, which the form does not collect. ⚠️ ASSUMPTION
  - **Bell panel "Mark all read":** `PUT /notifications/mark-all-read` exists but the panel shows the static list, so there is nothing to wire. 🔶 LIKELY
  - **Settings Change photo / Download PDF / Disconnect** and **Help WhatsApp**: already listed above; still inert on 2026-11-29. ✅ VERIFIED
  - **Certificate "Open full file"** (To review): no PDF in the mock and no viewer drawn.
  - **Signed-in parent check 2026-12-05** (local parent test account, staging, production build, no linked ward; headless browser, one run). ✅ VERIFIED unless marked:
    - **Bell panel shows demo data for a real parent** ("Abena wanted you to see this", "Payment request GHS 90.00", "Elliot reviewed your evaluation") while the Notifications page correctly says "No notifications yet". Source: `parent/notifications/data/notificationsData.js`. Wire the panel to the same feed as the page.
    - ✅ Fixed: the signed-in loading state says "Getting your wards’ updates" (no sample names); the signed-out demo keeps the Figma wording.
    - **`/parent/notifications/milestone`** is reachable and shows "Abena's milestone" with a "View Abena" link: hard-coded (`ParentMilestonePage.jsx`, `MilestoneShared.jsx`), not tied to the account. `/parent/wards/abena` shows the My wards empty page, not a "ward not found" state.
    - **My wards lists the labels "Active", "Opted out", "Pending link"** as static text with no wards under them.
    - **Parent token calls talent routes:** `GET /guidance/opportunities` returns 403 on /parent/review, /parent/wallets and /parent/link-ward, and `GET /profiles/journey` returns 400 on /parent/notifications; both fire from the shared top bar (red console errors, no page errors). Fix: do not call them when the role is parent.
    - **Not checkable without a ward:** the real ward page, Flag / Opt-out / Approve, To review items, Evaluate, ward wallets, milestone and message previews. Needs a child account naming this parent (phone or email match), a 6-character link code, or the ward data file.
    - 🔶 LIKELY, unconfirmed by hand: the Settings Notifications and Security tabs and the EN language button did not respond in the script (selector may be wrong); the sidebar "Ward wallets" from /parent/evaluate went to /parent/evaluate once, and "Home" went to /parent/link-ward once. Update 2026-12-06: the two sidebar misroutes were script artifacts (16 waited clicks all correct); the bell, Home loading text and milestone page were fixed (see log).
    - **Signed-in parent with a linked ward (2026-12-06, one throwaway ward, staging):** ✅ VERIFIED by the agent's run; the first two items also in source.
      - **No UI makes a link code:** `createParentLinkCode` (`POST /parent/link-code`) is defined in `parent.api.js` and used nowhere, so a parent can only link with a code the ward obtained another way. Naming the parent by email at the minor sign-up did NOT auto-link (Home still said "No ward linked yet").
      - **Link-code dialog:** `POST /parent/link-with-code` returned 200 but the dialog showed no success state and stayed open with the code in the URL. 🔶 LIKELY (one run).
      - **Relationship chips** (Son, Daughter, Nephew, Niece, Ward) have no Mother or Father: as drawn in Figma, so a design question, not a code bug.
      - **To review** stayed on "Loading what waits for you…" and never listed the ward's pending flag. 🔶 LIKELY.
      - **Flags and approvals create no notification rows** (only the opt-out reversal did). 🔶 LIKELY.
      - **Works:** Home with a ward, My wards row (Active, Open), ward page Overview / Profile / Flags, Flag a field (shows as Pending), Opt-out and Restore access (creates "Opt-Out Reversed"), Who can find dialog. **Not available yet (by design):** ward Evaluations, Wallet and Crew tabs, Evaluate, ward wallets. **Not exercised:** Approve (needs the ward to correct a flag, which is a separate ward sign-in), Unlink (dialog opens only).
      - One burst of `GET /parent/me` and `/parent/wards/:id` returning 500 in one run; reruns clean (staging flake). "Learning settings" showed "Loading…" in two runs. 🔶 LIKELY.
- [ ] **Inert:**
  - Change account type and avatar (`SettingsAccount.jsx:324,331`)
  - "Choose per skill" (`SettingsPrivacy.jsx:343`)
  - Disconnect Google (`SettingsSecurity.jsx:212`)
  - Verified-skills PDF (`SettingsData.jsx:252`)
  - Help contacts (`HelpSupportPage.jsx:305`)
  - "Suggest an article" and WhatsApp (`HelpPopoverFlow.jsx:218,294`)
- [ ] **`/logged-out`** always says "You're logged out, Kofi", "4 applications" and "12-day streak", even after a real logout (`LoggedOutScreen.jsx:26` `SESSION`). ✅ VERIFIED (2026-11-21 inspection)
- [ ] **Log-out confirm:** the streak line only shows in demo; it doesn't read live streak data (`LogoutConfirm.jsx:24,34`). 🔶 LIKELY (2026-11-21 inspection)
- [ ] **`/settings/help?demo=1`** still calls `/support/cases` (401 signed out) (`HelpSupportPage.jsx:110`). 🔶 LIKELY (2026-11-21 inspection)

### `/skills-lab`, `/my-assessment`

Live: `skillsLab.api`, `skillsLabWeekly.api`, `games.api`, `assessment.api`.

- [ ] **Game content:** legacy skill and personality game content is local data; only results are posted (`talentSkillsLab/skillGames/*Data.js`, `games/personality/*Data.js`).
- [ ] **Skills Lab inert:** "Preview recruiter view" (`LabDetailScreen.jsx:154`). "Resume attempt" now opens the lab (2026-11-21 inspection).
- [ ] **My Assessment mock:** the TypeScript full flow and the per-skill library (`talentAssessment/assessmentData.js`). Topic breakdowns are mock only (`liveSkillEvidence.js:6`). "Best work" has no data (`liveOverview.js:354`).
- [ ] **My Assessment inert:** Recruiter-view "Message" (`RecruiterView.jsx:89`). Re-checked (2026-11-21 inspection): `OverviewCards.jsx` rows and "Prefer games" log and then navigate (never dead), and "Chat with buddy" now opens Career Buddy in demo too.

### `/community`

Live: `community.api`, `circle.api`, `careerBuddy.api`.

- [ ] **Create and manage a community:** stored in sessionStorage as a stand-in for POST `/communities` (`create/createCommunityStore.js`).
- [ ] **Mute, "Request a community", pending-review card:** no backend (`CommunityBrowseLive.jsx:46`, `CommunityPageLive.jsx:66`).
- [ ] **Circle:**
  - Following / feed, mentors and messaging are hidden (`CirclePage.jsx:75`).
  - "Learn from" is local (`circleStore.js:122`).
  - Congratulate only shows a toast (`CircleFeed.jsx:16`).
  - "Save to list" and "Invite to apply" are toast only (`NetworkRestrictionDialog.jsx:17`).
  - The rail badge is not wired (`CircleFrame.jsx:17`).
- [ ] **My crew right column, signed in:** the circle API has no grow-your-crew checklist, no mentor list and no list of mutual people (the person endpoint only returns a `mutual` count), so live users see only the stats card and no "You both know" card; the demo shows the drawn cards with fixed progress. ✅ VERIFIED (2026-11-22)
- [ ] **Club member "Message"** only opens the inbox: there is no endpoint to start a conversation with a member (`CommunityTabPanels.jsx:~250`). 🔶 LIKELY (2026-11-21 inspection)
- [ ] **Moderator "Remind"** has no API (`CommunityOwnerPage.jsx:148`). ✅ VERIFIED (2026-11-21 inspection)
- [ ] **Live club cards** say "New club" under 25 members because the backend has no activity metric (`liveCommunity.js:33`). ✅ VERIFIED (2026-11-21 inspection)

### `/profile`, `/profile/filling`, `/profile/engagement`

Live: `talentProfile.api`, `profileStages.api`, `media.api`, `journey.api`, `videoPitch.api`, `cv.api`, `certificate.api`, `careerBuddy.api`.

- [ ] **No backend:**
  - Badges, endorsement faces, recruiter skill demand and in-progress certs (`talentProfileLive.js:14`)
  - Reply time and last active (`:331`)
  - Per-field audience (`TalentProfilePage.jsx:211`)
- [ ] **Not saved:**
  - Skill category and "where you used it" (`skillsData.js:324`)
  - Work employment type and tools (`workData.js:162`)
  - CV review edits (`CvReview.jsx:444`)
- [ ] **Profile inert:**
  - Writing-help chips
  - Empty-state actions (`ProfileEmptyState.jsx`)
  - Pitch re-record and captions
  - Read-aloud has no speech
  - Share card builder (timed mock)
  - Public view "Create recruiter account"
  - Cert and portfolio edit links
  - "Who's looking: see all" and "Badges: all 9"
- [ ] **Profile filling inert:**
  - Edit avatar name
  - "Paste a link"
  - "Ask a colleague"
  - "Suggest a game"
  - "Edit bio"
  - "See all roles"
  - Credential links
- [ ] **Career Buddy:**
  - Chat-history pin, rename and delete are browser-only because the agent has no endpoint (`useCareerBuddyLive.jsx:280`).
  - Stage "Modify" only logs (`CareerBuddySection.jsx:3741`). Milestone share has no backend.
  - Recruiter company form: KYB upload and Change photo are inert.

- [ ] **Signed in, `/api/guidance/opportunities?pageSize=3` returns 403** for a talent account (seen on /profile and /profile/engagement; the shell logs "opportunities failed: 403"). Backend role setting. 🔶 LIKELY (inspection 2026-11-22)
- [ ] **`/engagement/video-pitch/:id` timed out** (15 s) on the Pitch stage when signed in; the page still renders. 🔗 EXTERNAL (inspection 2026-11-22)
- Re-checked (inspection 2026-11-22): these profile items listed above are now wired: empty-state actions, pitch re-record, "Create recruiter account", cert and portfolio edit links, "Who's looking: see all", "Paste a link", "Edit bio", "See all roles", credential links.

### Signed-in check, talent app (signed-in check 2026-11-22)

- [ ] **Re-saving after unsave always fails:** POST `/api/guidance/bookmarks` returns 500 `BOOKMARK_CREATE_FAILED` for anything the user saved and then removed (curl: save 200 → delete 200 → save 500). Breaks the Home heart, Opportunities Save and saving courses. 🔗 EXTERNAL ✅ VERIFIED
- [ ] **Certificate links point at localhost:** `certificateUrl` from `/guidance/training/history` starts with `http://localhost:3000/api/…` on staging (backend public-URL setting). 🔗 EXTERNAL ✅ VERIFIED
- [ ] **Enrolments have no course name**, and the course catalogue (`pageSize=50`: 46 of 72 returned) leaves out enrolled courses. The app falls back to the bookmark title; a finished course that was never saved still shows as "Course". 🔶 LIKELY
- [x] **Verified-skill counts disagreed** (Home 10, My Assessment 7, Skills Lab 4, assessment card 3). Fixed 2026-11-22 (front-end): one rule in `src/utils/verifiedSkills.js` from US-5.1.2-02: verified = distinct skills with a platform-assessment pass (`verified` / `assessment_verified`); game-evidenced and conversationally validated are lower labels. "Proven" (Skills Lab and games step) = assessment or game evidence. Test account: 4 verified (Python, UI/UX design, Public speaking, Team leadership), 8 proven, matching Skills Lab. ✅ VERIFIED
- [ ] **Load / timeouts:** every talent page fires ~12 shell calls (`/streak`, `/xp`, `/notifications`, `/activity/me`, `/profiles/journey`, `/quests/week`, `/profiles/me`, `/applications/my-applications`, `/talent-messages/unread-count` …); under that burst many hit the 15 s timeout or 500. 🔶 LIKELY backend capacity (worse in dev).
- [ ] **Login probe:** `resolveHomePath` calls `/api/institution/me`, which returns 403 for a talent and logs a console error (`auth.api.js:91`). Harmless, noisy.
- [ ] **Screening questions exist only in the user stories** (US-6.1.1 / US-6.2.2-01, `GTH_JobProspecting_v1_0_STORY.docx`): up to 3 yes/no questions per posting, optional knock-out flag, auto-reject on a wrong knock-out answer, answered by the talent when applying; stored as `screeningQuestions[{ question, isKnockout }]` on the opportunity. Checked 2026-11-22, none of it exists yet:
  - **Backend (live API):** job details have no screening fields; `POST /guidance/jobs/:id/apply` only takes `hiddenSections`. ✅ VERIFIED
  - **Recruiter app:** only profile-based "Screening criteria" (years, education, skills, assessment score, partner institutions), all mock; nowhere to write questions. ✅ VERIFIED
  - **Figma:** every text layer of Recruiter Job Postings, Job Prospecting and AI Chat, and Talent Opportunities, Messages and Engagement v2 was searched: no question field and no answering screen. ✅ VERIFIED
  - **Needed:** backend storage and an apply payload for answers; designs for writing questions (recruiter job form) and answering them (talent apply step 2). Until then the apply preview stays one step, labelled "PREVIEW".
- [ ] **Choosing which profile sections to share** (US-6.2.2-01): the apply call accepts `hiddenSections`, but nothing stores per-section visibility (`/settings/privacy` only has visibility, see.employer/salary/city/message, employerCompanies; the profile's "Manage what's visible" drawer has no backend). Live applications therefore always send `[]`. Also unknown: which section keys the server accepts. ✅ VERIFIED (2026-11-22)

- [ ] **Banner upload is never saved:** `PATCH /profiles/fields {bannerImage}` returns 400 "Unknown profile fields: bannerImage"; the upload works but the user sees "Check your connection" (`ProfileHeader.jsx:239`). ✅ VERIFIED (2026-11-22)
- [ ] **Portfolio "Your role" is dropped:** the PATCH sends `role`, the backend doesn't store it. ✅ VERIFIED (2026-11-22)
- [ ] **Interests written by onboarding / Career Buddy are invisible:** they use categories (`entrepreneurial`, `hobby`) that match no Interests area, so the stage shows "0 selected" while the journey counts it done. ✅ VERIFIED (2026-11-22)
- [ ] **Career Buddy replies:** the local `/agent` proxy (localhost:4111) answers 500 in dev; sends show an error toast. 🔗 EXTERNAL (2026-11-22)
- [ ] **Game content:** every Chart Detective case has the same reason ("Y-axis does not start at zero"); personality games' play-style results are static (Trotro Rush always says "The Early Planner"). 🔶 LIKELY (2026-11-22)

### Controls wired without a backend (2026-11-21)

These now confirm in place but store nothing: course request ("Request this course", `/learning`), assessment reminder ("Remind me", `/my-assessment/library`), moderator reminder ("Remind", club Manage dialog), notification sort (client-side only), "Learn from" a crew member (local), and Members "Message" (opens a drawn conversation or the inbox; no start-a-conversation endpoint). Also missing: a badges collection API and a person-to-person evaluations / references API (Home "Evaluations" now opens `/my-assessment`). 🔶 LIKELY

## 4. Parent portal `/parent`

**Live:**

- `parent.api` (me, ward, flags, approve, opt-out / restore, unlink, link by code)
- `learningPath.api`
- Buddy

**Update 2026-11-28 (inspection):** signed in, Evaluate and Wallets now say "not available yet" instead of showing sample wards and money (`states/ParentNotYet.jsx`); parent Settings, Notifications and Report a concern are live (see below).

- [ ] **Backend endpoints that do not exist (all 404):** parent wallets / payments / limits / top-up; parent evaluations (start, questions, submit, autosave, outcome); parent notification types, milestones and reactions; parent roles and closing only the parent role; ward list as its own route (`GET /parent/wards`); link requests by name and date of birth (`POST /parent/link-requests`, list, resend); To review certificates, teacher evaluations and assessment results; ward Evaluations / Crew / visibility tabs; `POST /parent/reports`; help articles; `users/switch-role`. ✅ VERIFIED (probes 2026-11-28)
- [x] **Live now (2026-11-28):** Settings (Account `PUT /settings/account`, Notifications, Security devices / password / two-step, Data export), Notifications feed (`/notifications`), Report a safety concern (`POST /support/concerns`), Log out (`POST /users/logout`). Needs a signed-in parent check. ❓
- [ ] **Settings gaps:** Change photo, Download PDF, "Pause non-urgent notifications", Disconnect Google, Roles choices have no endpoint; **Close parent account** shows an error because `/settings/deactivate` turns off the whole account (a parent who is also a talent keeps My career). Notification rows use parent ids the backend may not keep. 🔶 LIKELY
- [ ] **Parent Notifications tabs** are guessed from `type` / `category` words; the backend has no parent types. The top-bar bell panel is still mock. 🔶 LIKELY
- [ ] **Top-bar search** is client-side over `/parent/me` wards and a fixed page list (`chrome/parentSearchIndex.js`); `GET /search` exists (401) but is untested. **Language pick** and **accessibility settings** are not saved (browser only). **Messages count** is hidden when signed in (`/messaging/stats` exists, 401). 🔶 LIKELY
- [x] **Fixed 2026-11-28:** Settings › Log out never ended the session (it showed the result but kept the tokens).
- [ ] **Evaluate** (`/parent/evaluate*`): mock (`evaluate/data/*`, `questions/data/questionsData.js`, `results/data/resultsData.js`).
- [ ] **Wallets** (`/parent/wallets`, ward Wallet tab): mock (`wallets/data/walletsData.js`).
- [ ] **Notifications and milestone:** mock (`notifications/data/notificationsData.js`); `notifications.api` is not used here.
- [ ] **Settings:** data is mock (`settings/data/settingsData.js`).
  - Save only logs (`AccountTab.jsx:79`, `NotificationsTab.jsx:142`).
  - Photo, password, Google, data download and pause are inert.
- [ ] **Help and articles:** static (`help/data/helpData.js`, `articleData.js`).
- [ ] **To review:** Certificates, Evaluations and Payments have no backend (`review/ReviewPage.jsx:30`).
- [ ] **Ward page:** Evaluations, Wallet and Crew tabs are mock (`ParentWardPage.jsx:67`).
- [ ] **Smaller items:**
  - Link ward by name and date of birth (`ParentLinkWardPage.jsx:32`)
  - Space switcher
  - "Who viewed", readiness and guide cards (`home/data/parentHomeData.js`)
- [ ] **Inert:**
  - Top bar search, language and profile menu
  - Home quick actions and Customize
  - Resend link request
  - Send note
  - Invite a teacher
  - Buddy history
  - Mark all read
  - Certificate file
  - WhatsApp

- [ ] **Settings › Accessibility and Language** reuse the talent sections without a live object, so changes are not saved (`parent/settings/SettingsPage.jsx:77`). 🔶 LIKELY (inspection 2026-11-22)
- [ ] **Settings › Security "Change password"** is demo only; the talent page has a live password call, the parent page doesn't (`parent/settings/SecurityTab.jsx` ~132). ✅ VERIFIED (inspection 2026-11-22)
- [ ] **Help "Chat on WhatsApp"** stays inert until `VITE_SUPPORT_WHATSAPP` is set (empty in `.env.example`). ✅ VERIFIED (inspection 2026-11-22)

### Parent controls waiting for integration (2026-11-30)

The buttons are drawn and in place. They do nothing until the backend (or an env var) exists. Not wired on purpose.

- [ ] **Link a ward › Invite by SMS** (`/parent/link-ward`): needs an SMS invite endpoint (send a link to the ward's phone).
- [ ] **Notifications › Mark all read** (`/parent/notifications`): needs a parent mark-read endpoint (the talent feed has one).
- [ ] **Settings › Account tab** (`/parent/settings`): **Change photo** (photo upload), **Disconnect** next to Sign in with Google (disconnect endpoint), and the language save (no parent language API).
- [ ] **Settings › Data tab** (`/parent/settings?tab=data`): **Download PDF** (data export file). The "Report a safety concern" and "Close my parent account" buttons are live; closing only the parent role has no endpoint.
- [ ] **Ward Crew tab › Invite a teacher** (secondary button on the empty crew state): needs an invite endpoint. It only shows in states where the crew is empty.
- [ ] **Certificates › file viewer** (To review): needs the certificate file URL from the backend.
- [ ] **Help › Chat on WhatsApp**: opens `https://wa.me/<VITE_SUPPORT_WHATSAPP>` and stays inert until that env variable (the support number) is set.
- [ ] **Home › Customize** layout: kept for the session only (module store). Needs a per-parent layout endpoint to survive reloads; the talent home has the same gap.

### New gaps from the build queue (2026-12-05)

Built in the UI; waiting for the backend.

**Landing, public, admin**

- [ ] Contact messages: no endpoint; the landing Contact form and the `/data/contact` cards only open the visitor's mail app.
- [ ] `VITE_SUPPORT_WHATSAPP` is not set; talent `HelpPopover` and parent `HelpGuides` still carry their own inert WhatsApp code (they should use `SupportWhatsAppButton`).
- [ ] Guardian consent: a backend status for an expired or used token (the page assumes HTTP 410 or a message containing "expired").
- [ ] Public data "Try again": no service-health endpoint (it reuses `GET /public-data/overview`).
- [ ] No blog or careers content source; no staff-handbook content endpoint.

**Parent**

- [ ] Certificate file URL on the pending-certificate payload (the viewer is built and shows "not available yet" until it exists).
- [ ] Ward progress report PDF; "Pause non-urgent notifications for 30 days" switch (local only); SMS and WhatsApp message texts and short links (frontend previews now use the drawn text).

**Recruiter**

- [ ] Notify organisation owner; mute, report, block and delete a conversation; leave organisation; "Help me reply" (AI reply); mark all notifications read from the pop-up.
- [ ] Pipeline: send-update message, undo a stage move, close posting with a bulk "role filled" note.
- [ ] Quiet-hours start and end are not saved in live mode (needs a field on the notification preferences endpoint).
- [ ] Recruiter home layout (Customize) is session-only; club owner About, Members and Events data; server paging for screening Sort and Load more.

**Talent**

- [ ] Club events: list, RSVP, create, going counts; milestone share to a chosen club.
- [ ] Notification ping frequency per category and quiet-hours times (kept on the device); wallet payouts feed (`GET /wallet/payouts` not wired, Paid chip shows demo rows).
- [ ] Lesson transcript and resources per module; completion date for courses without a certificate.
- [ ] Games: no stored mid-run snapshot in demo; My crew "grow your crew" checklist, mentors list and mutual-people list; Done page "Invite a friend".

## 5. Recruiter portal `/recruiter`

**Live:**

- Onboarding
- Application pipeline, older board design (`recruiterPipeline.api` via `useLivePipeline.js`)
- Recruiter Career Buddy
- Top-nav notifications

`recruiterJobs.api.js` exists but appears to be used only by Career Buddy (🔶).

- [ ] **Dashboard** `/recruiter/home`: `recruiterDashboardData.js`, `recruiterHomeData.js`.
- [ ] **Talent search and candidate profile:** `talentSearchData.js`, `talentCandidateProfileData.js`.
- [ ] **Job templates:** `jobTemplatesData.js`.
- [ ] **Job postings** (list, new, preview, detail, edit): `jobPostingsData.js`, `jobFormData.js`. Publish and Save template are URL / local only (`JobFormPage.jsx:319-336`).
- [ ] **Job screening:** `jobScreeningData.js`, `screeningFlowData.js`.
- [ ] **Messages:** `recruiterMessagesData.js`, `recruiterInboxData.js`.
- [ ] **Settings:** `recruiterSettingsData.js` and the tab data files.
  - **Log out is mock and does not end the session** ✅ (`RecruiterLogoutDialog.jsx`).
  - Change password, delete account, two-step, accessibility save, auto-message, invoice download, leave organisation and preview-as-talent are inert.
- [ ] **Help:** `recruiterSettings/help/recruiterHelpData.js`.
- [ ] **Community:** mock, "no recruiter API yet" (`talentCommunity/communityState.js:52`).
- [ ] **Pipeline, new board design** (drawer, bulk select, offer / not-progressing / feedback dialogs): demo only, never shown when live (`ApplicationPipelineSection.jsx:607`).
- [ ] **Inert:**
  - Applicants paging and sort
  - Screening sort and load more
  - Candidate save, next, move stage and open application
  - Market report
  - Inbox refresh
  - "View and apply"
  - Help pop-over items
  - Sidebar "Continue setup"

- [ ] **Messages composer:** a sent message lives only in local state; no messaging API is called (`RecruiterThreadView.jsx`). 🔶 LIKELY (inspection 2026-11-22)
- [ ] **Notifications "Shortlist"** only opens the pipeline; no stage change is sent. ⚠️ ASSUMPTION (inspection 2026-11-22)

## 6. Institution portal `/institution`

**Live:** almost everything, through `institutionPortal.api`.

- [ ] **No public QR** to verify a report (`InstitutionReportMethod.jsx:12`).
- [ ] **Inert:**
  - Programme preview body (by design)
  - Record "Edit record", "Read more" / "See all" and badges
  - Progress "See all" links
  - Credential toast "View log"
  - Welcome modal extras
  - Submitted dialog "Status page" and "Next: review"
- Cleanup:
  - Dead seeds in `roster/data/rosterData.js`.
  - A stale "mock" comment in `InstitutionRecordsPage.jsx`.

- [x] **One institution registration flow:** `/institution/sign-up` (Gubli, 2026-12-24); the older flow is deleted and redirects. ❓ NEEDS-CLARIFICATION: the product owner has not confirmed waiting for accreditation, which stories 1.1.3-01 and 1.2-01 do not have.
- [ ] **School terms text:** no approved text exists, so sign-up records no terms acceptance. Needed before launch.
- [ ] **School sign-up, product owner to decide:** district field, fewer school types, free email addresses refused, no review step.
- [ ] **Profile menu "Send feedback"** only logs (shared `SendFeedbackDialog`). 🔶 LIKELY (inspection 2026-11-22)
- [ ] **"Ask for an invite"** (already-registered dialog) has no API (`onboarding/InstitutionDuplicateDialog.jsx` ~35). ✅ VERIFIED (inspection 2026-11-22)
- [ ] **Endless loading:** `/institution/public-page` shows "Loading your public page…" forever when the session has no `institution.slug`; the home "Next step" and readiness cards keep "Loading…" after the home API fails (`home/InstitutionNextStepCard.jsx:24`, `InstitutionReadinessCard.jsx:23`). ✅ VERIFIED (inspection 2026-11-22)

## 7. Agency portal `/agency`

**Live:** almost everything, through `agency.api`.

- [ ] **Methodology:** static copy. "Ask the data team" is inert (`MethodologyArticle.jsx:216`).
- [ ] **Briefing share:** mailto only (`BriefingShareDialog.jsx:22`).
- [ ] **Settings toasts:** local only.
- [ ] **Inert:**
  - Mobile home settings and query set (`AgencyHomeMobile.jsx:72,347`)
  - Quick actions (`AgencyQuickActions.jsx:33`, inferred)
  - Data-request row open (`DataRequestRow.jsx:86`)
- Cleanup: unused mock rows in `demand/data/demandData.js` and `national/data/nationalData.js`.

- [ ] **Dead mock data:** `buildAuditEvents` / `AUDIT_DRAWN` in `settings/data/agencySettingsData.js` (~228-308) with hard-coded `/agency/data-requests/dr-1042` links; the audit tab uses `GET /agency/audit`. 🔶 LIKELY safe to delete (inspection 2026-11-22)
- [ ] **"Ask for an invite"** (already-registered dialog) only closes: no invite-request flow or API. ✅ VERIFIED (inspection 2026-11-22)
- [ ] **Phone home** (`AgencyHomeMobile`) may still show "Loading…" forever when the API fails (desktop fixed). Not checked (inspection 2026-11-22)

## 8. Public data `/data`

**Live:** `publicData.api` (overview, regions, region, compare, trends, outcomes).

- [ ] **Opportunities directory** `/data/opportunities*` and **Partners** `/data/partners*`: `directory/data/directoryData.js`.
- [ ] **Showcase:** `showcase/data/showcaseData.js`.
- [ ] **Report** `/data/report`: `share/data/shareData.js`. "PDF" is the print dialog.
- [ ] **Digest subscribe:** a timer promise (`shareData.js:176`). Unsubscribe uses a sample email (`DigestUnsubscribedCard.jsx:18-31`).
- [ ] **PDF export:** mocked; needs POST `/api/public/pdf-exports` (`DownloadDialog.jsx:23,51`).
- [ ] **Print overview and outcomes:** sample data (`PrintOverview.jsx:14`, `PrintOutcomes.jsx:9`).
- [ ] **Returning-visitor block:** `RETURNING_SAMPLE` (`landing/data/landingData.js`).
- [ ] **Methodology, status / maintenance:** static data files.
- [ ] (inferred) `MAP_REGIONS_SAMPLE` / `SAMPLE_SPARKLINE` helpers in the overview and regions data files: check whether live pages still render them.

- [ ] **Freshness card copy is static:** always "14:02 GMT (2 min ago)" even when the live pill says "Updated 3 h ago · Refreshing" (`methodology/FreshnessTooltip.jsx:22`). 🔶 LIKELY (inspection 2026-11-22)
- [ ] **Offline cache is not wired (frontend):** `status/publicDataCache.js` (`fetchWithCache`, `saveCache`) is never called, so nothing is cached for a dropped connection. A real drop now says "Offline · showing the last data loaded" (no time). Wiring needs each `/data` loader to go through `fetchWithCache(key, loader)`; the pill and banner then show the saved time automatically (`latestSavedAt`). The forced `?state=offline` frame keeps the drawn 09:12. ✅ VERIFIED (2026-11-25)
- [ ] **Outcomes stories:** live `/public-data/outcomes` returns no stories, so the stories section is hidden and `/data/outcomes/stories/ama-k` shows "This story isn't available". ✅ VERIFIED (inspection 2026-11-22)
- [ ] **Top-bar search** only searches the sample directory data (`publicDataSearch.js`); there is no search API. ⚠️ ASSUMPTION (inspection 2026-11-22)
- [ ] **Digest unsubscribe:** `?token=` is ignored; the page shows the sample address. ✅ VERIFIED (inspection 2026-11-22)
- [ ] **"Visit website ↗"** opens placeholder `https://example.org/<partner>` URLs from the mock data. (inspection 2026-11-22)

## 9. Platform admin `/admin`

**Live:**

- `admin.api` (accounts, approvals, moderation, verification, reports, live ops, insights, staff, settings, audit, comms, support)
- `adminChrome.api`
- Site copy via `siteCopy.api` when live

- [ ] **Content Editor role:** mocked because the backend has no such role (`useAdminSession.js:45`). Roles and staff screens use `roles/settingsMockData.js`.
- [ ] **Media library uploads:** simulated, nothing is sent (`media/useMediaUploads.js:14`).
- [ ] **Report kit** `/admin/report`: Figma figures (`report/data/adminReportData.js`).
- [ ] **No backend:**
  - Home team-health and SLA; approved actions are recorded, not executed (`AdminHomePage.jsx:41`)
  - Community review queue (`AdminModerationPage.jsx:47,696`)
  - Comms test send, schedule, preview and history (`AdminCommsPage.jsx:452`)
  - Live-ops "ask for access"
  - Ghana Card, 2-step and device fields on accounts
- [ ] **Inert:**
  - Sign-in "Forgot password" and "Ask your super admin" (`AdminSignInForm.jsx:107,177`)
  - Settings nav items with no screen
  - Verification "Open file" and "Add"
  - Comms template filters
  - Rich-text format buttons

## 10. Emails `emails/` (inspection 2026-11-22)

- [ ] **No sender yet** fills `{{APP_URL}}` or the per-recipient tokens (`{{conversation_id}}`, `{{job_id}}`, `{{person_id}}`, `{{ward_id}}`, `{{invite_token}}`, `{{unsubscribe_token}}`, `{{confirm_url}}`).
- [ ] **Images use relative paths** (`../../assets/…`); a real send needs hosted image URLs (e.g. an `{{ASSET_URL}}` prefix).
- [ ] **No one-click unsubscribe** for talent and parent emails (no token endpoint or page): "Unsubscribe" opens notification settings. ⚠️ ASSUMPTION
- [ ] **Public digest confirm:** needs a backend endpoint that consumes `{{confirm_url}}` and redirects into the app.
- [ ] **TE-12 "Send a reminder":** no talent-side resend of the parent approval request; it opens `/settings/guardian`.

## New gaps from the institution pass (2026-12-05)

- [ ] **Appeal** after a not-approved verdict: no endpoint (Figma 11.1.2e "Start an appeal", reviewer note, 14-day window).
- [ ] **Welcome video**: no asset or endpoint.
- [ ] **Audit log rows** may arrive without a link; confirm what `GET /institution/audit` returns.
- [ ] **Bulk onboarding:** the contact password is not kept, so a reload on the activate step fails; steps have no guards (`/upload` and `/validate` open without a registered session); `/copy/bundle` and `/config/public/onboarding.bulk_roster_template` return 404.
- [ ] Programme, message, progress, report and public-page response shapes were mocked and are not confirmed against staging.
- [ ] **Institution home layout (Customise)** lasts for the session only; needs a per-user layout endpoint (same as the parent and recruiter homes).

## Public data `/data` (2026-12-14)

- **Districts**: `GET /api/public-data/regions/:id` returns no district list. Needed for the district map and table in the region frames (if the product wants them public).
- **Outcome stories**: no endpoint for case studies (`/data/outcomes/stories/:id` shows "story isn't available").
- **Partners and opportunities directories**: the lists come from local sample data; there is no public endpoint.
- **Showcase profiles** (Akosua O. and four others) are sample data; there is no public, consent-based profiles endpoint.
- **Digest subscription**: the dialog posts to `POST /api/public/digest-subscriptions`; not verified that the backend serves it (the compare stub rejected it). Unsubscribe has no call; digest emails are static HTML.
- **PDF export**: "Generating" and "Failed" are mocked; a real PDF needs the server (print via the browser works).
- **Filter result count** in the mobile filter sheet ("Show 237 talents") needs a count call per draft filter set; the sheet shows "Show results" until it has one.
- **Landing stats** (placements, partners, regions) use the overview call; the "Last 12 months" and quarter-change figures are not returned by it.

## Agency `/agency` and Admin `/admin` pass (2026-12-14)

- [ ] **Agency demand, success and trends:** response shapes are unverified against the real API.
- [ ] **Agency seal upload:** the file is not stored by any endpoint.
- [ ] **Agency districts:** no endpoint behind the `/agency/districts` stub; the approved dataset view has no district data.
- [ ] **Agency sign-up:** email verification versus the access-request form; no endpoint decided.
- [ ] **Agency appeal and document actions:** no endpoint (see the institution appeal gap).
- [ ] **Admin live-ops:** `online.byPlatform` must always be present in the snapshot. `AdminLiveOps.jsx` throws a TypeError when it is missing.
- [ ] **Admin, no backend for:** account Filters, team-health cards, second-approver approval dialogs, export request / ready, "claimed by a colleague", government-content block, communities review, accreditation / agency MoU / data-request / appeal review queues, work-queue bulk actions.
- [ ] **Admin Site copy image and video fields (`/admin/site-copy/fields-demo`, frames 7.8.10a-h):** a Figma-frame demo host, not a real editor; the real editor owns `/admin/site-copy/*`. Backend needs: image/video upload from the field (media library uploads are simulated, `media/useMediaUploads.js:14`), crop and alt-text saved with the draft, and the same draft, Submit for approval, publish chain as text fields.
- [ ] **Admin home work-queue checkboxes:** left as drawn, they do nothing today. Owner decision 2026-12-17: no front-end change for now. They need integration, and their flow (what ticking a row can do, any bulk actions) is to be built from what the backend provides.
- [ ] **Admin "Ask Buddy":** the launcher opens the talent Career Buddy chat (`/profile/filling/career-buddy`). Backend must decide whether staff accounts may use the Career Buddy chat and voice endpoints, and with what staff context; until then a staff account may be refused. Owner direction 2026-12-17: Career Buddy should be built for staff too. The backend dev builds the staff flow as they integrate this button: the staff assistant's job (admin tasks and how-to help, not careers), the data and permissions it may use per staff role (no personal data to the wrong role), and its endpoints. The front end then connects the launcher to that flow; Figma draws no staff Buddy panel yet.
- [ ] **Not probed on staging:** both agency and admin were compared against a local mock; no staff or agency account was used.

## Recruiter real-account pass (2026-12-17)

- Talent search results, candidate profile ("Next candidate" needs the result list), application pipeline cards and the messages inbox are sample data for a real recruiter.
- Messages unread count is not in the recruiter shell, so the Messages nav badge is hidden when signed in; the Postings badge uses the live active count.
- Candidate "Message" opens the inbox because no thread can be created yet.
- POST /users/logout answered 401 during the recruiter log-out test (the local session still clears). Pipeline and message dialogs could not be exercised: the account has no applicants or conversations.
- Candidate Message needs a backend start-conversation call (talent-messages) for a sourced candidate; Next candidate needs the real search result list and position; the published-job Copy link needs the real public job URL.

## Institution real-backend pass (2026-12-18) — local backend `develop`, real test account

Method: real sign-in, uploaded the four accreditation documents through the UI, submitted; a GTH Super Admin (done by Gubli's session, not this one) approved it and set student data to "identifiable". Then each screen was driven against the real API. Details: `D:\talenthub-figma\institution-real\report.md` (private, outside the repo).

- **Roster levels and year groups.** Built in the add-one form, roster tabs and level filter (2026-12-20). Backend gaps: `POST /institution/students` and `PATCH /institution/students/:id` ignore level and year group (only `form` 1-3 / graduates), so the form uses the import endpoint for one row, and an existing student's level or year group cannot be changed; `GET /institution/students` counts only by form (`counts.tabs`), so the tabs are counted in the browser; rows carry `level` (key) but not its label. Needs backend: level and grade on add/update, tab counts per year group.
- **Issuer line says "SHS".** `GET /institution/credentials/options` (`issuer.line`) and the credential view return `"SHS · <town>"` for a University. Backend wording; the front end prints it as given.
- **Guardian consent is now opt-out (ADR-13).** Students under 18 are added active; `consent` is `{status: "agreed", basis: "opt-out"}` once the notice is delivered. The front end now words this "Notified / Opted out" (was "Agreed"). Home's `consentBasis` is returned but not yet used for the home cards.
- **Accreditation number blank.** `accreditationNumber`, `gesNumber`, `email`, `phone`, `head` are empty for an institution registered by the older `/onboarding/institution` flow, so Settings › Institution shows blank contact fields (not a front-end fault).
- **Dual approval not exercised.** One staff member only (a second needs the invite email link); revoke with one staff is immediate. Revoke with two staff and the "approve revocation" step are unverified on real data.
- **Preview as a student** (programmes) draws the talent chrome, which calls `GET /profiles/me` and `/profiles/journey` (404 PROFILE_NOT_FOUND) and `/guidance/opportunities` (403 FEATURE_NOT_IN_SUBSCRIPTION) for an institution admin. The page still renders (dashes). Console noise only.
- **First load of `/institution` fires `GET /institution/home` before the gate**, so an unaccredited school sees one 403 NOT_ACCREDITED in the console (handled; the gate redirects).
- **One 500** on `POST /institution/accreditation/documents` when two uploads were started back to back (could not repeat it one at a time).
- **Programme audience** (`POST /institution/programmes/audience`) is called 3x per load of the form (front-end debounce); backend fine.

## Institution bulk upload (2026-12-23) ✅ VERIFIED (read-only in `srt-backend`)

- [ ] **The older bulk endpoint skips the accreditation rule.** `POST /users/upload-bulk-csv-with-grouping` (`mixins/auth/bulkOperations.mixin.js:506`) does not check that the institution is approved, while `POST /institution/students/import` does (`institutionRoster.service.js:233`). An unapproved school could create student accounts through the older one.
- [ ] **No "upload finished" email.** The bulk job stores its result and an audit event only (`bulkOperations.mixin.js` ~1095-1130); Figma promises an email. The report page now says it is not emailed.
- [ ] **No SMS codes** for the institution contact step; Figma verifies phone and email.
- [ ] **Full legal documents** (terms, privacy, data processing) are not published anywhere the app can open.

## Agency real-backend pass (2026-12-19)

- ✅ VERIFIED: every GET the portal makes returns 200 for a real agency admin; shapes match what the code reads (demand, demand/trends, demand/success, trends, outcomes, report, regions, compare, districts, filters, queries, data-requests, mou, settings, analysts, api-keys, audit). The old ASSUMPTION about demand / success / trends shapes is settled.
- 🔗 EXTERNAL: a session is bound to the way it signed in. A token from http://127.0.0.1:3000/api gets 401 through the Vite proxy (localhost:5173/api) and the other way round. Scripts and tests must sign in through the same origin the page uses.
- ✅ VERIFIED: /agency/trends accepts range 90d | 1y | 24m | all only (12m answers 422); the page sends 24m. /agency/exports needs kind (query | district | month) and purpose.
- ❓ NEEDS-CLARIFICATION (backend seed): the test agency has MoU categories = [] and an empty MoU reference, so the card reads "0 data categories" and no category is scoped. A real MoU needs categories to show the Figma state.
- 🔗 EXTERNAL: no backend routes for /agency/quota, /agency/briefing, /agency/applicants (list), /agency/public-page, /agency/notifications; the front end does not call them (quota and counts come from /agency/me and /agency/home).
- Not exercised through the UI: data request create / appeal / extend, programme create and publish, analyst invite and remove, revoke all keys, MoU document upload and submit, sign-up. Left alone because they send email or are hard to undo on a shared database.
- 🔗 EXTERNAL (agency seal): Settings > Agency "Upload seal" opens the file picker and previews the image on the page only; the backend has no seal / logo field or upload for agencies, so it is not stored. Needs a field on /agency/settings/profile (or a media upload) before the front end can save it.
- ✅ VERIFIED (2026-12-19 follow-up): Settings "Change" (links to /agency/settings/mou), "Upload seal" (file picker) and "Cancel" (resets the form) all work; the earlier sweep "click fail" was a sweep artefact (index drift and no network call to observe). At 375 the slow pages (regions, outcomes, success, data requests, report, new programme, MoU status) fully load in about 10 s with 2xx calls only; they showed a skeleton at 3.5 s because several agency endpoints take several seconds.

## Admin real-backend pass (2026-12-20)

- ✅ VERIFIED: staff endpoints answer 403 `TWO_STEP_REQUIRED_FOR_AREA` (data.area staff_access, audit_log, settings) until the staff member enrols 2-step: GET /admin/staff, /admin/audit/search, /admin/config, /security/mfa/staff-resets. The front end now shows a set-up notice. The Super Admin from the backend env is not enrolled, so those screens' real content was not checked.
- ✅ VERIFIED: the institution accreditation admin API works (GET /admin/institutions/accreditation, /:orgId/accreditation, .../documents/:docId/file as base64 JSON). Only 5 routes are whitelisted (list, get, file, review document, decide): there is no admin route for a school's student data mode.
- ✅ VERIFIED: /admin/verification/queue only covers recruiter KYB and affiliation requests (counts kyb, affiliation). Agency MoUs, data requests and appeals have no records yet (service header says so); those screens stay as drawn with no data.
- 🔗 EXTERNAL: a token from the backend direct URL gets 401 through the Vite proxy and the other way round; use one origin per script.

## Assumption review vs user stories (2026-12-20)

- 🔗 EXTERNAL, needs owner: Settings > Organisation size bands. Docs (GTH_Onboarding_v1.3_POST_REVIEW_1.md) say 1-10, 11-50, 51-200, 201-500, 500+. Figma SR frame draws "50–200 people"; code (recruiterSettings/account/accountData.js ORG_SIZES, tabs/OrganisationTab.jsx) has 11–49 and 50–200. Not changed: Figma and docs disagree. Pick one.
- ✅ VERIFIED: the docs list "500+" (not "501+"); the recruiter company edit form now matches.
- Docs ask for contact OTP by SMS and/or email; the build verifies email only while SMS_ENABLED is off (backend SMS provider not wired).
- Docs: stage changes are validated server-side and invalid jumps are rejected; the pipeline only offers forward moves in order.
- 🔗 EXTERNAL, owner decision: Talent pitch length. Docs (GTH_Engagement_Batch1_v1_0.md, Talent Pitch): recording stops at 90 seconds, upload up to 200 MB, optional title up to 80 characters. Figma and the build say "up to 60 seconds" (engagementV2/pitch/pitchCapture.js MAX_PITCH_SECONDS). The backend accepts 15-120 s. Not changed.
- 🔗 EXTERNAL, owner decision: Talent pitch is 18+ only in the docs ("Talent Pitch videos are available once you turn 18", no record option for minors). Needs a Figma frame for the minor state before building.
- 🔗 EXTERNAL, owner decision: Parent opt-out. Docs: opt-out reason is required, confirmation required, notes up to 500 characters, reversible at any time. Build (parent/optout/OptOutDialog.jsx): reason optional, confirmation required. Figma PO-01 does not draw a reason-less state either way. Not changed because the parent a11y tests and frame URLs rely on opting out without a reason.
- Not built, needs a design: retake cooldowns (assessments 90 days, games 7 days, best score kept; copy "You can retake this assessment in X days"), and the limits assessment starts max 3 per 24 h, video uploads max 5 per 24 h. The backend enforces them server-side (403 with expiry date); the UI has no state for it.

### Owner decisions on the assumption review (2026-12-20)

- ✅ Org size bands: follow the code (11–49, 50–200), not the user stories. No change.
- ✅ Pitch length: follow Figma (60 s), not the user stories (90 s). No change. The backend accepts 15–120 s (engagement.videopitch.mixin.js).
- ✅ Parent opt-out reason: stays optional, as built. The user stories say required. No change.
- ❗ Backend must enforce 18+ for the talent pitch. Read-only check of srt-backend: engagement.submitVideoPitch (mixins/engagement/engagement.videopitch.mixin.js) has no age check and no minor error code; it only checks 15–120 s, format and size. The only age handling is that GET /profiles/journey drops the Pitch and Work stages for JHS talents (under 16 or JHS level, `jhs: true`), which the frontend already follows (EngagementStageFrame, journeyModel). A 16–17 year-old still sees the Pitch stage and can submit. Needed from the backend: reject the pitch for under-18s with a stable code (for example 403 AGE_RESTRICTED) and expose a flag on the journey/profile so the frontend can show a notice. The frontend has `isMinor` on the journey already; no new UI was invented. Missing state noted in wiki/missing-designs.md.
- ❗ Retake cooldowns and caps: the backend does NOT enforce them for assessments. assessment.service.js states unlimited retakes (ADR-H-03) and never returns retake counts; the 90-day cooldown, 3 starts per 24 h and 5 pitch uploads per 24 h exist only as numbers in models/engagement/rateLimitConfig.js (used by MCP tools), with no API error. The games ARE enforced: 7-day ranked cooldown, 409 GAME_COOLDOWN or 409 RANKED_USED with data.nextRankedAt, and 403 AGE_RESTRICTED. The frontend shows those (see log). If the owner wants the 90-day assessment cooldown and the caps, the backend must enforce them and return a code with the retry date.

## Recruiter dialog pass 2026-12-20

- Publishing before onboarding is finished saves a draft (reason org_pending) but the app toasts as if it were saved normally; the dashboard has no gate mid-onboarding. 🔗 EXTERNAL
- Talent-search suggested skills ("In 74% of top matches") have no backend source. ⚠️ ASSUMPTION
- POST /users/logout returns 401 on sign-out. 🔶 LIKELY
- Recruiter messages: mute, report, block and delete conversation have no backend route; the app shows a success toast only. 🔗 EXTERNAL
- Interview-stage card has no menu or drawer, so a scheduled candidate cannot be moved on until the time passes. ❓ NEEDS-CLARIFICATION
- Institution: no PDF route for class outcomes (the board report print view is used), no alumni-stories endpoint, outcomes periods are term/year/all (Figma: This term/This year/Class of 2026/Custom). Inline CSV row fixes are client side; the backend only re-checks the rows sent. 🔗 EXTERNAL

## Parent invited sign-up: phone and ID (2026-12-22)

- An invited parent's phone number is stored without a code: the invite sign-up call saves it unverified and nothing asks for an SMS code. Only the email is checked (matches the invite → verified, otherwise a login code goes to that email). 🔗 EXTERNAL
- There is no ID check and no ID-image store: Flow B's Ghana Card step (`VITE_PARENT_ID_VERIFICATION`, off by default) uploads nothing, and the backend has no endpoint or private store for ID images. A real parent finishes sign-up without one. 🔗 EXTERNAL
- Parent Settings › Security: the Google sign-in row and the two-step row are drawn disabled with a plain reason while Google sign-in is not built and the platform does not offer two-step (they used to be hidden). ❓ NEEDS-CLARIFICATION when each will exist.
- Ward wallets (signed in): "not available yet", there is no wallet endpoint. 🔗 EXTERNAL
- Recruiter Messages "Help me reply": there is no recruiter reply-suggestion endpoint. The panel offers three fixed local templates (portfolio, intro call, availability) that fill the composer, are editable and never send themselves; fine for signed-in recruiters. A real version needs an endpoint that returns drafts for a conversation. 🔗 EXTERNAL

## Talent portal (re-compare, 2026-12-23)

- **Certificate share / Add to LinkedIn** (My Learning): the dialogs are drawn (ML-09, 09b, 09c) and not built; nothing on the server backs them. 🔶 LIKELY
- **WhatsApp help** (Help popover): no support number exists, so the button is shown unavailable with that reason. ✅ VERIFIED
- **Add to calendar** (Notifications): shown unavailable with a reason, on the talent and recruiter pages. ✅ VERIFIED
- **Wallet:** there is no wallet or financing service on the backend (only billing), so add money, pay early, disputes, bank link, statements, pots and the rest are shown unavailable. "Report a problem" opens Contact support. ✅ VERIFIED
- **Other unavailable controls, and what each is missing** (✅ VERIFIED against `srt-backend` `develop`, searched by route and service name; 🔶 LIKELY where only a screen is missing):
  - Screen missing, endpoint exists: games history (`GET /games/history`); changing account type has neither.
  - Endpoint missing: certificate share and PDF, verified skills PDF, disconnect Google, help article feedback, suggest an article, reply rewrites and tones, writing help on profile, editing a sent Career Buddy message, lower-quality share card.
  - Content or design missing: related help articles, WhatsApp support number, assessment rows with no detail, phone country codes other than +233.
  - Sample screens only (the signed-in screen already does it or does not show it): change avatar, "View role" on a sample request card, Explore "See all" (Popular) and sort.
- **Games list** (Skills Lab): an empty catalogue leaves "Loading your games…" on screen for good. 🔶 LIKELY

## Parent buttons marked unavailable (2026-12-23)

Each keeps its look, is `aria-disabled` and says why on hover (`src/utils/unavailable.js`); none was hidden.

- Ward page › Evaluations › "Invite a teacher": no teacher-invite service. 🔗 EXTERNAL
- Settings › Account › "Change photo": no photo upload for parents. 🔗 EXTERNAL
- Link a ward › no match › "Invite by SMS": no invite service (live only while a handler is passed). 🔗 EXTERNAL
- Help article › Related links with no article: "This guide is not written yet." ❓ NEEDS-CLARIFICATION (content, not backend).

## Switch space (2026-12-23)

Built against `GET /users/me/entities`, `PUT /users/me/entities/switch` (services/spaces.api.js; wiki/parent-spaces.md). Gaps found while building it:

- **PD-04 "Build my own career profile" cannot work for an existing parent.** `POST /users/me/entities { entityType: 'talent' }` (linkEntity) only creates an entity and its default roles. The talent sign-up (`/onboarding/start` with a date of birth → capture steps → password) only creates a brand-new account and has no path for a signed-in account. So nothing builds the talent profile or journey for the parent. The dialog stays visible; "Start with Career Buddy" is off with the reason on screen. Needs: a backend way to start a talent profile for an existing account (for example onboarding/start with the account's token), then linkEntity can be called. Not verified against a real account (no roles were added to any real account).
- **PS-02 settings are not saved.** No field exists for "when I sign in, open" or the four "keep your spaces separate" switches. `PUT /users/me` has a free `metadata` object, but replacing it could wipe institution fields, so it is not used. The cards stay visible with a note saying they are not saved.
- **A talent cannot add a recruiter role.** Self-adding (`linkEntity`) is meant for talent, parent and guardian; recruiter accounts come through the recruiter onboarding. So the D07 line "Switch roles from your profile menu" can only be true for an account that already holds both roles. The talent profile menu shows "Switch to Recruiter view" for such an account and nothing otherwise.
- **switchEntity returns no new refresh token, and a later renewal keeps the switched role.** Confirmed by reading the backend code, and by a live test on 2026-12-23 (add role 200, switch to talent and back 200 each time, token renewal after each switch kept the switched role): `refreshToken` loads the user from the database and `generateToken` uses `user.currentEntityId` and `user.entityType`, which `switchEntity` updates.
- **Parent counts on the talent side.** TC-02 draws "4 to review" on the Parent view row; a talent session cannot read the parent's counts, so the live menu shows no number.
- **Adding a role does not create its profile.** `POST /users/me/entities { entityType: 'talent' }` adds the role, but `GET /profiles/journey` and `GET /profiles/me` then answer 404 `PROFILE_NOT_FOUND` (seen live on 2026-12-23). The talent home shows its own state for that ("Your career profile isn't set up yet", with "Back to Parent view" when the account holds that role) instead of the outage message; real failures keep "We couldn't load your home" and Try again. A "Set up my career profile" start stays visible but unavailable: `POST /profiles` (`profiles.createOrUpdate`) exists, but the profile model has a unique `user` index (one profile per user), the parent already has one, and nothing was verified against staging, so it is not wired. Needs: a backend way to create a second profile for an existing account (same need as PD-04 above).
