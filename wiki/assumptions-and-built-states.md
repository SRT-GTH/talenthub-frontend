# Assumptions and built states (developer list)

> **Developer-side copy of the old missing-designs list.** The designer list is now [missing-designs.md](missing-designs.md): undrawn screens only, in plain language. This file keeps everything the app does on its own judgment (assumed copy, destinations we chose, states built from existing patterns) so it can be confirmed or replaced.
>
> Screens, states and controls the app needs but the Figma file doesn't draw. Started 2026-11-13 from the screen inspection and the build notes in this wiki.
> **For the designer:** each item says where it is in the app, what's missing, and what the app does in the meantime (so you can see the gap live). Tick an item when its frames exist, and add the Figma link.
> **For developers:** when a design lands, build it, then move the item to "Done" with the date. Backend gaps live in [backend-integration-gaps.md](backend-integration-gaps.md). Many items below also need an endpoint.

**Priority**

- **P1**: a feature the page promises but can't deliver without a design (a button leads nowhere).
- **P2**: missing states of a designed screen (empty, error, loading, end states, phone layout). The app shows a guess today.
- **P3**: small things we invented to fill a gap. Please confirm or replace them.

To see an item, run the app (`npm run dev`) and open the URL given.

---

## P1: features with no design

### Landing site

- [ ] **"Share my story" flow.** `/stories`, bottom card "Got a GTH story?" ([ShareYourStory.jsx](../src/components/sections/landing/stories/ShareYourStory.jsx)).
  - **The card promises:** a 3-minute form, permission to feature the person ("you can opt out at any time"), and **+100 XP**.
  - **Needed:**
    - The form, for signed-in talents. For example: what GTH helped with, the outcome, an optional photo, and a "you may feature me" consent with opt-out.
    - The sign-in prompt for signed-out visitors.
    - A thank-you screen with the XP award.
    - The review status (pending, featured, not used) somewhere in the talent's account.
  - **Today:** the button does nothing. Also needs a backend endpoint and an admin approval queue.
- [ ] **Footer pages.** Footer on every landing page.
  - **Company:** About us, Blog, Careers, Press, Contact.
  - **Legal:** Cookie policy, Child safety, Accessibility statement.
  - **Today:** these links do nothing. Privacy policy and Terms of service open dialogs (designed).
  - **Question for you:** should Privacy and Terms also exist as full pages, so the recruiter profile menu can link to them?
  - The **Platform** column (For students, For parents, …) can point at existing pages without new design.
- [ ] **Language switch "EN · GH"** in the landing nav: no menu or language list is drawn. Today it does nothing.

### Talent

- [ ] **Wallet, payouts list** `/wallet`: "See payouts →" on Home has nothing to open (escrow and salary are single-payout screens); today it only logs.
- [ ] **Clubs, Events tab** `/community/:id` and the owner page: the tab is drawn but has no screen, so it does nothing.
- [ ] **Clubs, owner page About and Members tabs** `/community/:id/manage`: drawn as tabs, no screens; inert.
- [ ] **Career content post** `/career-content/:id` (opened from Career Buddy post cards): no frame. The app shows a plain article card (type tag, title, author, video, body, "Join the conversation", related list) in the Clubs chrome.
- [ ] **Opportunity guidance job page** `/opportunity-guidance/job`: only one demo posting is drawn. This needs the same screen fed by any job, or a decision to merge it into the jobs page.
- [ ] **Learning, lesson flow** `/learning`:
  - Only question 1 of 3 of the short check is drawn.
  - The "Transcript" and "Resources" tabs are empty.
  - The "Completed" tab has no frame.
  - "Need a hint?" and the video controls have no designed behaviour.
  - Source: [talent-my-learning.md](talent-my-learning.md).

### Parent

- [ ] **Parent dashboard** `/parent` (updated 2026-11-30). Still not drawn (the Ask Buddy panel is built and compared, see [parent-career-buddy.md](parent-career-buddy.md)):
  - The visibility dialog has no designed trigger.
  - Source: [parent-dashboard.md](parent-dashboard.md).
