import { useEffect, useState } from 'react';
import { debug } from '../../../../utils/debug.js';
import { LabHeaderBar, LabProgressStrip, LabTopBar } from '../LabPlayChrome.jsx';
import { useLabText } from '../labFormat.js';
import { useGameV2Params } from './gamesV2State.js';
import { isLiveGames } from './live/gameKeys.js';
import { useLiveStreak } from '../../talentStreak/useLiveStreak.js';
import { useLiveXp } from '../../talentXp/useLiveXp.js';
import GameV2EndCard from './GameV2EndCard.jsx';
import GameV2Footer from './GameV2Footer.jsx';
import GameV2FeedbackChip from './planningShared/GameV2FeedbackChip.jsx';
import { gameEndCopy } from './gamesV2EndData.js';
import { GameV2OfflineBanner, GameV2QuitDialog, GameV2TimeUpCard } from './GameV2Dialogs.jsx';

const log = debug('GameV2Shell');

/*
 * GameV2Shell — the page every Games v2 play / result frame sits in (Figma "Games v2 · 2 … 14", e.g. GV-04 Playful 9612:50427 /
 * Focused 9612:56786). Same bands as a lab frame, so it reuses LabPlayChrome's pieces:
 *
 *   LabTopBar      logo · Switch Modes · Save & Exit · Help · avatar              (nav 90)
 *   LabHeaderBar   dark green bar: close ×, "Skills Lab · <name>", subtitle, RANKED / PRACTICE sticker (Playful), XP + streak pills (80)
 *   LabProgressStrip  count + summary · dots · "Best so far: 82"                  (72; omitted when `progress` is null)
 *   <main>         1040px column, gap 22: the game's head + board (children)
 *   GameV2Footer   note · link · secondary · primary                              (88, sticky)
 *
 * Props:
 *   name*              "Memory Match"                       header title is "Skills Lab · {name}"
 *   subtitle           full header subtitle (overrides subtitleLead + suffix; Crisis Room / Makola Haggle draw none)
 *   sticker            Playful sticker text; default RANKED / PRACTICE, `null` hides it, "EARLY READ" for Makola Haggle
 *   subtitleLead*      "Working memory · 4×4 cards"         the shell adds " · Ranked play counts to your profile" or
 *                                                           " · Practice doesn’t count to your profile" (Figma, both modes)
 *   progress           LabProgressStrip props { countLabel, summary, dots:[{state,label}], passMark } or null
 *   footer             { note?, link?, secondary?, action? }  `note: null` = no note; defaults to the ranked / practice sentence from Figma
 *   timeUp             { summary } → `?modal=timeup` lays the Time's up card over the board
 *   onSeeResult        called by the Time's up card ("See my result")
 *   overlay            extra overlay nodes (game dialogs)
 *   end                { tone, title, text, stats?, onSeeResult } → the end screen (GameV2EndCard) above the locked board; the footer becomes
 *                      "See my result". `?end=win|lose|draw|time|quit` previews it for any game (default copy in gamesV2EndData.js).
 * `?resume=1` (a saved game was opened): a "Welcome back" note shows for a few seconds above the board.
 *   contentClassName   extra classes for the column
 * Header XP and streak: live = the talent's XP total (GET /xp, the XP ledger) and current streak (GET /streak); the Figma frames
 * (`?f=`) and `?demo=1` keep the drawn "240 XP" / "7-day streak".
 * Leaving: × and Save & Exit ask first in a ranked game (GV-06); practice leaves straight away (⚠️ ASSUMPTION, only GV-06 is drawn).
 */
const RANKED_NOTE = 'Your game saves as you play. You can resume within 24 hours.';
const PRACTICE_NOTE = 'Practice games are never shown to recruiters.';

