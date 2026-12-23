# Missing designs: for the designer

Only **new screens and new features** that nothing in Figma can stand in for. Anything we can build from screens and components that are already drawn (empty, error, loading and no-result states, menus, tabs, phone layouts, confirm dialogs) is built by us and is **not** listed here; that list is in [assumptions-and-built-states.md](assumptions-and-built-states.md) under "Build ourselves".

Each item says where a user meets it and what needs designing. Tick it and add the Figma link when it is drawn.

---

## New features with no frame

- [ ] **Share my story** (Stories page, bottom card "Got a GTH story?"). The card promises a 3-minute form, permission to be featured, and +100 XP. Needed: the form; the sign-in prompt for visitors who are not signed in; a thank-you screen with the XP award; the review status (pending, featured, not used) in the talent's account.
- [ ] **Apply, step 2** (Opportunities, apply dialog). The user stories describe a second step: choose which profile sections to share, contact preference, optional cover letter or CV, screening answers. Only the preview and "Application sent" are drawn. The recruiter side also needs a way to write screening questions.
- [ ] **Recruiter public profile** ("View my recruiter profile" and "Preview as talent" in the recruiter profile menu and Settings): what a talent sees of a recruiter.
- [ ] **Invoice** (recruiter Settings › Billing › Download): the invoice document.
- [ ] **Recruiter tour** ("Replay the tour") and the recruiter onboarding tutorial.
- [ ] **Recruiter dashboard features**: "View Market Report", "New list…", "Share with my team".
- [ ] **Who viewed Abena, See all** (parent Home, right column): the list of viewers. No similar screen exists on the talent side either.
- [ ] **Parent inbox** (the messages icon in the parent top bar): only the icon is drawn.
- [ ] **Sign-up tutorials**: the tutorial video itself (talent, parent, institution); the written steps for talent steps 2 to 4 (the text layers are empty); parent steps 3 and 4. The three parent tutorial frames (video, step 1, step 2) disagree and none is marked current: which is the final one? (Re-checked 2026-12-05 via REST: none of the three has a dev status, none has a comment, all changed together in the 2026-10-28 save. The 13 file comments are all dated 19 to 20 Oct and are about parent flow review, not the tutorial. Still ❓ NEEDS-CLARIFICATION: ask the designer. Live-file check reported by the main session 2026-12-05 (🔶 LIKELY, inferred): canvas "Parents onboarding (PATH A)", section "Tutorial", three frames all named "Parent screen - welcome screen". Frame 1 (video, four parent chapters) is fully parent copy. Frame 2 (step 1 of 4, "Pick your role to get started") is still the generic talent copy. Frame 3 (title "Step 2 of 4") has parent title and bullets ("Your ward is already live", "No approval needed", "Opt out any time", "No action = stays active") but the body paragraph, the "CHOOSE YOUR ROLE" tile, the number 1 and the footer "Step 1 of 4" were never updated: half-edited. Reading: the designer was converting the talent tutorial into a parent one; only the video frame looks finished, so none is safely final. Designer to finish step 1 copy, step 2 body, tile label and step counter.)
- [ ] **Institution "Watch a 2-minute video"**.
- [ ] **Institution roster: school level and year group** — built, needs design review (no Figma frame). Add one student now has Gender, Education level and Year group selects, Student ID, Ghana Card (hidden when the platform turns it off), Student phone and parent contacts; Programme is a list for SHS and free text for other levels. The roster tabs show the year groups that have students (JHS 2, Year 3, Level 200 …) and a Level filter appears when there is more than one level. Needed from design: these fields and labels in the add form, the level-aware tabs, the Level filter, the read-only year group in Edit record, and the toast wording for under-18s.

## Fix in the Figma file

- [ ] **Prototype link**: "Partner sign-in" in the public data pages links to the Partners directory in eight frames. The product owner decided it is a login button. Please correct the link.

## Institution: screens with no frame (2026-12-05)