- [ ] **Home "Who viewed Abena" › See all (2026-11-29):** no viewers screen is drawn in the Parents file, and no similar screen exists on the talent side either (checked: Talent "Who viewed you" has no list page). The link is drawn but deliberately unwired (it only logs). Needs a design; the viewers list also needs a backend source (profile views).
- [ ] **Help articles (5 of 6):** the Parents file draws one article (PH-02 "Opting out and privacy", `/parent/help/opting-out`). The other five topics, Flagging, Turns 18, Certificates, Evaluating and Wallets, have no article frame: the canvas "Parent · 10 Help and safety" holds only the help page, the one article and the search states (PH-01 to PH-03b), per the earlier inspection. ⚠️ I could not re-open Figma this session (tools down), so confirm in Figma. Today their cards open the screen the topic is about (`/parent/wards`, `/parent/review?tab=certificates`, `/parent/evaluate`, `/parent/wallets`). Needs article copy, written from the user stories and how the system works.
- [ ] **Top-bar messages** (parent): the Parents file draws only the icon, no inbox. Today it opens the talent inbox `/messages` for a parent who is also a talent, and `/parent/notifications` otherwise (⚠️ ASSUMPTION, `ParentFrame.jsx`). The page says nothing about being a different space, so it looks like the talent inbox. Needs a design for a parent inbox, or a decision to keep this.

### Recruiter

- [ ] **Recruiter public profile** ("View my recruiter profile", "Preview as talent" in the profile menu and settings): no canvas or route exists.
- [ ] **Invoice** (Settings › Billing › Download): no invoice view or file is drawn.
- [ ] **Leave organisation** (Settings › Security): no confirm flow is drawn.
- [ ] **Recruiter tour** ("Replay the tour"): no tour is drawn for recruiters.
- [ ] **WhatsApp us** (help pop-overs, talent and recruiter): no number and no hand-off screen. This is content (a number) more than design; please confirm what should happen.
- Source for this group: [recruiter-settings.md](recruiter-settings.md).

---

### All portals (inspection 2026-11-22)

- [ ] **Landing:** cookie policy and accessibility statement (footer links, no copy anywhere); FAQ search results; answers for the FAQ topics Assessments, Opportunities and Accessibility; a language menu for "EN · GH".
- [ ] **Clubs:** an Events screen (club and owner pages). The app shows a "No events yet" empty state. Also the owner page's About and Members tabs.
- [ ] **Parent:** Accessibility, Language and data, and Change password (the app reuses the talent versions); (help articles and the parent inbox are listed under Parent above).
- [ ] **Recruiter:** a recruiter public profile (rail "Profile", "View my recruiter profile", "Preview as talent" go to Settings › Account); profile pages for dashboard talents and other applicants; a recruiter onboarding tutorial (the talent one is shown); "Customize", "Notify …", a notifications page, "View Market Report", "Help me reply", "New list…", "Share with my team", "Hide", "Report".
- [ ] **Institution:** "Watch a 2-minute video" / "Watch Tutorial" (no video); Settings › Appearance, Security and sign-in.
- [ ] **Admin:** where "Ask your Super Admin" leads (the app shows a set-up notice) and the staff handbook (the app opens Help).
- [ ] **Public data `/data`:** a search results page (Enter goes to a region page or a directory); a contact / "data team" page (opens email); a retry target for the 500 page (goes back); footer "Accessibility · Privacy" pages. **Decided 2026-11-22 (product owner):** "Partner sign-in →" stays a login button (`/login`); Figma's prototype link to the Partners directory in 8 frames is treated as a mistake. Designer: please fix the prototype link.
- [ ] **Talent, signed in:** notifications older than a week (the app groups them under "Earlier"); an error message when Save fails on a job (it silently stays unsaved).
- [ ] **Apply step 2** (`/job-postings` apply dialog): the stories describe a submission step (choose sections to share with hide warnings, contact preference, optional cover letter / CV, screening answers). Figma draws only the preview ("STEP 1 OF 2 · PREVIEW") and "Application sent". The app now labels the preview "PREVIEW" and "Continue application" sends. Also needed on the recruiter side: a way to write screening questions.
- [ ] **Skills Lab "My games history"** (Games tab): no games-history screen; the hub History tab lists lab attempts only, so the link stays inert.
- [ ] **Goals stage industry list** (`/profile/filling/goals`): Figma draws only "Fintech"; the app adds the nine interest areas so non-tech goals can be saved (⚠️ ASSUMPTION).
- [ ] **Emails / public:** a privacy-policy page (email "Privacy" links go to settings / parent help); a "subscription confirmed" screen for the public digest.

## P2: missing states of designed screens

### Landing › Opportunities `/opportunities`

We built these from the drawn pieces. Please design them properly.

- [ ] **Sort menu:** only the "Sort: Best fit" chip is drawn. We built a menu with Best fit, Highest pay and Company A–Z. "Newest" is missing because roles have no real date yet.
- [ ] **Pay range control:** Figma draws a static bar ("2,000 – 8,000"). We made it a two-handle slider. Handles, focus and value label are needed, plus the phone filter sheet version.
- [ ] **No results:** today it shows plain text, "No roles match your filters".
- [ ] **Card hover / focus,** and what a signed-out visitor sees on tapping a card or the heart (today they go straight to Log in).

