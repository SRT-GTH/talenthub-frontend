# Platform Admin — Theme 7 (`/admin/*`)

Figma file `Bin8roWL8sloyc36IgFMuT`, canvas **Staff · Platform Admin (Theme 7)** `8520:12` — 8 sections (7.0–7.7) + the index frame + the v2 A4 report kit. The index frame says **84 screens**; the canvas holds 96 frames (84 screens, the 7.2.5 community reviews, the 7.7 support queries, the 8-page v2 report, the superseded v1 report cover and the index). **Focused only. Frontend only: mock data, no API calls.**

## What it is

The back office that runs GTH, for GTH staff. Five roles with least privilege: **Support Agent**, **Content Moderator**, **Senior Admin**, **Super Admin**, **Data Protection Officer**. Every action needs a reason and is logged; destructive and high-risk actions need a second approver (dual approval). `✅ VERIFIED` (index frame text).

⚠️ ASSUMPTION: no real auth. `useAdminSession()` returns a mock signed-in staff session; the role is picked with `?role=support|moderator|senior|super|dpo` (default `senior`, remembered for the tab in `sessionStorage`). The staff sign-in screens work against mock data: any non-empty password passes, the 2-step demo code is in `auth/data/adminAuthData.js` (not shown in the UI), five wrong codes lock the account.

## Architecture

- Router: `src/pages/admin/AdminApp.jsx` (mounted by `App.jsx` as `/admin/*`, outside `MainLayout`). One lazy page per section; sections replace the stubs and add no route to `App.jsx`.
- Chrome: `src/components/sections/admin/` — `AdminFrame` (page chrome), `AdminTopBar`, `AdminSidebar` (+ `AdminPersonaCard`, `AdminNavItem`, `AdminHandbookCard`), `adminNav.js`, `adminState.js`, `useAdminSession.js`, `adminIcons.jsx` (Figma-exported icons), `data/adminCoreData.js`.
- The chrome is the agency portal's chrome with staff data (same rail 303 / icon rail 80 / phone bar). **Reused, not copied** from `components/sections/agency/`: `AgencyButton`, `AgencyPageHero`, `AgencyBanner`, `AgencyBuddyFab`, `agencyIcons`, `home/AgencyQuickActions`, `home/AgencyMapGlyph`, `onboarding/AgencyDialog` (modal shell), `onboarding/AgencyCodeBoxes`. ⚠️ If the agency files change signature, check the admin imports.
- Known defect in the agency icon set (not fixed here, other owner): `AgSparkle`, `AgVisibility` and `AgLockBadge` in `agency/home/agencyHomeIcons.jsx` contain a full-size `<rect fill="currentColor">`, so they paint as solid squares. The admin screens use their own `AdminSparkleIcon / AdminEyeIcon / AdminLockBadgeIcon`.
- Page background = the shared `DashboardPageBackground`. Staff home pieces: `home/AdminSnapshotCard`, `AdminStatsCard`, `AdminNextStepCard`, `AdminWorkTable`, `AdminPaginationBar`, `AdminHealthCards`; data from `data/adminHomeData.js` (generated from the five Figma role frames).
- Sign-in pieces: `auth/AdminSignInLayout`, `AdminSignInForm`, `AdminSignInPanel`, `AdminCodeDialog`, `AdminNoticeDialog`; the staff photos are `assets/admin/staff-panel-photo-*.webp` (Figma image fills).

## URL contract

Query keys shared by every screen (`adminState.js`): `role=`, `rail=collapsed`, `drawer=1`, `modal=<name>` (chrome reserves `profile`, `help`, `notifications`, `messages`, `a11y`, `language`; all inert), `state=<name>`, `q=`, `tab=`, `view=`. Screens add their own keys and never reuse these.

## Fidelity notes (kept as drawn / decisions)

- Reports nav item shows the Home glyph in every frame — kept.
- DPO persona monogram reads "SU" (name Kwabena Ofori) — kept.
- Role-home quick-action labels are drawn "Run A Report", "Removed Content", "Audit Log" — kept; the second pagination button reads "1" in some role frames, we draw "2".
- Home row "…" menu (Open · Add a note · Reassign · Escalate) is a hidden frame in Figma: built as a small menu, only "Open" navigates. ⚠️ ASSUMPTION.
- Fonts: Figma is SF Pro Rounded. Since 2026-12-23 `AdminApp` turns on the bundled face (`useScopedRoundedFont`), so machines without it no longer fall back to Nunito.

## Frame checklist (⬜ not built · ✅ built and compared · — not a screen)

