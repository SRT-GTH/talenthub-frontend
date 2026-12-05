# Onboarding redesign — recruiter flow + talent/entry corrections (2026-10-16)

> Source: Figma page `7356:96249` "onboarding screens - Recruiter" (10 recruiter sections, 38 frames) and the `8027:*` frames (role selection, login, tutorial, talent 18+ onboarding, personal, contact, address, education, review, success). File key `Bin8roWL8sloyc36IgFMuT`. Status: **BUILT, frontend-only mock** — nothing is wired to an API. Several items are open — see [Open items](#open-items--decisions-pending).

## Owner rules for this work `✅ VERIFIED` (owner, 2026-10-16)

1. **100% Figma match**, smallest frames included, all states. Text verbatim from `characters` (Figma typos stay unless the app had already corrected the same string — those are listed in the notes below).
2. **ALL icons and images are taken straight from Figma, nothing remade.** Export with the REST API (`/v1/images` svg/png) — never hand-draw, never initials tiles. _This supersedes the older "hand-craft small icons" rule._ Exceptions only where Figma has no exportable node (listed below).
3. **No page-level horizontal scroll at any size**; rows that overflow use `ScrollChevronRow` (no visible scrollbar, chevrons only when there is overflow in that direction).
4. The **parent flow's right panel is the responsiveness reference**; talent panels were corrected to it.
5. Headlines are **Bricolage Grotesque 600** (`font-heading`). Resolve `characterStyleOverrides` first: some nodes say `fontSize: 64` but render **54px**. Verified: at default font axes the 54px headlines match Figma to 1px.
6. Colours Figma-exact (no contrast recolouring). Frontend only: mock flows, `setSection` state, no API.

## Routes `✅ VERIFIED`

| Route                                       | Page                              | Figma                                  | Notes                                                                                           |
| ------------------------------------------- | --------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `/get-started`                              | `pages/GetStartedPage.jsx`        | `8027:200428…` / `7374:904,1147`       | per-role benefits + CTA + loader copy; radio group; recruiter → `/onboarding/recruiter/profile` |
| `/onboarding/recruiter`                     | redirect → `profile`              |                                        |                                                                                                 |
| `/onboarding/recruiter/profile`             | `RecruiterProfilePage`            | R01 `7374:1391…2251` + R02 `2524…3466` | R01 form + OTP modal + verified modal in ONE page (stage machine)                               |
| `/onboarding/recruiter/type`                | `RecruiterTypePage`               | R03 `3747/3962/4177`                   | Freelance skips organisation → plan                                                             |
| `/onboarding/recruiter/organisation`        | `RecruiterOrganisationPage`       | R04 `4393…5519`                        | combobox search, fuzzy, not found, selected, "Request sent" modal                               |
| `/onboarding/recruiter/organisation/create` | `RecruiterCreateOrganisationPage` | R04b `5818…6478`                       | "Organisation created" (Primary Admin) modal                                                    |
| `/onboarding/recruiter/plan`                | `RecruiterPlanPage`               | R05 `6764/7012/7258`                   | no panel; Free → preferences, paid → payment                                                    |
| `/onboarding/recruiter/payment`             | `RecruiterPaymentPage`            | R06 `7507…8715`                        | card + Mobile Money; UI only                                                                    |
| `/onboarding/recruiter/preferences`         | `RecruiterPreferencesPage`        | R07 `9004/9278/9556`                   |                                                                                                 |
| `/onboarding/recruiter/review`              | `RecruiterReviewPage`             | R08 `9838/10128`                       | no panel                                                                                        |
| `/onboarding/recruiter/done`                | `RecruiterDonePage`               | R09 `10419/10565/10711`                | 3 variants; `?variant=pending\|admin\|active` demo override                                     |
| `/onboarding/talent/done`                   | `OnboardingDonePage`              | `8027:213532`, `213887`                | NEW; Review's final CTA now navigates here (was `/login`)                                       |

All recruiter routes live under `TalentOnboardingLayout` inside `OnboardingProvider` + `RecruiterOnboardingProvider`. **No route guards** (DemoNavigator + deep links must open any step). `MainLayout` treats `/onboarding/recruiter` as a **fixed-shell** path (viewport-locked, only the left column scrolls) — without that the panel did not shrink on short screens.

DemoNavigator: new **recruiter** flow tab (Role → Profile+OTP → Type → Organisation → Create org → Plan → Payment → Preferences → Review → Done) and a talent **Done** step.

## Recruiter flow architecture

- Steps/percent: `components/shared/recruiterOnboardingSteps.js`. Figma fixes the percent per screen (**20 / 32 / 45 / 45 / 56 / 67 / 78 / 90**), so it is passed to `OnboardingHeader` explicitly. Verify (OTP) is a modal over Profile (header shows Verify 32% while open).
- Shell: `components/sections/recruiterOnboarding/RecruiterOnboardingShell.jsx` (`routeKey`, `panel`, `hideHeader`).
- State (mock): `providers/RecruiterOnboardingProvider.jsx` → `useRecruiterOnboarding()` → `{ data, setSection(key, patch), reset }`. Slices: `profile {fullName,email,phone,passwordSet,verified}`, `recruiterType 'dedicated'|'freelance'`, `organisation {mode:'existing'|'new', id, name, affiliation:'pending'|'admin'}`, `plan {tier,billing}`, `payment {method,status,brand,last4}`, `preferences {scope,experience,industries}`. **Passwords and full card numbers are never stored.**
- API seams (Promise-returning, swap bodies at integration): `profile/profileApi.js` (`checkEmailAvailable`, `submitProfile`, `verifyOtp`, `resendOtp`), `organisation/organisationData.js` (`searchOrganisations`, `requestAffiliation`, `createOrganisation`), `billing/paymentApi.js` (`createPayment`, `pollMomoApproval`), preferences/review/done fake timers inside the pages.
- Folders: `components/sections/recruiterOnboarding/{profile,organisation,billing,closing}/`.

### Demo triggers

| Trigger                                                     | Effect                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| email `taken@example.com`                                   | "already registered" error                                                                              |
| OTP `123456`                                                | verifies; anything else = wrong code (attempts 3→0; at 0/expiry cells lock, Resend resets — assumption) |
| card number ending `0002`                                   | payment declined                                                                                        |
| Mobile Money any 9-digit number                             | awaiting dialog (2:00 countdown) auto-approves after ~5 s                                               |
| `/onboarding/recruiter/done?variant=pending\|admin\|active` | forces the Done variant                                                                                 |

## Shared right panel (responsiveness contract) `✅ VERIFIED`

`components/shared/OnboardingPanel.jsx` — extracted from the parent panel. Photo cards = **% of panel width + aspect-ratio**; overlays = **% of the panel on both axes**; the aside is a container (`cqw` units inside). Additive props: `bgColor`, `ellipseColor` / `ellipseTopRightColor` / `ellipseBottomLeftColor`, `variant 'default'|'simple'`, `photoCards`, `overlayContent`, `centerContent`, `showWatchTutorial`, `tutorialAriaLabel`, `onWatchTutorial`, plus geometry props (`refAspect`, `ellipseAlpha`, `ellipseBlur*`, `showBgLines`, `showBlElement`, `gridStyle`, `tutorialShowLabel`, `tutorialPlacement`) and `PhotoCard` (`borderWidth`, `borderRadius`, `boxShadow`, `borderOverlay`, `cornerEllipseInside`, `cornerEllipseStyle`). On short panels the cards+overlays layer scales down about its top-centre (ResizeObserver; identity when the panel is ≥ ~91% of reference height). The aside is no longer `aria-hidden` on desktop (the Watch Tutorial button was focusable inside a hidden subtree); decorative layers are wrapped in their own `aria-hidden`. Parent look verified **pixel-identical** at 1728×1117 and 1440×900.

Wrappers: `ParentLoginRightPanel` (gold `#967014`, unchanged behaviour), `talentAuth/TalentOnboardingPanel` (green `#387440`, amber TR + coral BL ellipses), `recruiterOnboarding/RecruiterOnboardingPanel` (variants below).

`RecruiterOnboardingPanel variant`: `profile` (default; OTP chip) · `affiliation` (R04 `5519`: "Fuzzy match on") · `orgCreated` (R04b `6478`: "You become Primary Admin") · `paystack` (R06 `8437`, `8715`: "Secured by Paystack"). Geometry is identical in every frame; only text differs. Pages wire it: Organisation (modal open → `affiliation`), Create (modal open → `orgCreated`), Payment (awaiting/success → `paystack`). Figma panel = frame `7991:60605` 739×916.

Talent Welcome/DOB/Personal panels use an **aspect-locked, letter-boxed stage** (`talentAuth/TalentPanelParts.jsx`: `PanelStage`, `StageCard`, …, 739×916 / welcome 739×976) with every size in `cqw` of the stage — chosen over the plain `photoCards` layer because % of a short panel still lets cards overlap. Contact/Address/Education share `TalentContactPanelContent` (`TALENT_CONTACT_PHOTO_CARDS` + `TalentContactOverlay`); Login uses `TalentLoginPanelContent`. The old `OnboardingRightPanel` is now **unused** (delete candidate; it carries the one pre-existing lint warning).

## Other shared changes

| Change                                                                                                                                                                                                                                                                                                                                                                                                                                                      | File                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `ScrollChevronRow` (hidden scrollbar + left/right chevrons only on overflow; centres the current item)                                                                                                                                                                                                                                                                                                                                                      | `components/ui/ScrollChevronRow.jsx`; used by `OnboardingHeader`, `ParentOnboardingBreadcrumb`, `InstitutionOnboardingBreadcrumb` |
| `font-heading` (Bricolage Grotesque) / `font-ui` (Instrument Sans) tokens; fonts loaded globally                                                                                                                                                                                                                                                                                                                                                            | `src/index.css`, `index.html`                                                                                                     |
| `Card` prop `headlineVariant='display'\|'heading'` (heading = Bricolage 600 21/26.25); used by GetStarted + RecruiterType; HomePage unchanged                                                                                                                                                                                                                                                                                                               | `components/ui/Card.jsx`                                                                                                          |
| `OnboardingHeader` breadcrumb now matches Figma (`7374:1506` recruiter, `8027:206205` talent): every step has a Figma-exported check-circle (green = done + current, grey = upcoming), solid triangle separators (24px), 12px icon-to-label gap. New prop `completedTone` (`'muted'` default = talent: done labels grey `#babab7`; `'brand'` = recruiter: done labels green). Assets: `src/assets/onboarding-header/{check-green,check-grey,separator}.svg` | `components/shared/OnboardingHeader.jsx`, `RecruiterOnboardingShell.jsx`                                                          |
| `Field` message row gets `id={htmlFor}-msg` (the target of controls' `aria-describedby`); required `*` is now `font-ui` `#2E8B57`                                                                                                                                                                                                                                                                                                                           | `components/ui/form/Field.jsx`                                                                                                    |
| `AUTH_ROUTES.recruiter`, `getAuthRole` → `'recruiter'`                                                                                                                                                                                                                                                                                                                                                                                                      | `constants/authRoutes.js`                                                                                                         |
| Responsive gate: recruiter routes added; `--heights=560` short-screen option                                                                                                                                                                                                                                                                                                                                                                                | `tests/e2e/helpers/responsive.js`, `scripts/responsive-audit.mjs`                                                                 |

Responsive gate usage: `node scripts/responsive-audit.mjs --only=<route fragment>` (320/375/768/1024/1440) and `node scripts/responsive-audit.mjs --widths=1280,1024 --heights=560 --only=<fragment>` (needs the dev server on `:5199`; `PW_CHROMIUM_PATH`). It fails on any page-level horizontal scroll or element past the right edge.

## Assets (all Figma exports) `✅ VERIFIED`

Folders: `src/assets/recruiter-onboarding/{panel,profile,organisation,billing,closing}/`, `src/assets/entry/`, `src/assets/talent-onboarding/`, new panel photos `src/assets/hero/talent-*-panel-*.webp` + `talent-panel-fig-photo-*.webp`, `src/assets/recruiter-onboarding/recruiter-panel-photo-*.webp`. Each notes file lists icon → node id → file; the key ones:

- Role cards (default + selected): `entry/role-{student,parent,recruiter}-{default,selected}.svg` (Figma exports include the 62px tile; student stays grey when selected, as in Figma).
- Organisation logos (png @3x): nodes `7374:4811, 4818, 4825, 5052`. Payment logos: `7377:7172, 7173, 7175`.
- Single-colour icons are rendered as CSS masks so one Figma shape takes the state colour.
- Export helpers (not in repo): REST `GET /v1/images/{key}?ids=…&format=svg|png&scale=…`; raw bitmaps behind photo fills via `GET /v1/files/{key}/images` (imageRef).

**Not exportable / not from Figma** (no node, `visible:false`, or API returns no image): spinner (no vector node; processing = disabled CTA + `aria-busy` + sr-only text), Review checkbox tick, contact lockout modal pencil/alert, education error callout icons, login auth-error alert (node `2388:19397` → NO IMAGE; toast frame `2849:55870` not in our frames), welcome toast check/X (`8027:202240/202248` hidden — identical components reused from visible nodes), "Almost there." star (frame `8027:204256` is ONE bitmap → pixel crops). Shared-kit icons still in `assets.jsx` (user/lock/card/alert/arrow, Summary\*) belong to the form kit.

## Figma node map (frames → implementation)

**Recruiter** (`7374:*`): see the Routes table above (frame ranges per page; states are interaction states of ONE page, not separate routes).

**8027 frames**
| Frames | Implemented in |
| --- | --- |
| roles `200428/201634/201877/201147/201390/200903/200660` | `GetStartedPage` (selection states + per-role loader) |
| `202121` "toast message-3seconds" | **not a toast** — the talent Welcome screen ("Welcome. Here's what happens next.") → `OnboardingWelcomePage` (toast `visible:false` in Figma; shown 3 s) |
| `202348/202575` role flow/loader, `202802…203626` DOB, `203832/204038` loading, `204256` interstitial, `204258` minor | `OnboardingWelcomePage`, `OnboardingDobPage` (+ "Almost there." overlay for minors) |
| personal `204466…205770` | `OnboardingPersonalInfoPage` |
| contact `206090…207566` | `OnboardingContactPage` |
| address `209062,208849,208636,209325,208423` | `OnboardingAddressPage` |
| education `209541,209997,210208,209752,210419` | `OnboardingEducationPage` |
| review `210690…213119,211051,211501,211943` | `OnboardingReviewPage` (Review CTA copy now "Complete Registration") |
| success `213532,213647,213887` | `OnboardingDonePage` (`213647` is the Review frame) |
| login `214133/214479/214691/214903` | `LoginPage` (API wiring untouched) |
| tutorial `207819` (video view), `208116` (4-step walkthrough) | `shared/RoleTutorialModal.jsx` + `shared/roleTutorials.js` (one dialog, a config per role: talent, parent, recruiter, institution, roleSelect, agency); `talentAuth/LoginTutorialModal.jsx` and `parentLogin/ParentTutorialModal.jsx` are thin wrappers. One flow: Watch Tutorial → video view; **Got It** or the play circle → step 1; Next → last step, whose button reads **Done** and closes. ⚠️ ASSUMPTION (Figma has no connectors). Recruiter / institution / role-selection copy is ⚠️ ASSUMPTION (not drawn); agency config exists but its button stays hidden (hidden in Figma). Role-selection screen `/get-started` has a Watch Tutorial button (not designed, ⚠️ ASSUMPTION) |

## Behaviour notes / assumptions (read before changing)

- **Talent flow stays API-wired.** Only presentation changed; e2e specs `onboarding-adult/minor` now expect `/onboarding/talent/done` after activation and the helper clicks "Complete Registration" (`tests/e2e/helpers/onboarding.js`). The e2e suite needs the staging API and was **not run** here.
- Talent Review keeps its Terms/Privacy **links** (they open the real student legal modals the e2e clicks through). The recruiter Review keeps them **plain text** exactly as Figma shows (owner has no recruiter legal copy).
- Header percent: talent 8027 frames show **78%** everywhere (passed as `percent={78}`); the bar fill in Figma is ~55%, the label is 78.
- Panel photos: new Figma photos (talent DOB/Personal/Welcome/Contact/Address/Education + recruiter) — recruiter ones are de-rotated 3× exports of the Figma image frames (dot pattern baked in).
- Done (recruiter): default active+Professional; admin new-org default tier Free; CTA → `/recruiter/home`; card links → job-postings / talent-search / home (no settings route exists).
- Payment: only `{method,status,brand,last4}` leave the page; PAN/CVV live in component state and are cleared on success. `createPayment` is the integration seam for a hosted provider (Figma mentions Paystack).
- Preferences: the CTA is **not** `disabled` (so it stays focusable); it uses `aria-disabled` + the pinned grey state; submitting without a scope shows Figma's error frame `9556`.
- Copy typos kept as Figma (recruiter): "Hub,Kwame." (no space), missing em dashes ("organisation you approve", Done banners), "Pending approval : post…". Em-dash versions used on plan/payment where noted in the agents' notes.

## Decisions made (owner, 2026-10-16)

- **Education CTA stays "Continue"** (production-standard; Figma's "Your Education Level" reads as a placeholder; e2e relies on `/^continue/`).
- **Review CTA** reads "Complete Registration", its loading label is **"One Sec"**; the Terms Accepted modal CTA is **"I'm Ready"** (Figma "Im Ready" typo corrected); e2e helpers/specs updated to match. After activation the flow goes to `/onboarding/talent/done`.
- **Old `OnboardingRightPanel` deleted** (kept recoverable: `git show 49c3192:src/components/shared/OnboardingRightPanel.jsx`, plus a copy and a note in the assistant memory folder).
- **Visual baselines refreshed locally** (86 onboarding, 2 get-started, 4 login). They live in `tests/e2e/.visual-baseline`, which is **git-ignored and machine-specific**, so teammates/CI generate their own. Before the refresh the parent flow still matched 30/32 (the 2 misses, `/onboarding/parent-invited`, are the earlier API wiring now showing "This link is incomplete" without a token) - the parent panel is unchanged.
- Shared form kit got **opt-in** props only: `VerificationCode` (`cellGap`, `emptyPlaceholder`), `Field` (`forceAsterisk`, `asteriskClassName`), `TextInput`/`Select` forward them and `Select` forwards `labelTrailing(ClassName)`, `helperIcon`, `helperIconClassName`, `helperTextClassName`. Parent, institution and recruiter gates re-run green afterwards.
- Shared legal modals restyled to Figma `8027:211051` (Terms), `211501` (Privacy), `211943` (Data Processing Consent), `213119` (Terms Accepted): `LegalModalShell` has a real focus trap, `bannerIcon` prop and `blueSoft`/`green` callout variants. Institution Activate uses its own `LegalDocModal`/`TermsAcceptedModal` and is unaffected.
- Address placeholder is Figma's "Eg. Near amasaman" for both Community and Landmark; the e2e helper uses `.first()/.last()`.

## Still open

1. **Not in Figma / not reachable** - OTP attempts 2-3, expired and lockout modals have **no Figma frame** (contact.json has only three modal frames); left as built. Figma's address error frame `8027:209325` is a designer mock (placeholder words) so the app's own error state stays. Talent Score strip on Review is not rendered (the app has no score before activation); Ghana Card "Verified" badge, "Phone & WhatsApp" and the nationality flag need data the app does not hold; the avatar fallback stays `UserIcon` (Figma's upload-icon node is hidden).
2. **Education recorded** modal: Figma also lists Curriculum; the app does not collect it.
3. **Login tutorial steps 2-4** have empty text layers in Figma (chapter text reused). Watch Tutorial in the login panel is `visible:false` in Figma but kept (only trigger).
4. **Unverified**: the e2e suite (needs the staging API) was **not run**; talent submit flows and the "Almost there." interstitial run only after a staging call; mobile layouts for every new screen are derived (no Figma mobile frames); institution Activate modals were not screenshot-checked after the shared-modal restyle (they do not use the shared ones).
5. **Org logos**: organisations without a logo file fall back to an initials tile; MTN Foundation / MoMo have no admin/plan in Figma (derived copy "the Primary Admin").
6. **PhotoCard** clipped in-card corner ellipse (`cornerEllipseInside`) exists but no panel uses it.
7. **Security**: `.mcp.json` in this repo contains a committed Figma token (pushed to origin) - revoke it and read the token from an env var; never put the PAT in a tracked file.
8. **Machine**: the C: drive was 100% full during this work (~300 MB free at the end) - free space before builds/e2e.

## Figma frames by URL (2026-11-05, canvas "Recruiter - Onboarding Screens" `7356:96249`, R00–R09)

The same frames as above were re-checked against the Recruiter file (41 frames). Every state now opens by URL through an initial-value seed (`src/utils/frameSeed.js`; a page opened without the key behaves exactly as before). Mock data only, no route guards. Pixel diff is the whole-frame difference at 0.5x (`framecmp.mjs`); 3–9 % is typical (heading height, panel photo edges, font metrics).

| Frames (Figma id)                                                                                 | URL                                                                                           | Diff %                            |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------- |
| R00 role selected / loader (`7374:904`, `1147`)                                                   | `/get-started?role=recruiter` · `&state=loading`                                              | 4.7 / 4.7                         |
| R01 default / active / filled / error / loader (`1391 1606 1821 2036 2251`)                       | `/onboarding/recruiter/profile` · `?state=active` · `filled` · `error` · `loader`             | 6.0 / 6.1 / 6.2 / 6.7 / 3.4       |
| R02 enter / wrong / entered / verified (`2524 2837 3149 3466`)                                    | `…/profile?state=otp` · `otp-wrong` · `otp-entered` · `verified`                              | 3.7 / 3.8 / 4.5 / 3.8             |
| R03 none / dedicated / freelance (`3747 3962 4177`)                                               | `…/type` · `?state=dedicated` · `freelance`                                                   | 7.0 / 8.5 / 8.5                   |
| R04 default / results / fuzzy / selected / not found / sent (`4393 4607 4844 5070 5302 5519`)     | `…/organisation` · `?state=results` · `fuzzy` · `selected` · `notfound` · `sent`              | 6.7 / 6.7 / 9.0 / 9.2 / 8.8 / 5.4 |
| R04b default / filled / error / created (`5818 6038 6258 6478`)                                   | `…/organisation/create` · `?state=filled` · `error` · `created`                               | 6.3 / 8.4 / 7.0 / 7.1             |
| R05 free / professional / enterprise (`6764 7012 7258`)                                           | `…/plan?state=free` · `professional` · `enterprise`                                           | 9.5 / 9.3 / 9.4                   |
| R06 card / filled / declined / MoMo filled / awaiting / success (`7507 7738 7969 8197 8437 8715`) | `…/payment` · `?state=card-filled` · `declined` · `momo-filled` · `momo-awaiting` · `success` | 6.4 / 7.4 / 6.1 / 7.9 / 6.0 / 6.1 |
| R07 default / filled / error (`9004 9278 9556`)                                                   | `…/preferences` · `?state=filled` · `error`                                                   | 6.0 / 6.7 / 6.3                   |
| R08 not accepted / accepted (`9838 10128`)                                                        | `…/review` · `?state=accepted`                                                                | 3.7 / 5.0                         |
| R09 active / pending / admin (`10419 10565 10711`)                                                | `…/done?variant=active` · `pending` · `admin`                                                 | 4.6 / 4.6 / 4.8                   |

Changes made: the seeds above (profile, OTP modal `seed` prop, type, organisation, create, plan, payment, preferences, review, get-started); `organisationData.mockSearchOrganisations` (used only on a seeded page, so the results / fuzzy / not-found frames render without the API or a token; unseeded pages still call the API); the organisation request-sent and create-created modals' scrim is now Figma's `#1C2A21` at 70 % (was black 30 %, 21 % diff); panel card falls back to the Figma sample name; **SF Pro Rounded** (bundled, `GTH Parent Rounded`) is switched on for the recruiter screens through `useScopedRoundedFont('data-recruiter-ui')` in `RecruiterOnboardingShell`, on `/get-started` while Recruiter is selected, and on the recruiter dashboard. Bricolage Grotesque and Instrument Sans were already loaded. `tests/e2e/recruiter-onboarding-frames.spec.js` (7).

Not changed on purpose / for the owner: the verification modals say "your email" and "We'll confirm your phone number by SMS later" (the backend wiring, commit `09333d8`, verifies email only) while Figma says "your contact details" / "Your phone and email have been confirmed"; the role page in R00 draws a footer (Made in Ghana, "+246 partner companies", About / Privacy / Contact) and the tags "STUDENT/GRADUATE" / "COMPANY/RECRUITER" that the shared `/get-started` page does not have (it is shared with the talent and parent roles); Figma's typos ("Hub,Kwame.", missing em dashes, "Im Hiring…") stay as the earlier session decided; renewal dates are computed from today, not Figma's "12 Nov 2026"; the OTP / MoMo countdowns tick, Figma freezes them. Search, request affiliation, create organisation, plan, payment and preferences on an UNSEEDED page still call the staging API (the brief says mock data: that wiring was added on 2026-10-18 and was left alone).