### Talent

- [ ] **Sign-up, onboarding tutorial** (Watch tutorial on `/login` and sign-up): the text layers for walkthrough steps 2–4 are empty, so the app reuses the chapter text. The video view is a "coming soon" card (no video yet).- [ ] **Notifications** `/notifications`: the "Newest first" sort menu was drawn with no list: built 2026-11-30 from `ui/MenuPanel` (Newest first / Oldest first, ⚠️ ASSUMPTION for the second order). Each row's "⋯" menu is drawn as a button with no menu and does nothing.
- [ ] **My Learning, Recommended filters** `/learning`: Free / Under 2 hours / With certificate / Popular have no filtered frames, so they only change anything with live data.
- [ ] **Emma's profile menu** `/home?as=emma`: no frame; the app shows her name, photo and home figures without an email line.
- [ ] **Home** `/home`: per-card empty and error states (only the page skeleton is drawn). Source: [talent-home.md](talent-home.md).
- [ ] **Notifications** `/notifications`: the Jobs and Messages filters, and the quiet-hours and ping-setting controls, have no frames of their own. Source: [talent-notifications.md](talent-notifications.md).
- [ ] **Games (Skills Lab)**:
  - End screens for Tower Shift, Errand Run and Chess.
  - Time-out, lose and draw states.
  - "Resume game" for any game except Pattern Pulse.
  - Phone layouts.
  - Source: [talent-games-v2.md](talent-games-v2.md).
- [ ] **Community** `/community`:
  - The **About** and **Members** tabs of a community (only Feed is drawn).
  - The open post "…" menu.
  - The community picker on the milestone dialog.
  - Talent and parent variants of the community sidebar.
  - Source: [figma-node-map.md](figma-node-map.md) (Community section).
- [ ] **Career Buddy chat history**:
  - An "Unpin" label.
  - Helper text for Short and Detailed answers.
  - The drawer on phones.
  - Source: [career-buddy-chat-history.md](career-buddy-chat-history.md).

### Recruiter

- [ ] **Application pipeline** `/recruiter/application-pipeline`:
  - Hover and focus states.
  - Validation errors, loading and error states.
  - Every screen after "Send update", "Undo" and "Close posting".
  - A board entry point for "Extend offer" and "Offer accepted / declined".
  - Source: [recruiter-application-pipeline.md](recruiter-application-pipeline.md).
- [ ] **Job screening:** the **"Don't meet"** tab (we invented three rows). Sort and Load more have no result states. Source: [recruiter-job-screening-flow.md](recruiter-job-screening-flow.md).
- [ ] **Messages inbox:** result states for sort, refresh, search and "Help me reply". Source: [recruiter-messages-inbox.md](recruiter-messages-inbox.md).
- [ ] **Settings › Hiring / Billing:**
  - Usage-limit warnings.
  - Time pickers for quiet hours.
  - The full option lists for dropdowns (only the selected value is drawn).
  - Editors for the "move forward / not progressing / role closes" messages.
  - Source: [recruiter-settings-hiring.md](recruiter-settings-hiring.md), [recruiter-settings-security.md](recruiter-settings-security.md).
- [ ] **Community (clubs, host):**
  - The "Hiring" feed filter with real posts.
  - "Clear search" on the no-results screen.
  - The owner page About / Members / Events tabs.
  - Source: [recruiter-community-clubs.md](recruiter-community-clubs.md), [recruiter-community-host.md](recruiter-community-host.md).

### Parent