Built: 94 of 95.

| Frame                                                                               | Figma id      | Size      | URL                                                             | Status                                                                 |
| ----------------------------------------------------------------------------------- | ------------- | --------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 7.0.1a · Staff sign-in                                                              | `8640:415409` | 1728×1117 | `/admin/sign-in`                                                | ✅ 3.4% (2026-12-12)                                                   |
| 7.0.1b · Staff sign-in · 2-step code                                                | `8640:415778` | 1728×1117 | `/admin/sign-in?state=code`                                     | ✅ 28.4% (2026-12-12; dialog opens only after a sign-in, flow checked) |
| 7.0.1c · Staff sign-in · Account locked                                             | `8640:416090` | 1728×1117 | `/admin/sign-in?state=locked`                                   | ✅ 3.3% (2026-12-12)                                                   |
| 7.0.1d · Staff sign-in · Set-up link expired                                        | `8666:12511`  | 1728×1117 | `/admin/sign-in?state=expired`                                  | ✅ 3.3% (2026-12-12)                                                   |
| 7.0.2a · Staff home · Senior Admin work queue                                       | `8623:9`      | 1728×1833 | `/admin?role=senior`                                            | ✅ 2.7% (2026-12-12)                                                   |
| 7.0.2b · Staff home · Support Agent                                                 | `8665:10792`  | 1728×1833 | `/admin?role=support`                                           | ✅ 2.6% (2026-12-12)                                                   |
| 7.0.2c · Staff home · Content Moderator                                             | `8665:11496`  | 1728×1833 | `/admin?role=moderator`                                         | ✅ 2.5% (2026-12-12)                                                   |
| 7.0.2d · Staff home · Super Admin                                                   | `8665:12200`  | 1728×1833 | `/admin?role=super`                                             | ✅ 2.6% (2026-12-12)                                                   |
| 7.0.2e · Staff home · Data Protection Officer                                       | `8665:12904`  | 1728×1833 | `/admin?role=dpo`                                               | ✅ 2.7% (2026-12-12)                                                   |
| 7.1.1a · Accounts · Search results                                                  | `8623:725`    | 1728×1244 | `/admin/accounts`                                               | ✅ 3.6% (2026-12-12)                                                   |
| 7.1.1b · Accounts · No results                                                      | `8640:417819` | 1728×1244 | `/admin/accounts?q=Kwamme&state=empty&role=support`             | ✅ 2.4% (2026-12-12)                                                   |
| 7.1.2a · Account detail · Talent                                                    | `8623:1242`   | 1728×2007 | `/admin/accounts/TAL-204-8812`                                  | ✅ 5.3% (2026-12-12)                                                   |
| 7.1.2b · Account detail · Minor (parent-linked)                                     | `8623:2039`   | 1728×2007 | `/admin/accounts/TAL-204-8812?view=minor`                       | ✅ 5.3% (2026-12-12)                                                   |
| 7.1.2c · Account detail · Super Admin unmasked view                                 | `8640:418285` | 1728×2007 | `/admin/accounts/TAL-204-8812?role=super`                       | ✅ 5.3% (2026-12-12)                                                   |
| 7.1.3a · Account · Suspend                                                          | `8625:8`      | 1728×2007 | `/admin/accounts/TAL-204-8812?modal=suspend`                    | ✅ 9.1% (2026-12-12)                                                   |
| 7.1.3b · Account · Suspended                                                        | `8625:992`    | 1728×2007 | `/admin/accounts/TAL-204-8812?state=suspended`                  | ✅ 5.3% (2026-12-12)                                                   |
| 7.1.3c · Account · Reactivate                                                       | `8625:1772`   | 1728×2007 | `/admin/accounts/TAL-204-8812?state=suspended&modal=reactivate` | ✅ 6.9% (2026-12-12)                                                   |
| 7.1.3d · Account · Indefinite suspension needs 2nd approver                         | `8625:2593`   | 1728×2007 | `/admin/accounts/TAL-204-8812?modal=approval`                   | ✅ 52.1% (2026-12-12)                                                  |
| 7.1.4a · Account · Permanently delete (Super Admin)                                 | `8625:3389`   | 1728×2007 | `/admin/accounts/TAL-204-8812?modal=delete&role=super`          | ✅ 8.9% (2026-12-12)                                                   |
| 7.1.5a · Accounts · Merge duplicates                                                | `8625:6980`   | 1728×1244 | `/admin/accounts/merge`                                         | ✅ 45.1% (2026-12-12)                                                  |
| 7.1.5b · Accounts · Merge blocked                                                   | `8625:7534`   | 1728×1244 | `/admin/accounts/merge?modal=blocked`                           | ✅ 9.5% (2026-12-12)                                                   |
| 7.1.5c · Accounts · Merge minors: choose parent link                                | `8666:10792`  | 1728×1244 | `/admin/accounts/merge?view=minors&modal=parent`                | ✅ 7.8% (2026-12-12)                                                   |
| 7.1.6a · Account · Override a field                                                 | `8625:4223`   | 1728×2007 | `/admin/accounts/TAL-204-8812?modal=override`                   | ✅ 14.9% (2026-12-12)                                                  |
| 7.1.6b · Account · Override changes age group                                       | `8625:5291`   | 1728×2007 | `/admin/accounts/TAL-204-8812?view=minor&modal=reclassify`      | ✅ 52.0% (2026-12-12)                                                  |
| 7.2.1a · Moderation · Flag queue                                                    | `8627:8`      | 1728×1244 | `/admin/moderation?role=moderator`                              | ✅ 3.3% (2026-12-12)                                                   |
| 7.2.1b · Moderation · All clear                                                     | `8627:563`    | 1728×1244 | `/admin/moderation?state=empty&role=moderator`                  | ✅ 2.6% (2026-12-12)                                                   |
| 7.2.2a · Moderation · Flag detail                                                   | `8627:1048`   | 1728×1244 | `/admin/moderation/flags/FL-2291?role=moderator`                | ✅ 3.3% (2026-12-12)                                                   |
| 7.2.2b · Moderation · Dismiss flag                                                  | `8627:1561`   | 1728×1244 | `/admin/moderation/flags/FL-2291?role=moderator&modal=dismiss`  | ✅ 4.9% (2026-12-12)                                                   |
| 7.2.2c · Moderation · Remove content and warn                                       | `8627:2113`   | 1728×1244 | `/admin/moderation/flags/FL-2291?role=moderator&modal=remove`   | ✅ 13.3% (2026-12-12)                                                  |
| 7.2.2d · Moderation · Escalate                                                      | `8627:2789`   | 1728×1244 | `/admin/moderation/flags/FL-2291?role=moderator&modal=escalate` | ✅ 4.5% (2026-12-12)                                                   |
| 7.2.2e · Moderation · Claimed by a colleague                                        | `8627:3342`   | 1728×1244 | `/admin/moderation/flags/FL-2291?role=moderator&modal=claimed`  | ✅ 55.2% (2026-12-12)                                                  |
| 7.2.3a · Moderation · Removed content                                               | `8629:3065`   | 1728×1244 | `/admin/moderation/removed`                                     | ✅ 3.3% (2026-12-12)                                                   |
| 7.2.3b · Moderation · Restore content                                               | `8629:3599`   | 1728×1244 | `/admin/moderation/removed?modal=restore`                       | ✅ 55.7% (2026-12-12)                                                  |
| 7.2.3c · Moderation · Government content blocked                                    | `8629:4149`   | 1728×1244 | `/admin/moderation/removed?modal=government`                    | ✅ 55.4% (2026-12-12)                                                  |
| 7.2.4a · Moderation · Community posts                                               | `8629:4697`   | 1728×1244 | `/admin/moderation/posts?role=moderator`                        | ✅ 3.9% (2026-12-12)                                                   |
| 7.2.4b · Moderation · Warn author                                                   | `8629:5302`   | 1728×1244 | `/admin/moderation/posts?role=moderator&modal=warn`             | ✅ 52.3% (2026-12-12)                                                  |
| 7.2.5a · Moderation · New community reviews                                         | `8956:592`    | 1728×1244 | `/admin/moderation/communities?role=moderator`                  | ✅ 4.0% (2026-12-12)                                                   |
| 7.2.5b · Moderation · Review a new community                                        | `8956:1000`   | 1728×1117 | `/admin/moderation/communities?role=moderator&modal=review`     | ✅ 39.0% (2026-12-12)                                                  |
| 7.2.5c · Moderation · Ask for a change                                              | `8956:3610`   | 1728×1117 | `/admin/moderation/communities?role=moderator&modal=ask-change` | ✅ 38.8% (2026-12-12)                                                  |
| 7.3.1a · Reports · Platform health                                                  | `8635:8`      | 1728×1313 | `/admin/reports/health`                                         | ✅ 4.9% (2026-12-12)                                                   |
| 7.3.1b · Reports · Choose a report                                                  | `8635:547`    | 1728×2124 | `/admin/reports?modal=choose`                                   | ✅ 42.8% (2026-12-12)                                                  |
| 7.3.1c · Reports · Large report queued                                              | `8635:1290`   | 1728×2124 | `/admin/reports?modal=building`                                 | ✅ 43.5% (2026-12-12)                                                  |
| 7.3.1d · Reports · Report PDF cover · v1 (superseded by the GTH Report kit version) | `8635:2013`   | 794×1123  | (superseded by the v2 GTH Report kit)                           | —                                                                      |
| 7.3.2a · Reports · External data export request                                     | `8635:2057`   | 1728×1313 | `/admin/reports/health?modal=export&role=super`                 | ✅ 38.4% (2026-12-12)                                                  |
| 7.3.2b · Reports · Identifiable export blocked                                      | `8635:2854`   | 1728×1313 | `/admin/reports/health?modal=blocked&role=super`                | ✅ 51.0% (2026-12-12)                                                  |
| 7.3.2c · Reports · Export ready                                                     | `8636:8199`   | 1728×1313 | `/admin/reports/health?modal=ready&role=super`                  | ✅ 34.6% (2026-12-12)                                                  |
| 7.3.3a · Live ops · Dashboard                                                       | `8635:4005`   | 1728×2124 | `/admin/live-ops?role=senior`                                   | ✅ 11.5% (2026-12-12)                                                  |
| 7.3.3b · Live ops · Anomaly alert                                                   | `8635:4689`   | 1728×2124 | `/admin/live-ops?role=senior&modal=alert`                       | ✅ 54.0% (2026-12-12)                                                  |
| 7.3.3c · Live ops · Not available for your role                                     | `8640:420507` | 1728×1244 | `/admin/live-ops?role=moderator`                                | ✅ 3.2% (2026-12-12)                                                   |
| 7.4.0a · Comms · Sent and scheduled                                                 | `8638:8`      | 1728×1244 | `/admin/comms`                                                  | ✅ 4.6% (2026-12-12)                                                   |
| 7.4.1a · Account · Message user                                                     | `8625:6087`   | 1728×2007 | `/admin/comms/message?account=TAL-204-8812`                     | ✅ 10.9% (2026-12-12)                                                  |
| 7.4.2a · Comms · Bulk notification                                                  | `8638:540`    | 1728×1604 | `/admin/comms/bulk`                                             | ✅ 3.5% (2026-12-12)                                                   |
| 7.4.2b · Comms · Send a test first                                                  | `8638:1150`   | 1728×1604 | `/admin/comms/bulk?modal=test`                                  | ✅ 57.1% (2026-12-12)                                                  |
| 7.4.2c · Comms · Submit for Super Admin approval                                    | `8638:1792`   | 1728×1604 | `/admin/comms/bulk?modal=submit`                                | ✅ 57.2% (2026-12-12)                                                  |
| 7.4.2d · Comms · Type CONFIRM to send                                               | `8638:2410`   | 1728×1604 | `/admin/comms/bulk?modal=confirm`                               | ✅ 55.8% (2026-12-12)                                                  |
| 7.4.2e · Comms · Sending progress                                                   | `8638:3190`   | 1728×1244 | `/admin/comms?modal=sending`                                    | ✅ 40.0% (2026-12-12)                                                  |
| 7.4.3a · Comms · Notification templates                                             | `8638:3946`   | 1728×1269 | `/admin/comms/templates`                                        | ✅ 3.2% (2026-12-12)                                                   |
| 7.4.3b · Comms · Edit template                                                      | `8638:4516`   | 1728×1244 | `/admin/comms/templates?modal=edit`                             | ✅ 42.0% (2026-12-12)                                                  |
| 7.4.3c · Comms · System template warning                                            | `8638:5203`   | 1728×1244 | `/admin/comms/templates?modal=publish`                          | ✅ 55.4% (2026-12-12)                                                  |
| 7.4.3d · Comms · Template version history                                           | `8666:11839`  | 1728×1244 | `/admin/comms/templates?modal=history`                          | ✅ 35.1% (2026-12-12)                                                  |
| 7.5.1a · Staff · Staff accounts                                                     | `8639:8`      | 1728×1425 | `/admin/settings/staff?role=super`                              | ✅ 3.8% (2026-12-12)                                                   |
| 7.5.1b · Staff · Create a staff account                                             | `8639:540`    | 1728×1345 | `/admin/settings/staff?role=super&create=1`                     | ✅ 4.6% (2026-12-12)                                                   |
| 7.5.1c · Staff · Deactivate a staff account                                         | `8639:1034`   | 1728×1244 | `/admin/settings/staff-data?role=super&modal=deactivate`        | ✅ 41.8% (2026-12-12)                                                  |
| 7.5.1d · Staff · Last Super Admin blocked                                           | `8639:1538`   | 1728×1425 | `/admin/settings/staff?role=super&modal=last-super`             | ✅ 55.0% (2026-12-12)                                                  |
| 7.5.1e · Staff · Roles and permissions                                              | `8639:2083`   | 1728×1550 | `/admin/settings/roles?role=super`                              | ✅ 3.4% (2026-12-12)                                                   |
| 7.5.2a · Settings · Feature flags and integrations                                  | `8639:2677`   | 1728×1244 | `/admin/settings?role=super`                                    | ✅ 3.6% (2026-12-12)                                                   |
| 7.5.2b · Settings · Change a setting                                                | `8639:3123`   | 1728×1244 | `/admin/settings?role=super&modal=setting`                      | ✅ 35.0% (2026-12-12)                                                  |
| 7.5.2c · Settings · Feature in use warning                                          | `8639:3855`   | 1728×1244 | `/admin/settings?role=super&modal=in-use`                       | ✅ 55.0% (2026-12-12)                                                  |
| 7.5.3a · Audit · Platform audit log                                                 | `8639:4341`   | 1728×1244 | `/admin/audit-log?role=super`                                   | ✅ 4.5% (2026-12-12)                                                   |
| 7.5.3b · Audit · Event detail                                                       | `8639:4848`   | 1728×1244 | `/admin/audit-log?role=super&modal=event`                       | ✅ 35.1% (2026-12-12)                                                  |
| 7.5.3c · Audit · Export the log                                                     | `8639:5521`   | 1728×1244 | `/admin/audit-log?role=super&modal=export`                      | ✅ 5.2% (2026-12-12)                                                   |
| 7.5.3d · Audit · Senior Admin view (masked)                                         | `8666:11438`  | 1728×1244 | `/admin/audit-log?role=senior`                                  | ✅ 4.6% (2026-12-12)                                                   |
| 7.6.1a · Verification · Queue                                                       | `8632:410855` | 1728×1244 | `/admin/verification`                                           | ✅ 3.9% (2026-12-12)                                                   |
| 7.6.2a · Verification · Review partner KYB                                          | `8631:8`      | 1728×1244 | `/admin/verification/kyb`                                       | ✅ 5.4% (2026-12-12)                                                   |
| 7.6.2b · Verification · Approve partner                                             | `8632:411388` | 1728×1244 | `/admin/verification/kyb?modal=approve`                         | ✅ 5.7% (2026-12-12)                                                   |
| 7.6.2c · Verification · Ask for more info                                           | `8632:412144` | 1728×1244 | `/admin/verification/kyb?modal=info`                            | ✅ 5.6% (2026-12-12)                                                   |
| 7.6.2d · Verification · Reject                                                      | `8632:412926` | 1728×1244 | `/admin/verification/kyb?modal=reject`                          | ✅ 5.5% (2026-12-12)                                                   |
| 7.6.3a · Verification · Review institution accreditation                            | `8634:8`      | 1728×1244 | `/admin/verification/accreditation`                             | ✅ 5.4% (2026-12-12)                                                   |
| 7.6.3b · Verification · Review agency MoU                                           | `8634:936`    | 1728×1244 | `/admin/verification/mou`                                       | ✅ 5.4% (2026-12-12)                                                   |
| 7.6.4a · Data request · DPO review                                                  | `8634:1676`   | 1728×1229 | `/admin/verification/data-request?role=dpo`                     | ✅ 5.4% (2026-12-12)                                                   |
| 7.6.4b · Data request · DPO approve with access window                              | `8634:411960` | 1728×1229 | `/admin/verification/data-request?role=dpo&modal=approve`       | ✅ 5.1% (2026-12-12)                                                   |
| 7.6.4c · Data request · DPO reject                                                  | `8634:3296`   | 1728×1229 | `/admin/verification/data-request?role=dpo&modal=reject`        | ✅ 5.4% (2026-12-12)                                                   |
| 7.6.5a · Verification · Appeal review                                               | `8640:419746` | 1728×1244 | `/admin/verification/appeal?role=super`                         | ✅ 5.4% (2026-12-12)                                                   |
| 7.7.1a · Support · Query queue                                                      | `8666:415975` | 1728×1244 | `/admin/support?role=support`                                   | ✅ 3.9% (2026-12-12)                                                   |
| 7.7.1b · Support · Query detail                                                     | `8666:416513` | 1728×1244 | `/admin/support/SUP-10451`                                      | ✅ 4.0% (2026-12-12)                                                   |
| 7.7.1c · Support · Reply with template                                              | `8666:417042` | 1728×1244 | `/admin/support/SUP-10451?modal=reply`                          | ✅ 5.6% (2026-12-12)                                                   |
| 7.7.1d · Support · Escalate to Senior Admin                                         | `8666:417619` | 1728×1244 | `/admin/support/SUP-10451?modal=escalate`                       | ✅ 14.6% (2026-12-12)                                                  |
| 7.3.1d v2 · Platform health · Cover                                                 | `8916:100`    | 1123×794  | `/admin/report?page=1`                                          | ✅ 17.3% (2026-12-12)                                                  |
| 7.3.1 v2 · Platform health · Contents                                               | `8916:119`    | 1123×794  | `/admin/report`                                                 | ✅ 5.2% (2026-12-12)                                                   |
| 7.3.1 v2 · Platform health · Section opener                                         | `8916:148`    | 1123×794  | `/admin/report`                                                 | ✅ 16.3% (2026-12-12)                                                  |
| 7.3.1 v2 · Platform health · Growth by region                                       | `8916:161`    | 1123×794  | `/admin/report`                                                 | ✅ 16.5% (2026-12-12)                                                  |
| 7.3.1 v2 · Platform health · Trust and safety                                       | `8916:291`    | 1123×794  | `/admin/report`                                                 | ✅ 12.0% (2026-12-12)                                                  |
| 7.3.1 v2 · Platform health · Talent funnel                                          | `8916:357`    | 1123×794  | `/admin/report`                                                 | ✅ 7.1% (2026-12-12)                                                   |
| 7.3.1 v2 · Platform health · Quarter highlights                                     | `8916:405`    | 1123×794  | `/admin/report`                                                 | ✅ 21.9% (2026-12-12)                                                  |
| 7.3.1 v2 · Platform health · How we count                                           | `8916:456`    | 1123×794  | `/admin/report`                                                 | ✅ 6.9% (2026-12-12)                                                   |