const GameV2Shell = ({
  name,
  subtitleLead,
  rankedNote = 'Ranked play counts to your profile',
  subtitle: subtitleOverride,
  sticker: stickerOverride,
  progress,
  footer,
  timeUp,
  onSeeResult,
  overlay,
  end: endProp,
  contentClassName,
  children,
}) => {
  const { t } = useLabText();
  const g = useGameV2Params();
  const { ranked, modal } = g;
  const [welcome, setWelcome] = useState(g.resume && !g.frame && g.view === 'play');
  useEffect(() => {
    if (!welcome) return undefined;
    log('resume: welcome back note');
    const id = window.setTimeout(() => setWelcome(false), 6000);
    return () => window.clearTimeout(id);
  }, [welcome]);
  const seeResult = () => {
    log('see result → result view');
    g.update({ view: 'result', modal: null, f: null, end: null });
  };
  // a game's own ending wins; else the `?end=` preview (a play-through that ends on its own never needs the URL)
  const end =
    endProp ??
    (g.end && g.view === 'play'
      ? { ...gameEndCopy(g.gameId, g.end), onSeeResult: onSeeResult ?? seeResult }
      : null);
  const live = isLiveGames();
  const xp = useLiveXp({ enabled: live });
  const streak = useLiveStreak({ enabled: live });
  const xpTotal = live ? (xp.data?.total ?? null) : 240;
  const streakDays = live ? (streak.data?.summary?.current ?? null) : 7;

  useEffect(() => {
    log('mount', { game: g.gameId, mode: g.mode, level: g.level, frame: g.frame, modal });
  }, [g.gameId, g.mode, g.level, g.frame, modal]);

  const leave = () => {
    if (ranked) {
      log('leave → quit dialog (ranked)');
      g.openModal('quit');
    } else {
      log('leave → games tab (practice)');
      g.exit();
    }
  };
  const openHelp = () => g.update({ help: '1' });
  const subtitle =
    subtitleOverride ??
    `${subtitleLead} · ${ranked ? rankedNote : 'Practice doesn’t count to your profile'}`;
  const sticker = stickerOverride !== undefined ? stickerOverride : ranked ? 'RANKED' : 'PRACTICE';

  return (
    <div
      data-eng-page=""
      className="flex min-h-screen min-h-dvh flex-col bg-[#f8f8f4] playful:bg-[linear-gradient(180deg,#fbf6ea_0%,#f4f6ec_100%)]"
    >
      <LabTopBar onSaveExit={leave} onHelp={openHelp} />
      <LabHeaderBar
        title={`Skills Lab · ${name}`}
        subtitle={subtitle}
        sticker={sticker}
        xp={xpTotal === null ? undefined : t(`${xpTotal.toLocaleString('en-GB')} {xp}`)}
        streak={streakDays ? `${streakDays}-day streak` : undefined}
        onExit={leave}
      />
      {progress ? <LabProgressStrip {...progress} /> : null}
      <main className="flex-1 px-[clamp(16px,3.7vw,64px)] pt-[clamp(20px,2.3vw,40px)] pb-[clamp(24px,3.3vw,56px)]">
        <div
          className={`relative mx-auto flex w-full max-w-[1040px] flex-col gap-[22px] ${contentClassName ?? ''}`}
        >
          {modal === 'offline' ? <GameV2OfflineBanner onRetry={g.closeModal} /> : null}
          {welcome && !end ? (
            <GameV2FeedbackChip tone="success" className="self-start">
              Welcome back. Your saved game is where you left it.
            </GameV2FeedbackChip>
          ) : null}
          {end ? <GameV2EndCard {...end} /> : null}
          {children}
          {modal === 'timeup' ? (
            <GameV2TimeUpCard
              summary={timeUp?.summary}
              onSeeResult={
                onSeeResult ??
                (() => {
                  // a game without its own handler (no clock, e.g. Makola Haggle) still opens the result card
                  log('see result → result view (no game handler)');
                  g.update({ view: 'result', modal: null, f: null });
                })
              }
            />
          ) : null}
        </div>
      </main>
      {end ? (
        <GameV2Footer
          note=""
          action={{ label: 'See my result', onClick: end.onSeeResult ?? seeResult }}
        />
      ) : footer ? (
        <GameV2Footer
          note={'note' in footer ? footer.note : ranked ? RANKED_NOTE : PRACTICE_NOTE}
          link={footer.link}
          secondary={footer.secondary}
          action={footer.action}
        />
      ) : null}
      {modal === 'quit' ? (
        <GameV2QuitDialog ranked={ranked} onKeep={g.closeModal} onLeave={g.exit} />
      ) : null}
      {overlay}
    </div>
  );
};

export default GameV2Shell;