- [ ] **Parent login code step and wrong-details error (2026-11-28):** no parent frame. Built on the shared `/login` code step and danger toast, in the parent gold. Also the API error line on Contact / Review / Login (shared `ApiErrorNote`).
- [ ] **Signed-in "not available yet" card** on Wallets and Evaluate: our wording, in the ward-tab card style.
- [ ] **Live Notifications** loading, error and empty states, and the unread dot (empty reuses the To review "caught up" card with new text).
- [ ] **Settings** status lines ("Saved", "Paused for 24 hours", "Download requested") and the "close account not available" line.
- [ ] **Parent top-bar pop-ups** (search results, language, accessibility, profile menu) reuse the talent and recruiter ones; no parent frames.
- [ ] **Phone and tablet parent chrome:** bottom tab bar + More sheet below 768 px, collapsed rail at 768–1023 px (the Figma frames are desktop only).
- [ ] **My wards and ward page** loading (shimmer) and error (Try again) states.
- [ ] **Milestone "Write my own" (2026-11-29):** no frame draws the text box. It opens under the chips; Send reaction stays disabled while it is empty; limit 200 characters; the toast quotes the message. Copy ("Your message to Abena", "She’ll see it on her home.") is ours. ⚠️ ASSUMPTION. Reactions are not sent anywhere yet (no endpoint).
- [ ] **Parent Figma re-check 2026-11-29 (new):**
  - Flow A: the opt-out destination (the button leads to "link incomplete" without a token); the Done page's "7 steps done" panel when no account was created; Flow A and Flow B breadcrumbs are two different styles (each flow matched to its own frames).
  - Flow B invite states: link incomplete, loading, opted-out, "a parent account is already linked".
  - Ward page: filtered and empty states for the Activity and Crew chips (ours: plain "Nothing under X yet."); the "Who can find Abena" trigger.
  - Screens with no frame: Invite a teacher, Invite by SMS, the certificate file viewer.
  - Ask Buddy header: History and Expand tiles (ours open the full-page parent Career Buddy, ⚠️ ASSUMPTION).
  - Settings: Change photo, Download PDF, Security Disconnect.
  - Bell panel: read / unread state and "Mark all read"; PN-02 lights Notifications in the sidebar, ours keeps Home lit.
  - PE-05b (auto-published outcome) draws no button; Help "Chat on WhatsApp" has no real number.
  - Sign-up tutorial: two Figma frames (Welcome with a "How to register on GTH" modal, steps 1 and 2 of 4) draw a stepper with Back / Next ("Pick your role", "Your ward is already live"). The app builds the other tutorial frame (video with four chapters, "Got It"). **Checked again 2026-11-29 (REST + Figma MCP):** all three frames sit in the same "Tutorial" section of "Parents onboarding(PATH A)", left to right (video, stepper 1, stepper 2). None has a dev status, none has a comment (the file has 13 comments, all open, all review chatter from 2026-10-19/20 on other frames), and all changed in the one save of 2026-10-28, so nothing settles which is current. The stepper frames look like an unfinished adaptation of the role-picker tutorial: step 1 is the generic "Pick your role" copy with the "CHOOSE YOUR ROLE" art; step 2 keeps step 1's paragraph and art and says "Step 1 of 4" in the footer. The app already builds BOTH (video first; the play button opens the 4-step view, `ParentTutorialModal.jsx`). Not changed. ❓ NEEDS-CLARIFICATION: designer to confirm which is current.
  - Ward account modals (Career Buddy): Figma draws no close (×) button; ours keeps one so the dialog can be dismissed. ⚠️ ASSUMPTION.
  - `CareerBuddyOptOutModal.jsx` still uses a neutral grey scrim; the ward modals' Figma scrim is #1C2A21 at 70%. Its frame was not checked. 🔶 LIKELY the same.
  - Home Customize: no editor drawn. SMS / WhatsApp notification frames PN-05, 06, 07 not built.

- [ ] **Wallets** `/parent/wallets`:
  - Field errors for limits and amounts.
  - The other decline-reason chips (only the first is drawn).
  - A top-up entry point on the wallets page.
  - Source: [parent-wallets.md](parent-wallets.md).
- [ ] **Notifications:** where each row opens isn't drawn (milestone, certificate, payment). Source: [parent-notifications.md](parent-notifications.md).
- [ ] **Link a ward:** a search button and the empty-form state (results appear once name and date are filled). Source: [parent-link-ward.md](parent-link-ward.md).

---

### All portals (inspection 2026-11-22)

- [ ] **Landing:** signed-in users still see "Log in" / "Get started" in the nav and can reopen /login and /get-started; the complete-invite and guardian-consent error screens are plain text; `/school-links` has no app chrome.
- [ ] **Institution:** "Add students" / "Draft a scholarship" on the approval gates open pages closed before approval (bounce back); the bare `/institution/verify` form with no result is not drawn.
- [ ] **Agency:** `/agency/sign-up?state=sent` ("Thanks, your request is in") has no frame; error states for the home snapshot, Next step card and MoU checklist are plain text.
- [ ] **Parent:** the self-serve done page's "Opt-out Kofi instead" (goes to My wards); the parent help article "When your ward turns 18" shows "not designed yet".

## P3: things we added; please confirm or replace

- [ ] **Talent map `/talent-map` (2026-12-29).**
  - Phone and tablet layout, and a hidden-until-focused "Pause map motion" button.
  - Figures the frames do not draw (7 and 30 day totals, month and year rankings, most city cards, regions other than Greater Accra and Ashanti) are sample values.
  - "See {city} roles" opens `/opportunities` without a filter. "Start in Skills Lab" opens `/skills-lab` for a signed-in talent, else the Skills Lab feature.
  - "See the full list" opens the rest of the rows in the card.
  - The counters do not tick up, although the page says "live".
  - The privacy promises (15 minute delay, groups under 5 hidden, town level only, under-18s counted only) are page copy; no service enforces them yet.