- What happens after "Start an appeal" on a not-approved verdict.
- Accreditation documents list: editing a document, removing it, replacing the file, and uploading another.
- The extra sign-up fields the product needs (digital address, region, your name, your title).
- Phone home frame 11.2.1c is a recruiter-dashboard copy (widgets, layer names and some chip texts are the recruiter's). We built the phone home to match the desktop frame and dropped those widgets; please correct or redraw 11.2.1c if any of them are wanted.

## Public data: screens with no frame (2026-12-14)

- **District pages** (Accra Metro and the other districts). The designs show a district map, a district table and district pages. District figures are not public, so the site shows no district map, table or page. Please confirm the public site should drop districts, and say what replaces the "Districts in Greater Accra" and "District breakdown" areas on the region page.
- **A region page with no districts**: the region frames always have the district map and table. We need a layout for the case without them (the space is left empty today).
- **Outcome stories list**: there is a story detail frame, but no list or empty state for when there are no stories yet. Today the site shows "story isn't available".
- **Search results page** and **Contact page**: both exist in the code (top bar and footer lead to them) but are not in the frame list we compare against. Please confirm whether frames exist.
- **Per-range outcomes**: only the "Last 12 months" outcomes dashboard is drawn. Please draw 90 days and All time, or confirm they show the same layout.
- **Interest group in the mobile filter sheet**: the frame shows "+6" for the interest group but "+12 more" for region. Please confirm both should read the same.
- **Mobile frames are small exports**: several phone frames are drawn at a low resolution; a larger export of the phone frames would let us check fine spacing.

## Agency: screens with no frame (2026-12-14)

- The Playful look for the agency portal (only the Focused look is drawn).
- The Accessibility and Appearance tabs in agency settings.
- A district profile inside the approved dataset view.
- What the sign-up looks like if the agency must verify an email address first (the frames show an access-request form instead).
- The sample sentence in the Policy block.
- What happens after "Start an appeal" and what an agency can do with a document in the documents list (edit, remove, replace).
- The agency "Districts" page: the menu leads to it but there is no frame.

## Admin: screens with no frame (2026-12-14)

- Phone layouts for the admin pages. Only the publish bottom sheet (7.8.11) is drawn on a phone.
- Phone bottom sheets for the other publish dialogs (discard, leave, blocked). We copied the drawn sheet; please confirm.
- Where "Ask Buddy" should lead for staff. It currently opens the talent Career Buddy page.
- Billing, AI usage, Observability, the Reference data, Platform values and Roles settings tabs, the handbook and the set-up help page exist in the product but have no frame.
- Bulk actions for the home work-queue checkboxes (the checkboxes are drawn, the actions are not).

## Recruiter pass (2026-12-17)

- [ ] **Freelancer who is already freelance** on the recruiter home: what "Continue as freelancer" should do on the no-organisation card.
- [ ] **Preview as talent** destination: what a talent sees of the recruiter profile (button is visible and currently only closes the menu).

## Built without a Figma frame, needs design review (2026-12-20)

- Talent pitch for under-18s: the user stories make the pitch 18+ only; no frame shows what a 16–17 year-old sees (hidden stage, or a notice with a date).
- Game start notices in the Skills Lab: "Your ranked play of this game is used for this week" with the next date and Play practice (also used after starting a ranked game again), and the age-group notice (no Try again) when the game is not for the talent's age. Built in the existing result-card style (GameV2LiveGate.jsx).
- Assessment retake cooldown and daily start / upload caps: not built (the backend does not enforce them); a frame is needed if the owner wants them.

## Institution: states Figma shows that need a design decision (2026-12-22)

- Student record for a student with no GTH profile yet: Figma only draws a linked student with a full profile.
- CSV with errors: Figma edits the bad rows inside the dialog; the backend only accepts a corrected file. Design the "fix and re-upload" version.
- Transfer and corrected-copy dialogs: Figma has no fields for the new school or the corrected name and date.
- Class outcomes for a class under 5 students (privacy notice) and the board report with hidden figures.

## Talent: Skills Lab (2026-12-23)

- What the games list looks like when there are no games to play yet.
