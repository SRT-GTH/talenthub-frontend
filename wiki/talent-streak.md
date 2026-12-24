# Talent Streaks (`/streak` + nav pop-up)

Figma file `Bin8roWL8sloyc36IgFMuT`, canvas "Talent Streaks" `7532:2` (Playful `7533:*`, Focused `8110:21905…`). Mock data only (`talentStreakData.js`), shaped for an API.

## Live data (2026-10-20)

Live by default for a signed-in talent: `GET /api/streak` (srt-backend `services/streaks.service.js`, rules in `utils/streaks.js`) through `useLiveStreak.js` — one cached request shared by the nav pill (DashboardTopNav), the pop-up (`?streak=open` shows the real card) and `/streak` (`streakPageState.js` → `streakLive`). `?demo=1`, `/streak?milestone=15` and the pop-up's other `?streak=` frames keep the drawn mock below.

- **What counts:** any learning action — a lesson module (`training.updateProgress`), a Skills Lab answer or game, an assessment — recorded server-side (`streaks.record`, one `streakDays` row per talent per Ghana day). Screens call `notifyStreakActivity()` so the pill refreshes.
- **Freezes:** +1 every 7 days in a row, hold 2; a missed day uses one (pop-up "freeze" state). **Lost:** 2 actions the next day repair it ("Repair my streak" → My Learning), "Start fresh" posts `/streak/fresh`.
- **XP:** 10 per streak day + milestone bonus (3:+10, 7:+20, 15:+50, 30:+100, 60:+200, 100:+300) ⚠️ ASSUMPTION. **Risk:** under 6 hours left in the day.
- **Page:** hero / calendar (`month.since` stops days before the first streak day showing as missed; freeze days count as lit) / milestones / reminders (switches save, `PUT /streak/reminders`) / "Top streaks in <first community>" (or across GTH). The milestone modal opens by itself the day a milestone is reached, once (`POST /streak/milestones/:id/seen`); copy for milestones other than 15 is invented (`streakLiveCopy.js`).
- **Not built yet:** sending the daily / warning reminders, the header's "N courses in progress" chip (hidden live).

## URL → Figma

| URL                                                 | Frame                                                                                    | Playful / Focused                                                         |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `/streak`                                           | S-07 Your streak (full page)                                                             | 7534:1027 / 8110:24742                                                    |
| `/streak?milestone=15`                              | S-08 15-day milestone (On Fire badge) modal                                              | 7534:1615 / 8110:25229                                                    |
| any talent page `?streak=open`                      | S-01 pop-up active (drawn over `/learning`)                                              | 7533:28 / 8110:21906                                                      |
| `?streak=done` / `risk` / `freeze` / `lost` / `new` | S-02 done today · S-03 at risk · S-04 freeze used · S-05 lost (repair) · S-06 new talent | 7533:697, 1359, 2020, 2682, 3347 / 8110:22379, 22852, 23325, 23798, 24270 |
| `?help=1`                                           | HP help overlay                                                                          | 8374:531 / 8374:862                                                       |

Pop-up component set: `GTH · Streak pop-up` 7532:317 (Focused 8256:90621).

## Code map

- Page: `src/pages/talentStreak/TalentStreakPage.jsx`, `src/components/sections/talentStreak/` (`streakPageState.js`, `StreakPageHeader/Hero/Calendar/Cards`, `StreakMilestoneModal`, `streakCalendarUtils.js` — real Monday-first month math over mock lit dates).
- Pop-up: `StreakPopover.jsx` (mounted in `DashboardTopNav`; the nav streak pill is now a button that toggles `?streak=open`).
- Pop-up data: `talentStreakData.js` (`STREAK_POPOVER_STATES`, `STREAK_HELP_COPY` — Help overlay on `/streak` shows "FOR THIS PAGE · STREAKS" via `helpPage: 'streak'`). The "learn" CTAs go to `/learning`, "See streak details" to `/streak`; "Repair my streak" / "Start fresh" only log + close ⚠️ ASSUMPTION (no destination drawn).
- Shell: `activeNav="streak"` → Job Postings rail card data, no sidebar item highlighted.

## Known gaps / assumptions

- Toggle "off" colour, "Share it" (navigator.share only), cell accessible names, hidden cell captions below 640px are ASSUMPTIONS (page agent report).
- Leaderboard "You" stays 12 in S-08 as drawn.
- Pop-up: Focused component-sheet twin (8256:90621) differs from the Focused S-frames; the S-frames were followed. Phone layout of the pop-up is our own (no Figma phone frames).
- Not run: end-to-end suite, strict visual baseline, 390/320 screenshots of the pop-up beyond the responsive audit (40/40 pass).

## Control destinations (2026-11-21)

S-07 (`7534:1027`) has no prototype links on the "Any one of these keeps your flame alive" chips. They are now links to where each action is done (`counts.items[].to` in `talentStreakData.js`, demo flag kept): Finish a lesson / Pass a quick check → `/learning` (quick checks live inside lessons; the pop-up's "learn" action already goes there), Play a Skills Lab game → `/skills-lab?tab=games`, Complete an assessment → `/my-assessment`. ✅ VERIFIED in the browser; destinations ⚠️ ASSUMPTION (not drawn).

## Re-compare 2026-12-23

Re-compared 2026-12-23: design URLs are `/learning?streak=<state>&demo=1` (add `&collapsed=1` for S-01c). The nav pill stays at the learning page value for the done / lost / new states. ✅ VERIFIED