- [ ] **Talent welcome screen tutorial button (2026-11-29):** Figma does not draw it on the welcome frame (checked only through the code notes); we added the button-only circle used on the other talent steps. The Figma talent frames hide the "Watch Tutorial" label, so none is shown. ⚠️ ASSUMPTION.
- [ ] **Sign-up tutorials for every role (2026-11-29).** One shared dialog (`shared/RoleTutorialModal.jsx`, content in `shared/roleTutorials.js`): Watch Tutorial opens the video view, "Got It" or the play circle opens step 1, Next to the last step, "Done" closes (⚠️ ASSUMPTION: Figma has no connectors). Figma draws only the talent tutorial and the parent video; everything below is our copy, please confirm or replace:
  - **Parent:** chapter 3 "Your details" ("Your name, contact details and security, then linking your ward") and the "Opt out any time" bullet ("you can remove his access from your parent dashboard"); Figma's own text there was the talent copy. Parent steps 3 and 4 are not drawn.
  - **Recruiter:** all four chapters (your profile; your organisation; plan and payment; preferences and review), built from the real steps. Before this it reused the talent tutorial.
  - **Institution:** all four chapters (your institution; primary contact; accept and go live; add your students) and the Watch Tutorial button, which only logged before. Chapters 1 to 3 reuse Figma's guidelines copy.
  - **Role selection `/get-started`:** the "Watch Tutorial" button (bottom right on desktop, centred on phones) and steps 2 to 4 ("If you choose Student / Parent / Recruiter"). Step 1 is Figma's "Pick your role to get started" copy as drawn.
  - **Talent:** unchanged; steps 2 to 4 have no copy in Figma (chapter text reused, emoji icons are ours).
  - **Agency:** the button is hidden in Figma, so it stays hidden; a placeholder config exists.
  - The parent tutorial only opens from the self-serve (Path A) panel; the ward-invited (Path B) panels have no button, although the copy fits that parent.
  - Header titles for the new roles ("How to register as a recruiter" / "…your institution" / "How to pick your role") are ours.

- [ ] **"Are you a parent? Sign up as a parent"** under "Invite my parent" (`/for-parents-schools`). The button speaks as the child, so parents had no way in.
- [ ] **"Bring GTH to my school"** (`/for-parents-schools`): drawn as a benefit row. We added an underline on hover or focus so it reads as a link.
- [ ] **Landing nav after scrolling:** a translucent dark-green blurred background so the white links stay readable over light sections.
- [ ] **Landing CTA destinations**, which Figma doesn't link. Please confirm:

  | CTA                                                                    | Goes to                            |
  | ---------------------------------------------------------------------- | ---------------------------------- |
  | Hero "Hiring? See GTH for recruiters" and the For everyone tab buttons | Role picker with the role selected |
  | Schools buttons                                                        | `/institution/sign-up`             |
  | "Invite my parent"                                                     | Talent sign-up                     |