## 7.8 Site copy, Product names, Media library (added 2026-11-04)

Source: Government file `iErYj7O3ft6WAG2FBT6aEw`, canvas node `8520:12`, new section **7.8** (92 new frames; version history shows 7.8 was the designer's only recent work: versions 28 Oct 14:11/14:17, 1 Nov 16:01/16:32). `🔗 EXTERNAL`. Four existing screens were also corrected (sign-in form, support data, Live Ops restricted view, nav). `✅ VERIFIED` against current source and pixel comparison (frame diffs below).

**Note, correcting the older text above:** the back office now uses real data pages (`services/admin.api.js`, real staff session, role from the account). The Site copy area is the only mock-only part and takes a mock role override `?role=editor|super|senior|support|moderator|dpo` (`useAdminSession.mockCopyRole`). Do not revert the real-data pages.

### Architecture

- `siteCopy/siteCopyScreens.js`: screen registry via `import.meta.glob('./screens/*.jsx')`; each screen exports `COPY_SCREENS` entries `{id, area, priority, match(ctx), Component}`; `AdminCopyArea.jsx` wraps `AdminFrame`. The URL contract is in that file's header.
- Mock server: `useCopyKv.js` (sessionStorage `gth:copy:<key>`). Canonical shapes: drafts `{[sectionId]:{fields:{[key]:{draft}},savedAt}}`, published flat `{[sectionId]:{[key]:text}}`, history array oldest first.
- Folders under `siteCopy/`: home, browse, editor, publish, preview, history, names, sync, media, fields, fieldsHost, roles, screens. Assets: `src/assets/admin/site-copy/`.
- Entry: `pages/admin/AdminHomeEntry.jsx` (Content Editor home). New nav: `adminNav.js` (`COPY_NAV`, `navForRole`).

### Live mode: Site copy and Product names on the backend (2026-11-04)

With a real staff session and no `?role=` override, the Site copy and Product names screens run on the backend (`/api/admin/copy`, srt-backend `platformCopy`). `?role=…` and frame URLs (`?f=`) keep the mock data. Kill switch: `VITE_SITE_COPY_LIVE=off`.

- `siteCopy/live/copyLive.js` fills the same `useCopyKv` keys from the backend and sends each change back: editor drafts → `PUT /blocks/:key/draft`, publish / discard dialogs → `POST /blocks/:key/publish|discard`, history → `GET /blocks/:key/history`, restore → `POST /blocks/:key/restore`, names → `/terms`. The screens did not change shape.
- `live/copyFormat.js`: ids `public.home.how-it-works` ↔ keys `public.home.howItWorks`, field keys `primary_cta` ↔ paths `primaryCta`; rich text HTML ↔ the backend's restricted Markdown (`**bold**`, `_italic_`, `- ` / `1. ` lines, `[label](url)`, name tokens `{assistant}`, `{assistant.short}`).
- `live/copyManifest.js`: the editable sections, built from the screens' own definitions. When a super admin opens the area and the backend lacks sections, it registers them (`POST /manifest`, never retires anything).
- Versions: the screens call the original text version 1, so a screen version is the backend version + 1. Restoring version 1 saves every field back to the original and publishes.
- Product names: the backend publishes every saved name draft together; "Send back" saves the live forms again (clears the draft).
- In live mode the browse list ignores the drawn "edited" statuses and seeded draft counts.
- Not live yet: Media library (needs media storage credentials to test uploads), Settings → Roles / Staff (still mock), the portal tiles' page / edited counts, the editor Pages card statuses.

### URLs (all with `?role=editor` unless noted)

`/admin` (home, `&tour=1`), `/admin?role=super&copy=1`, `/admin/site-copy` (`portal=`, `find=`, `filter=`, `view=after-release|changed|removed`, `state=loading|error`), `/admin/site-copy/section/:id` (+ `/preview`, `/history`, `?modal=`), `/admin/site-copy/publish-demo`, `/admin/site-copy/fields-demo`, `/admin/product-names[/:id]` (`role=super`), `/admin/media[/:id]`, `/admin/site-copy/settings/{roles,staff-create,staff-list}`.

### Verification (2026-11-04)

- Frame diffs against Figma (framecmp): all 92 frames 1.5–8.2% except media-library 7.8.9 frames up to 10.8% (image-heavy). `✅ VERIFIED`.
- Responsive audit at 320/390/1024/1440 over 104 routes: clean after fixes (generated-content labels, wrapped button rows, toast inside viewport, image row wraps, reset popover right-aligned). Cold-load "blank page (len 40)" flags on the first route of a run are a lazy-route flake, not a screen bug. `🔶 LIKELY`.
- Cross-screen flow (edit, preview, browse, home count, publish, history, product-name rename): 19/19.
- eslint clean, `npm run build` passes.

### Known gaps and assumptions

- ⚠️ ASSUMPTION: ImageField/VideoField (7.8.10) are mounted only in `fields-demo`, not inside the section editor (frames 2a vs 10a differ).
- ⚠️ ASSUMPTION: persona for frames 2k/2l (Kofi Mensah, 40 %, "Staff handbook") is not wired to a URL variant.
- Top bar shows "Ama O." where Figma draws "Nana A." (Figma inconsistency). Super Admin nav also shows "Observability" (real build, not in Figma).
- Settings → Roles/Staff 7.8.7 are mock pages; real pages need add-only lines plus a backend Content Editor role (decision pending).
- AgencyDialog uses 16px gutters vs 12px drawn; Ask Buddy FAB y offset differs slightly.

## Inspection pass (phase 10, 2026-11-22)

- Figma prototype links in the Government file admin frames carry `NAVIGATE` reactions with `destinationId: null` (sign-in, staff home quick actions, work rows, nav items): the designer left them unlinked, so destinations come from the app. `✅ VERIFIED` (REST node JSON of 7.0.1a and 7.0.2a).
- Sign-in "Ask your Super Admin" now opens a notice `/admin/sign-in?state=setup` (copy built from the card text and the locked notice; ⚠️ ASSUMPTION, not drawn). `✅ VERIFIED`
- `AdminConfirmDialog` no longer draws an empty white secondary button when no `secondary` label is passed (the sign-in notices showed one). `✅ VERIFIED`
- Sign-in "Trust this device for 12 hours" no longer forced onto two lines (Figma draws one line). `✅ VERIFIED`
- Sidebar "Open handbook" / "Open guide" opens the Help panel (`?modal=help`, and closes the phone drawer) instead of doing nothing (⚠️ ASSUMPTION: the handbook is an internal site). `✅ VERIFIED`
- Settings nav card is one component, `settings/AdminSettingsNav.jsx`, used by the real `AdminSettingsShell` and the 7.8 `SettingsMockShell`. The mock nav's seven non-mock items now open the real Settings screens of the same name (Notification templates → `/admin/comms/templates`), and its Log out ends the session like the real one. `✅ VERIFIED`
- Kept as decided before: the locked / expired notices have one "Close" (Figma's red "Contact a Super Admin" / "Ask for a new link" have nowhere to go) and their body copy follows the real backend causes, not the Figma text. `🔶 LIKELY` acceptable.
- The real-data pages were only checked with a fake staff session and stubbed empty API answers; they need a signed-in pass with real data (see the phase report). `❓ NEEDS-CLARIFICATION`

## Build queue pass (2026-11-30, "misc" slice)

- **Ask your Super Admin** → public `/admin/help/set-up` (how a staff account is created, a copyable message). **Staff handbook** → `/admin/handbook` (rail card and collapsed-rail link): who can do what, everything is logged, minors, where things are, when stuck (WhatsApp hand-off). Short quick reference built from rules the admin screens already state; the role guides stay outside the app. ⚠️ ASSUMPTION.

## Real-backend pass (2026-12-20, real Super Admin on the local backend)

- ✅ VERIFIED: sign-in, home, accounts, moderation, verification queue, reports, live ops, observability, comms, support, billing, AI usage, site copy, product names, handbook load with 2xx answers at 1440 and 375. The only failing calls in 31 routes x 2 widths (about 640 button clicks) are the 2-step ones below.
- ✅ VERIFIED: staff without 2-step get 403 `TWO_STEP_REQUIRED_FOR_AREA` on /admin/staff, /admin/audit/search, /admin/config, /security/mfa/staff-resets. After merging main (2026-12-20) `AdminLoadNotice` shows the partner's "Set up 2-step verification to use this" card (status `TWO_STEP_AREA` from `useAdminData`) with Set up now; any other 403 with a 2-step message still gets our "2-step verification needed" notice and link.
- ✅ VERIFIED: Settings > Organisations > "Institution accreditation to review" lists schools (status, document counts), opens the approved E2E Test College with its 7 documents, "View file" fetches the base64 file. The count header only counts schools "under-review" (0 now); approved ones show an "Open" button. Not exercised: Verify / Ask for more info / Reject per document and "Record the decision" (writes, email the school). There is no admin API for a school's student data mode.
- ✅ VERIFIED: home stats strip no longer overflows at 375.
- 🔶 LIKELY: Staff accounts, Audit log, Platform config content is correct but unchecked against real data until a 2-step-enrolled staff account exists.
- ASSUMPTION markers settled: "no real auth" (real staff session), "no backend Content Editor role" (content_editor exists), account detail "frontend only" (real GET /admin/accounts). Markers about things Figma does not draw were kept.
- Owner decisions unchanged: work-queue checkboxes stay as drawn; Fields demo needs nothing; Ask Buddy is the staff Career Buddy for the backend dev.

## Figma re-check after the merge of main (2026-12-23)

Every admin frame was put beside its export and looked at. Verdict and note per frame: `D:/talenthub-figma/aap/frames.json`.

- **Undone or broken by the merge, fixed:** `/admin/moderation/communities` crashed; the drawn Site copy editor states (`?f=2a…2n`) showed the live landing text instead of the drawn fields (`resolveSection(…, { drawn })`).
- **Page background:** list, record and settings pages are flat #f8f8f4 with the grid; homes, flag detail, merge, reports, live ops, comms and support detail are white with glows. `backdropFor()` in `adminNav.js` decides; `DashboardPageBackground` got the opt-in `variant="plain"`.
- **Live ops:** no sideways scroll, thousands separators, wider bar values (`BarRow` `valueWidth="wide"`, opt-in).
- **Support:** 10 % green borders, Reply and Escalate dialogs rebuilt to the drawing.
- **Site copy:** dashed preview outlines, growing text box for long fields, rename confirm keeps the short name.
- **Platform health "Download PDF"** is drawn again and visibly unavailable: the reporting service cannot make a PDF.
- **Kept on purpose:** no backend queue for accreditation (Settings › Organisations), MoU, DPO data requests or appeals under Verification; no external export, test send, scheduling or template history; dialogs carry the fields the backend takes.
- ❓ NEEDS-CLARIFICATION: phone Site copy frames `11023:111619`, `11023:111677`, `11023:111720` draw a read-only checking view; ours is the full editor made responsive.
- Tests: `tests/e2e/admin-agency-figma.spec.js` (mocked, `helpers/staffMock.js`).
