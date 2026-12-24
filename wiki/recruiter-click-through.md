# Recruiter click-through with a real account (2026-12-17)

> Signed in on staging as the throwaway freelance recruiter (details only in the git-ignored `wiki/test-accounts.local.md`). The click crawler and results live outside the repo in `D:/talenthub-figma/recruiter/` (`crawl.mjs`, `data/*.json`). `✅ VERIFIED` by running it.

## Coverage

17 routes at 1440 (home, talent search + candidate, job templates + builder, job postings + new + preview + detail, screening, pipeline, messages, community + create, settings, help, notifications), 13 routes at 375, 6 at 768. No horizontal overflow anywhere. No failing API call from a recruiter route (the `/agent/career-buddy/history` 500 is the local agent server not running).

## Fixed

- Floating Career Buddy launcher opened the talent buddy for a recruiter: now `?role=recruiter` on `/recruiter/*` (`CareerBuddyFloatingButton.jsx`).
- Phone tab bar and tablet rail showed the sample badge "3" (Postings, Messages) for a real account: signed in, Postings shows the live active count, Messages shows none (`dashboardNav.js` + `useRecruiterShell`).

## Does nothing (known)

"Preview as talent" (no recruiter public profile designed); "Next candidate" on a candidate profile (no result list behind it); current-tab buttons (All, All Matches) are already selected.

## Questionable destinations

"Continue as freelancer" on a freelancer's own no-organisation home opens `/onboarding/recruiter/type`; candidate "Message" opens the inbox, not a thread; Settings > Cancel with no edits does nothing.

## Dev-only

The top "Onboarding / Profile Filling / Career Buddy / Recruiter" bar and Previous/Next step are `DemoNavigator`, hidden outside `npm run dev`.

## Dialog pass (2026-12-17, same real account)

About 70 of 241 dialog / menu / panel URL states were driven (open, Esc, backdrop click, each button); the rest were not reached (the crawler stalled on a loaded machine). Every state that opened closed on Esc and on backdrop click.

Tested and working: help pop-over (+ report, request sent), profile menu (8 rows), invite-a-friend (Help, Job postings), published dialog, save-as-template, company document upload (choose, uploading), edit-posting confirm, settings log-out (goes to the logged-out screen, token cleared), auto-message editor, change password, two-step, template details (Close, Preview as talent, Use template), plus the home "setup" action menus.

Could not open (account has no data): every application-pipeline dialog and drawer (offers, schedule / cancel interview, bulk move, not progressing), message thread menus, candidate-dependent menus. Needs applicants and conversations.

Fixed: a posting dialog (pause, close, delete, save as template) opened with a blank title for a posting the account does not have, and "Save template" then saved an empty name. Signed in, such a link now stays closed (`JobPostingsSection.jsx`).

Gaps: POST /users/logout returned 401 on log-out (local session still clears) - backend; Copy link buttons in the published dialog show no confirmation in the headless run (not confirmed in a real clipboard).

## Control fixes (2026-12-17, after the dialog pass)

- **Continue as freelancer** (home, no organisation): signed in, now opens `/recruiter/job-postings/new` (post under your own name); the signed-out demo keeps the account-type step. Fixed.
- **Candidate Message**: opens `/recruiter/messages?conversation=<candidate id>`; the inbox selects that conversation when it exists. Partly fixed: a real thread for a sourced candidate needs a backend "start conversation" call, so a real recruiter without that thread sees the inbox's own start / first-conversation state. Button stays visible.
- **Next candidate**: steps through the search result list (Kofi, Ama, Godfred, wrapping). Partly fixed: only candidates that are in the sample list; an applicant or a candidate outside it has no list behind it and the click is logged only. Button stays visible. The "2 of 12" counter is still static.
- **Preview as talent**: left as is (closes the menu / no action). No recruiter public profile exists or is designed; listed in missing-designs.
- **Job published > Copy link**: now copies and the label switches to "Copied" for 2 s (was silent). Fixed. The copied text is still the sample posting URL; a real public job URL needs the backend.
- **Messages nav badge**: now the real unread count from the shell (was hidden).