- [ ] **Talent sign-up, Done page for under-18s** `/onboarding/talent/done`: the hero line ("We've emailed your parent or guardian about GTH.") and the "Parent or guardian" summary row are our wording; only the general Done screen is drawn. 🔶 LIKELY
- [ ] **Talent sign-up, Done page after a real sign-up:** we hide the demo score, XP, badges and rank (none exist before the profile is built), and "Go to dashboard" goes to login because activation doesn't sign you in.
- [ ] **Talent login, "Watch tutorial"**: hidden in Figma (`visible:false`) but kept, since it's the only way to open the tutorial.
- [ ] **Talent sign-up, Review page:** the Talent Score strip is left out (no score exists yet). Confirm it can go, or say what it shows before activation.
- [ ] **Opportunities, Saved / Applied sort** `/job-postings?tab=saved|applied`: Figma draws a "Best match ▾" / "Most recent ▾" dropdown; the app shows a fixed "Sorted by …" label because each tab's order is fixed. Keep the label or build the dropdown?
- [ ] **Streak, "Any one of these keeps your flame alive" chips** `/streak`: drawn as plain labels. Should they link to My Learning, Skills Lab and My Assessment?
- [ ] **My Assessment library** `/my-assessment/library`: no entry point on the drawn overview; only the live overview links to it.
- [ ] **My crew right column** `/community?view=circle`: the newer frames draw a "Grow your crew" card, "Mentors to learn from", "You both know" and new endorse / recommend helper lines. Not built yet (the recruiter network cards could be reused). This is a build item, listed so design knows it isn't live.
- [ ] **Journey map stage pop-ups** `/profile/engagement`: Figma draws the hover pop-up only on Skills. Every stage now opens the same pop-up; the lines for the other eight stages, the "Counts towards <milestone>" pill and the Start / Continue / Edit button labels are ours. Please confirm or replace the copy.
- [ ] **Destinations we chose (no prototype link in Figma), 2026-11-21:** please confirm or link them in the prototype:
  - Home Evaluations "Review" → My Assessment; profile Badges "All 9" → Skills Lab Verified tab; Home "All badges" → profile Badges card. No badges or evaluations screen exists in the file.
  - Notifications "Newest first" → Newest / Oldest; row "⋯" → Mark as read / Notification settings; "Prep" → Career Buddy.
  - Job detail Share → share sheet / copy link; "Learn it" → course search; "I have it" → skills stage.
  - Wallet under-18 "Redeem Cycles" → redeem dialog; financing declined "Fund a smaller course" → financing courses.
  - Learning "Request this course" and library "Remind me" → confirm in place ("Request sent", "Reminder set").
  - Streak chips → Learning / Skills Lab Games / My Assessment.
  - My Assessment rows React Speedrun / Design Thinking Sprint / Leadership Chess → JavaScript / UI-UX design / strategic thinking labs (no lab or game has those names).
  - Recruiter view "Message" → Messages; Skills Lab "Preview" → My Assessment recruiter view.
  - Club New post "Help me write it" → Career Buddy; My crew invitations "Manage" → Sent tab; crew profile "Learn from" replaces Follow.
- [ ] **Post thread, expanded replies** `/community/frontend-devs-ghana/post/yaa-first-pr`: "View 4 replies" and "View 10 more comments" have no drawn replies, so the demo can't expand them (live does).
- [ ] **Font:** the landing site falls back to Nunito where SF Pro Rounded isn't installed (most Windows PCs), so text is narrower than in Figma. This is a development fix. It's listed here so you know why widths can differ in review.

---

- [ ] **Destinations we chose, all portals (inspection 2026-11-22).** Figma's prototype links are empty or missing on almost every frame read (landing, admin, institution, recruiter dashboard, parent, emails), so these are app patterns or assumptions. The full tables are in each portal's wiki page (landing-site, talent-profile, parent-wiring, recruiter-dashboard, institution, agency, admin, talent-emails, parent-emails). Main ones to confirm:
  - **Landing footer:** For students / recruiters → role picker; For parents / schools / Child safety → sections of /for-parents-schools; About us → How it works; Blog → Stories; Careers / Press / Contact → email.
  - **Profile:** "Who's looking: see all" → Notifications; milestone "Share it" → the share-card builder; empty-profile chips → the matching stages.
  - **Parent:** top-bar EN / accessibility / profile → Settings tabs; "How evaluations work" → Help.
  - **Recruiter:** "Edit profile" / rail "Profile" → Settings › Account; notification "Shortlist" / "See Details" → pipeline.
  - **Institution:** "See regional data" → the public region page; Settings › Accessibility → the accessibility panel.
  - **Emails:** Unsubscribe → notification settings; PE-04 report → ward Evaluations tab; PE-07 "View conversation" → ward Activity tab.

## Done

_(move items here with the date and Figma link when the design exists)_

- [x] **Parent home "Customize"** (2026-11-30): built like the talent home's Edit home (`/parent?edit=1`, banner, Drag, Hide/Show, "Add a card" tray; `talentHome/EditHomePanel.jsx` reused). The Parents file draws no edit state, so the look is the talent one (⚠️ ASSUMPTION). Right rail fixed. Layout is session-only (backend-integration-gaps › Parent).
- [x] **Parent "Review profile"** (2026-11-30): opens the ward's Profile tab (`/parent/wards/:id?tab=profile`). Evaluate, Decide and Top up are wired too ([parent-wiring.md](parent-wiring.md)).
- [x] **Parent ward Profile and Flags tabs** (2026-11-30): no frames of their own; built from the other tabs' pattern (`?tab=profile|flags`) ⚠️ ASSUMPTION.
- [x] **Notifications "Newest first" menu** (2026-11-30): built from `ui/MenuPanel` (Newest / Oldest first, the second order is ⚠️ ASSUMPTION).

