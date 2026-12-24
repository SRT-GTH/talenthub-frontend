import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { classNames } from '../../../../utils/classNames.js';
import { debug } from '../../../../utils/debug.js';
import { useUiStyle } from '../../../../hooks/useUiStyle.js';
import { usePlayfulDialogA11y } from '../../../ui/PlayfulDialogA11y.js';
import Button from '../../../ui/Button.jsx';
import { DISPLAY } from '../personality/personalityStyles.js';
import {
  ArrowRightIcon,
  BoltIcon,
  CloseIcon,
  LockIcon,
  TargetIcon,
} from '../personality/personalityIcons.jsx';
import { SoundOnIcon, SparklesIcon } from './arcadeIcons.jsx';
import coverMakolaModal from '../../../../assets/engagement-v2/arcade/makola-modal-cover.webp';
import { ARCHETYPE, DETAILS, GAME_BY_ID } from './arcadeData.js';

const log = debug('ArcadeModals');
const xpWord = (uiStyle, s) => s.replace('{xp}', uiStyle === 'playful' ? 'XP' : 'pts');

const MODAL_EDGE =
  'shadow-[0_24px_64px_rgba(11,26,15,0.28)] playful:shadow-[6px_6px_0_rgba(28,42,33,0.45),0_24px_64px_rgba(11,26,15,0.28)]';

/* Modal shell: scrim rgba(11,26,15,.55), focus trap + Esc + restore via usePlayfulDialogA11y. */
const Shell = ({ labelId, onClose, className, children }) => {
  const ref = useRef(null);
  usePlayfulDialogA11y({ open: true, dialogRef: ref, onEscape: onClose, lockScroll: true });
  return createPortal(
    <div
      data-pf-portal=""
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#0b1a0f]/55 px-3 py-6 sm:py-[clamp(28px,4vh,60px)]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        tabIndex={-1}
        className={classNames(
          'relative w-full overflow-hidden rounded-[24px] bg-white outline-none',
          MODAL_EDGE,
          className
        )}
      >
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] border border-[rgba(28,42,33,0.1)] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)]"
        />
      </div>
    </div>,
    document.body
  );
};

const Sticker = ({ children }) => (
  <span className="hidden rounded-full border-[1.2px] border-solid border-[#1c2a21] bg-[#c1d4c4] px-[11px] py-[5px] font-sans text-[11px] leading-[13px] font-bold whitespace-nowrap text-[#1c2a21] shadow-[2px_2px_0_#1c2a21] playful:inline-block">
    {children}
  </span>
);

const Pill = ({ children }) => (
  <span className="inline-flex h-[32px] items-center rounded-full border border-solid border-[#e1eae2] bg-white px-[14px] font-sans text-[13px] leading-[16px] font-semibold text-[#595959] max-lg:text-[12px]">
    {children}
  </span>
);

const Eyebrow = ({ children }) => (
  <p className="m-0 font-sans text-[11.5px] leading-[14px] font-bold tracking-[0.69px] text-[#387440] max-lg:text-[12px]">
    {children}
  </p>
);