## Dialog pass with live data (2026-12-20) ✅ VERIFIED

Test recruiter now has an org, 1 live job, 1 draft, 1 applicant (via the app's own flows, local backend).

- Tested open/Esc/backdrop/buttons: pipeline card menu, candidate drawer, Not progressing, Schedule interview (confirm Book / No keep editing, interview card), job-card menus (live + draft), Pause, Close posting, Duplicate as template, Delete draft, messages thread menu, sort menu, talent-search filter dropdowns.
- Fixed: job-card menu and messages thread menu did not close on Esc or outside click.
- Works: Message from card opens the conversation; Book interview puts the card in Interview with Reschedule.
- By design: Schedule dialog Esc/Cancel/Close open a "cancel interview?" confirm rather than closing.
- Not reached (needs more data or time): bulk move, extend offer, hired/handoff, Help me reply, archived list, template builder, settings edit states, community and help states.
- Talent-search skills dropdown shows suggested skills with percentages on a signed-in screen (looks like sample data; backend has none). 🔶 LIKELY
- JT-03 e2e (job form frame) fails on the merged branch even without these edits: partner's skills-field change vs the old frame test. Owner to decide.

### Round 2 (2026-12-20) ✅ VERIFIED

- JT-03 resolved: only the demo location sample text was restored (Figma shows it); signed-in keeps no sample counts.
- Skills suggestions: percentages hidden when signed in, control kept.
- Messages: archived banner uses the real first name. Archive and Unarchive work live (toasts shown). Mute, Report, Block and Delete conversation only show a toast and change nothing on the server (no backend route); Delete just hides the row until refresh. Left in place, listed in backend-integration-gaps.
- Settings: Change password dialog opens and closes (Esc, outside, Cancel, Close). Billing "Compare plans"/"Upgrade" go to the onboarding plan page.
- Data-gated, not reachable: bulk move, extend offer, hired and handoff (the only candidate sits in Interview until 22 Dec; Free plan allows one post a month, already used). Hiring-preference pickers, Export CSV, Pause hiring, device log-out, keyboard shortcuts, template builder, community and help states: not driven because the local backend went down mid-run.

### Round 3 (2026-12-20, backend back up) ✅ VERIFIED

- Fixed: Hiring "Choose screening" showed sample criteria names; now the recruiter's own saved criteria + "No screening". Help "Report a problem" lost its sample candidate line when signed in.
- Works: Settings pickers and auto-message editors (Esc closes), accessibility switches with Save and Cancel, Export CSV toast, Contact support -> help contact, Report dialog Esc/outside, template builder category and screening pickers, Ask Hiring Assistant.
- By design: "Pause hiring" disabled with a reason when signed in.
- Community (🔶 LIKELY issue, partner area): "Join" on a club leaves /recruiter for /community/<club>; the club list looks like sample data. Left for the owner.
- Template builder "Save template" with an empty form: not driven to a result (control not found by name in my script); wiki note only.
- Still data-gated: bulk move, extend offer, hired, handoff.

## Figma re-compare after the partner merge (2026-12-22)

399 frames on the 10 recruiter canvases, 348 with a valid capture. CORRECTED: the first claim that all are 0.5-5.4 % apart was false; the re-check found real differences, now fixed or listed in wiki/log.md (top entry). "Help me reply" opens three editable ideas (Use fills the composer, nothing is sent); it was not inert before this pass. See wiki/log.md (2026-12-22) for the list of intentional differences. Mocked signed-in checks: bulk move ("Move 3 candidates to Screening?"), extend offer, hired column and handoff toast open; "Save template" with an empty form is disabled with the reason "Add a template name and job title to save". `✅ VERIFIED`.