- [x] **Talent sign-up, contact code states and address errors** (2026-11-21): **built from the flow's existing patterns**, no new frames needed. The code pop-up's wrong-attempt and expired states and the Playful "Something went wrong" lockout pop-up reuse the drawn pop-up pieces. Address errors use the same field errors as the other steps ("Please select your region", "Please select your district", "Town/City is required", shown once a field is left empty). Review in the app if you want changes.

---

## Build ourselves (no designer needed), triaged 2026-11-30

Moved out of the designer list. Each one follows a screen or component that is already drawn. "Built" means it already exists; the rest is the build queue.

**Already built**

- Landing Opportunities: sort menu, pay-range slider, phone filter sheet, "no roles match", card hover and focus, signed-out heart sends to login then back.
- Parent: phone and tablet layout, top-bar pop-ups (search, language, accessibility, profile), Ask Buddy History and Expand, ward-modal close button, notifications "Newest first" menu (talent).

**Build queue: reuse an existing pattern**

- Landing: language menu (the recruiter `LanguageMenu`), top bar for signed-in visitors (replace Log in / Get started with a dashboard link), school-links page frame, "complete invite" and "guardian consent" error screens, FAQ search results (the list pattern).
- Talent: payouts list (the transaction list); Clubs About, Members and Events tabs, the post "…" menu and the community picker (`MenuPanel`), expanded replies, the community sidebar for talent and parent; opportunity guidance for any job (the same screen fed by any job); lesson flow questions 2 and 3, Completed tab, hint and video controls, Recommended filters; game end, time-out, lose, draw and resume states; notification row "⋯" menu, Jobs and Messages filters, quiet hours and ping settings, older-than-a-week group, save-failed message; per-card empty and error states on Home; profile menu for a parent who is also a talent; Career Buddy "Unpin", answer-length helper text and phone drawer; sign-up Done pages and Review page; My Assessment library link; My crew right column (frames are drawn); journey map pop-ups for the other eight stages.
- Parent: loading and error states (My wards, ward page, notifications); ward Profile and Flags tabs; Activity and Crew empty versions; wallets field errors, decline chips and top-up entry; Link a ward search button and empty form; Evaluate button and "not available yet"; Settings status messages; sign-up flow A code step, opt-out and Done; flow B states; SMS and WhatsApp notifications (PN-05 to PN-07 are drawn).
- Recruiter: profile pages for talents (the talent candidate profile); Leave organisation confirm (the confirm dialog); Customize home (as on the talent and parent homes); application pipeline hover, focus, error and result states; "Don't meet" tab; messages inbox results; Settings usage warnings, time pickers, dropdown lists, message editors; Clubs host filters and owner tabs.
- Institution: Settings Appearance and Security (the talent and recruiter settings); approval-gate messages; the verify result.
- Agency: sign-up sent and home error states.
- Public data: search results (the directory list), the 500 retry, the contact page, the footer pages.
- Emails: "Subscription confirmed".

**Content to write, not design**

- Parent help articles for Flagging, Turns 18, Certificates, Evaluating and Wallets (from the user stories); footer pages About us, Blog, Careers, Press, Contact, Cookie policy, Child safety and Accessibility statement; FAQ answers for Assessments, Opportunities and Accessibility; privacy policy page; staff handbook and "Ask your Super Admin"; the WhatsApp support number.
- Parent certificate viewer (needs the certificate file from the backend first).

---

## Build queue result, 2026-12-05

Everything in the queue above was built, except what is listed under "Not built". Lint and the production build pass. Browser checks were done by each builder on its own screens; the specs and the responsive gate were only run on parts (see the log entry of 2026-12-05).

**Not built**

- Recruiter dashboard "Hide" and "Report": no such buttons exist on the recruiter dashboard.
- Talent and parent variants of the community sidebar: the old sidebar no longer exists, the talent Clubs pages already use the talent shell, and parents have no Clubs route.
- Live "Mentors to learn from" and "You both know" on My crew: no backend list (the demo cards are built).

**Copy and behaviour we wrote ourselves (assumed, please confirm or replace)**

- Footer pages (About us, Blog, Careers, Press, Contact, Cookie policy, Child safety, Accessibility statement, Privacy policy), FAQ answers, the admin handbook and "Ask your Super Admin" page. The cookie page says no advertising cookies and no selling of data; the accessibility page lists colour contrast and disappearing messages as known gaps.
- Parent: all new state wording; the opt-out-without-link dialog and the "no account created" Done page; the five help articles (their numbers come from existing screens); "Other" decline reason now needs a note; certificate viewer wording.
- Recruiter: toasts and result wording on the pipeline; demo switches `fail=1` and `usage=near|full` (not linked from the UI); the four Customize cards; "Sample details" on derived candidate profiles; the three reply ideas of "Help me reply"; the three house rules on the club owner About tab.
- Talent: Events cards, Completed tab, filter empties, save-failed toast; short-check questions 2 and 3 and the "Next question" label; two PostgreSQL docs pages as placeholder Resources; quiet hours and ping choices kept on the device only; game end-card wording and the invented saved mid-run states of the demo.
- Public data: three contact cards, search results layout.
- The institution Appearance tab is the talent one including its Playful and Focused choice.

