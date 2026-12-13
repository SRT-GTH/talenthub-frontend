import { useEffect } from 'react';
import { classNames } from '../../../../utils/classNames.js';
import { debug } from '../../../../utils/debug.js';
import Button from '../../../ui/Button.jsx';
import { LabArrowRightIcon } from '../LabPlayIcons.jsx';
import { GAME_V2_END_KICKERS } from './gamesV2EndData.js';
import {
  GameV2CloseIcon,
  GameV2HourglassIcon,
  GameV2InfoIcon,
  GameV2NoteCheckIcon,
  GameV2TrophyChipIcon,
} from './GameV2PlatformIcons.jsx';

const log = debug('GameV2EndCard');

/*
 * GameV2EndCard — the end screen shared by all 13 Games v2 (win · lose · draw · time · quit). It sits above the finished board, which
 * stays visible and locked behind it, exactly like Pattern Pulse's last round ("See my result" opens the result card).
 *   <GameV2EndCard tone title text stats onSeeResult />
 *     tone         'win' | 'lose' | 'draw' | 'time' | 'quit'
 *     title / text the outcome in words (gamesV2EndData.js has the defaults)
 *     stats        optional [{ label, value }] facts of the run, shown as small chips (moves, discs on the goal peg, puzzles solved)
 *     onSeeResult  opens the result card (the card's own button and the footer's "See my result" do the same)
 * Colours are the feedback-chip tones (success / error / info) and the amber of the Time’s up note. Playful: ink edge + hard shelf.
 */
const TONES = {
  win: { box: 'bg-[#e2f1e4]', tile: 'text-[#27522e]', Icon: GameV2TrophyChipIcon },
  lose: { box: 'bg-[#fcebe8]', tile: 'text-[#c73326]', Icon: GameV2CloseIcon },
  draw: { box: 'bg-[#f2f5f4]', tile: 'text-[#4a4f4c]', Icon: GameV2InfoIcon },
  time: { box: 'bg-[#fef8ec]', tile: 'text-[#8a6100]', Icon: GameV2HourglassIcon },
  quit: { box: 'bg-[#f2f5f4]', tile: 'text-[#4a4f4c]', Icon: GameV2NoteCheckIcon },
};

const GameV2EndCard = ({ tone = 'quit', title, text, stats, onSeeResult }) => {
  const t = TONES[tone] ?? TONES.quit;
  const Glyph = t.Icon;
  useEffect(() => {
    log('show', { tone, title });
  }, [tone, title]);
  return (
    <section
      aria-label="Game over"
      role="status"
      aria-live="polite"
      className={classNames(
        'mx-auto flex w-full flex-wrap items-center gap-x-[18px] gap-y-[12px] rounded-[20px] border border-solid border-[#dee5e0] bg-white p-[clamp(14px,1.6vw,22px)] font-sans',
        'shadow-[0_4px_16px_rgba(31,51,36,0.06)]',
        'playful:rounded-[28px] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[4px_4px_0_rgba(28,42,33,0.45),0_10px_24px_rgba(28,42,33,0.06)]'
      )}
    >
      <span
        aria-hidden="true"
        className={classNames(
          'inline-flex size-[52px] shrink-0 items-center justify-center rounded-[14.56px]',
          t.box
        )}
      >
        <Glyph className={classNames('size-[26px]', t.tile)} />
      </span>
      <div className="flex min-w-0 flex-1 basis-[240px] flex-col gap-[4px]">
        <p className="m-0 text-[12px] leading-[14px] font-bold tracking-[0.06em] text-[#27522e]">
          {GAME_V2_END_KICKERS[tone] ?? GAME_V2_END_KICKERS.quit}
        </p>
        <h2 className="m-0 font-sans text-[18px] leading-[22px] font-semibold text-[#1c2a21] playful:font-heading playful:text-[20px] playful:leading-[24px]">
          {title}
        </h2>
        <p className="m-0 text-[13.5px] leading-[20px] font-normal text-[#6b6b6b]">{text}</p>
        {stats?.length ? (
          <ul className="m-0 mt-[6px] flex list-none flex-wrap gap-[8px] p-0">
            {stats.map((s) => (
              <li
                key={s.label}
                className="inline-flex items-center gap-[5px] rounded-full bg-[#f2f5f4] px-[10px] py-[4px] text-[12px] leading-[14px] font-semibold text-[#1c2a21]"
              >
                <span className="font-medium text-[#6b6b6b]">{s.label}</span>
                {s.value}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <Button
        variant="primary"
        size="md"
        onClick={() => {
          log('see my result');
          onSeeResult?.();
        }}
        rightIcon={<LabArrowRightIcon className="size-[20px]" />}
        className="max-sm:w-full"
      >
        See my result
      </Button>
    </section>
  );
};

export default GameV2EndCard;