/* PA-02 — game details (only Makola Haggle is drawn; other games reuse its layout with their own copy where known). */
export const GameDetailsModal = ({ gameId, onBack, onStart }) => {
  const { uiStyle } = useUiStyle();
  const game = GAME_BY_ID[gameId];
  const d = DETAILS[gameId] ?? DETAILS['makola-haggle'];
  const cover = gameId === 'makola-haggle' || !game ? coverMakolaModal : game.cover;
  log('details', { gameId });
  return (
    <Shell labelId="arcade-details-title" onClose={onBack} className="max-w-[920px]">
      <div className="relative h-[clamp(180px,17.4vw,300px)] w-full">
        <img src={cover} alt="" draggable="false" className="size-full object-cover" />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1c2a21]/60 via-transparent to-transparent"
        />
        <button
          type="button"
          aria-label="Close"
          onClick={onBack}
          className="absolute right-[16px] top-[24px] grid size-[44px] cursor-pointer place-items-center rounded-full border border-solid border-[rgba(28,42,33,0.1)] bg-white text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)]"
        >
          <CloseIcon className="size-[20px]" />
        </button>
        <div className="absolute bottom-[20px] left-[clamp(20px,2.1vw,36px)] flex flex-col gap-[8px]">
          <div className="flex items-center gap-[8px]">
            <Sticker>{d.sticker}</Sticker>
            <span className="inline-flex h-[32px] items-center rounded-full border border-solid border-[#e1eae2] bg-white px-[14px] font-sans text-[13px] leading-[16px] font-semibold text-[#595959] max-lg:text-[12px]">
              {d.category}
            </span>
          </div>
          <h2
            id="arcade-details-title"
            className={classNames(
              'm-0 font-sans text-[clamp(30px,2.55vw,44px)] leading-[48px] font-semibold text-[#6b6b6b]',
              DISPLAY
            )}
          >
            {d.title}
          </h2>
        </div>
      </div>

      <div className="flex flex-wrap gap-[10px] border-y border-solid border-[rgba(28,42,33,0.1)] bg-[#ffd86b] px-[clamp(20px,2.1vw,36px)] py-[16px] playful:border-[#1c2a21]">
        {d.chips.map((c) => (
          <Pill key={c}>{xpWord(uiStyle, c)}</Pill>
        ))}
      </div>

      <div className="flex flex-col gap-[36px] px-[clamp(20px,2.1vw,36px)] py-[28px] md:flex-row">
        <section className="flex min-w-0 flex-1 flex-col gap-[24px]">
          <Eyebrow>{d.howTitle}</Eyebrow>
          <ol className="m-0 flex list-none flex-col gap-[24px] p-0">
            {d.steps.map(([t, b], i) => (
              <li key={t} className="flex items-start gap-[14px]">
                <span
                  className={classNames(
                    'grid size-[32px] shrink-0 place-items-center rounded-full border border-solid border-[rgba(28,42,33,0.1)] font-sans text-[14px] leading-[17px] font-bold playful:border-[1.5px] playful:border-[#1c2a21]',
                    i === 0 ? 'bg-[#387440] text-white' : 'bg-white text-[#1c2a21]'
                  )}
                >
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-col gap-[2px]">
                  <span className="font-sans text-[16px] leading-[19px] font-semibold text-[#1c2a21]">
                    {t}
                  </span>
                  <span className="font-sans text-[14px] leading-[20px] text-[#595959]">{b}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-[24px] md:w-[330px] md:shrink-0">
          <Eyebrow>{d.readsTitle}</Eyebrow>
          <ul className="m-0 flex list-none flex-col gap-[24px] p-0">
            {d.reads.map(([t, b]) => (
              <li
                key={t}
                className="flex items-center gap-[10px] rounded-[14px] bg-[#ebf1ec] px-[14px] py-[12px]"
              >
                <TargetIcon className="size-[18px] shrink-0 text-[#387440]" />
                <span className="flex min-w-0 flex-col gap-px text-[#2a5730]">
                  <span className="font-sans text-[14.5px] leading-[17px] font-semibold">{t}</span>
                  <span className="font-sans text-[12.5px] leading-[15px]">{b}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="m-0 flex items-center gap-[8px] font-sans text-[13px] leading-[16px] text-[#595959] max-lg:text-[12px]">
            <LockIcon className="size-[16px] shrink-0 text-[#387440]" />
            {d.private}
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-[12px] border-t border-solid border-[rgba(28,42,33,0.12)] bg-[#fffefc] px-[clamp(20px,2.1vw,36px)] py-[20px]">
        <p className="m-0 flex items-center gap-[8px] font-sans text-[13.5px] leading-[16px] text-[#595959] max-lg:text-[12px]">
          <SoundOnIcon className="size-[16px] shrink-0" />
          {d.hint}
        </p>
        <div className="flex flex-wrap items-center gap-[12px]">
          <Button variant="tertiary" size="lg" onClick={onBack}>
            {d.back}
          </Button>
          <Button size="lg" rightIcon={<ArrowRightIcon />} onClick={onStart}>
            {d.start}
          </Button>
        </div>
      </div>
    </Shell>
  );
};

/* PA-13 — three games played: "Your archetype is ready". */
export const ArchetypeModal = ({ played, onMore, onReveal }) => {
  const { uiStyle } = useUiStyle();
  const tiles = played
    .slice(0, 3)
    .map((id) => GAME_BY_ID[id])
    .filter(Boolean);
  log('archetype', { played });
  return (
    <Shell
      labelId="arcade-archetype-title"
      onClose={onMore}
      className="!rounded-[32px] max-w-[720px]"
    >
      <div className="relative flex flex-col items-center gap-[22px] p-[clamp(20px,2.3vw,40px)] text-center">
        <Sticker>{ARCHETYPE.sticker}</Sticker>
        <span className="font-sans text-[11.5px] leading-[14px] font-bold tracking-[0.69px] text-[#387440] playful:hidden max-lg:text-[12px]">
          {ARCHETYPE.sticker}
        </span>
        <span className="grid size-[120px] place-items-center rounded-full border border-solid border-[rgba(28,42,33,0.1)] bg-[#ffd86b] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[4px_4px_0_rgba(28,42,33,0.45)]">
          <SparklesIcon className="size-[48px]" />
        </span>
        <h2
          id="arcade-archetype-title"
          className={classNames(
            'm-0 font-sans text-[clamp(30px,2.31vw,40px)] leading-[44px] font-semibold text-[#1c2a21]',
            DISPLAY
          )}
        >
          {ARCHETYPE.title}
        </h2>
        <p className="m-0 max-w-[637px] font-sans text-[17px] leading-[26px] text-[#595959]">
          {ARCHETYPE.text}
        </p>
        <div className="flex w-full flex-wrap items-start justify-center gap-[14px]">
          {tiles.map((g, i) => (
            <div key={g.id} className="flex w-[180px] flex-col items-center gap-[8px]">
              <img
                src={g.cover}
                alt={g.title}
                draggable="false"
                className="h-[110px] w-full rounded-[14px] border border-solid border-[rgba(28,42,33,0.1)] object-cover playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[4px_4px_0_rgba(28,42,33,0.45)]"
              />
              <span className="inline-flex h-[32px] items-center rounded-full border border-solid border-[#e1eae2] bg-white px-[14px] font-sans text-[13px] leading-[16px] font-semibold text-[#595959]">
                {ARCHETYPE.chips[i]}
              </span>
            </div>
          ))}
        </div>
        <p className="m-0 flex w-full items-center gap-[10px] rounded-[16px] bg-[#ebf1ec] px-[18px] py-[12px] text-left font-sans text-[14.5px] leading-[17px] font-semibold text-[#2a5730]">
          <BoltIcon className="size-[18px] shrink-0 text-[#387440]" />
          {xpWord(uiStyle, ARCHETYPE.xp)}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-[12px]">
          <Button variant="tertiary" size="lg" onClick={onMore}>
            {ARCHETYPE.more}
          </Button>
          <Button size="lg" rightIcon={<ArrowRightIcon />} onClick={onReveal}>
            {ARCHETYPE.reveal}
          </Button>
        </div>
      </div>
    </Shell>
  );
};