## Institution pass assumptions (2026-12-05)

- Not-approved hero keeps "Fix my documents" (no appeal flow). The audit-row arrow links only when the API supplies a link. Revoke ends on the certificate page with a toast. Published programme page is `?state=published`. Report map legend keeps the "Fewer than 5" privacy wording instead of Figma's "Under 10". ⚠️ ASSUMPTION

## Public data pass (2026-12-14)

- Compare ran with the API replaced by the repo's own sample data (no staging calls), so figure differences against the frames are small; remaining differences are listed in `public-data.md`.
- Mobile landing hero: the text block sits 72px above the bottom of the card (the frame shows it higher than the bottom-left note in the code comment).
- Mobile filter sheet: the interest "+N" chip reads "+6" with no "more" (as drawn); screen readers get "6 more Interest".
- Accessibility and Privacy links in the footer are additions to the frames (site-wide pages).
- Partner sign-in buttons go to `/login` (product decision), not the Partners directory as the prototype shows.
- Range buttons on the outcomes page share the same sample figures.

## Agency and admin pass assumptions (2026-12-14)

- Agency left rail: no highlight on settings and the public page; Home stays lit only for `/agency/mou*`. The analyst remove dialog defaults to the first other active analyst when none is chosen.
- Admin: the Merge duplicates dialog shows inline errors on an empty or invalid form. Every publish-flow dialog opens as a bottom sheet below the sm breakpoint (shared shell; Figma draws only 7.8.11c). `AgencyDialog` got an optional `sheetOnPhone` prop, default off. ⚠️ ASSUMPTION
- Admin rail keeps Support, Site copy, Product names, Media library and Observability although the role frames do not show them; accounts tabs read All / Talents / Recruiters / Staff, not Figma's Talents / Organisations / All / Staff.
- Home work-queue checkboxes only mark rows; no bulk action is invented. "Ask Buddy" on admin pages leads to the talent Career Buddy. ⚠️ ASSUMPTION
- Institution (2026-12-18): Credential and revoke dialogs show API errors inside the dialog. Guardian consent dialog words the opt-out model as Notified / Opted out when the backend says basis opt-out. Roster error for aggregate-only data reads 'Student names are not shown for your institution.' with Try again kept. ⚠️ ASSUMPTION: the level and year-group UI for non-school institutions is not built (needs a design).

- Assumption review (2026-12-20): password rule on the institution contact step and parent security step now follows the user stories (8+, upper, lower, number). Four markers settled by doc notes (SMS/email OTP, company-size bands, pipeline move list and order). About 1,094 markers remain because the docs are silent or the gap is a Figma gap; the Skills Lab games (282) are not covered by any story.

- Assumption review, sweep end (2026-12-20): the docs cover Engagement, Highlighting, Job Prospecting and Onboarding only. They are silent on the Skills Lab games, public data, admin tools, agency analytics, recruiter settings and wallets, so those markers stay. Five contradictions with Figma or gaps are listed for the owner in wiki/backend-integration-gaps.md.

- Owner decisions (2026-12-20): org size bands follow the code; pitch is 60 s (Figma); parent opt-out reason stays optional. The three markers say so now.
- Games: starting a ranked game again (409 RANKED_USED) shows the same cool-down notice as GAME_COOLDOWN; 403 AGE_RESTRICTED shows the server message with no Try again. Tested with a mocked API in tests/e2e/game-gate-states.spec.js. Built without a Figma frame.

## Talent re-compare (2026-12-23): choices to confirm

- [ ] Signed-in match labels: 75 and up "Strong", 50 and up "Good", otherwise "Stretch" (our own tiers).
- [ ] The role picker keeps "Watch Tutorial", which the frames do not draw.
- [ ] Messages: `/recruiter/messages?view=talent` still draws the older talent screens; `/messages` draws the current ones. Redirect or retire.
- [ ] We say "Job Postings" where the frames say "Opportunities".
- [ ] Buddy picks (BP-01 to BP-05), Buddy games (BG-01 to BG-07) and the expanded Career Buddy (NU-05) are drawn and not built.
- [ ] Playful, signed in, 800px tall window: the first-time Career Buddy hero overlaps the fresh-start block (not fixed).
