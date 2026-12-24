import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../ui/Button.jsx';
import { ArrowRightIcon, GenzDoodleStar } from './assets.jsx';
import { useParentDialogA11y } from '../sections/parentLogin/useParentDialogA11y.js';
import { ROLE_TUTORIALS } from './roleTutorials.js';
import logo from '../../assets/entry/tut-video-logo.webp';
import playHeader from '../../assets/entry/tut-play-header.svg';
import closeIcon from '../../assets/entry/tut-close.svg';
import infoIcon from '../../assets/entry/tut-info.svg';
import chevBack from '../../assets/entry/tut-chevron-back.svg';
import chevNext from '../../assets/entry/tut-chevron-next.svg';
import playCircle from '../../assets/entry/tut-play-circle.svg';
import { classNames } from '../../utils/classNames.js';
import { debug } from '../../utils/debug.js';

const log = debug('RoleTutorialModal');

/*
 * RoleTutorialModal - the sign-up tutorial dialog, ONE component for every role. Content comes from
 * `roleTutorials.js` (`role` = talent | parent | recruiter | institution | roleSelect | agency).
 *
 * Figma (drawn for talent in the talent file, copied for parents in the parents file):
 *   video view  - 600 wide card: header, 'coming soon' video placeholder, chapter list, footer hint + 'Got It'.
 *   steps view  - 680 wide: header, progress dots, 'Step n of N' slide, footer (Step n of N / Back / Next).
 * Scrim = #1c2a21 @ 70%. `look` ('talent' | 'parent') picks the skin each file draws; the two differ in small
 * details (text sizes, the play button, the active chapter row, bullet weight), kept pixel-identical in LOOK below.
 *
 * Wiring: ⚠️ ASSUMPTION (Figma has no connectors). Watch Tutorial opens the 'video' view; its 'Got It' button
 * and the big play circle lead into step 1 of the 'steps' view; Next goes on to the last step, whose button reads
 * 'Done' and closes. Close / Esc / scrim close the dialog from anywhere.
 *
 * a11y: role=dialog aria-modal aria-labelledby, focus moves in and is trapped, Esc closes, focus returns to the
 * opener, body scroll locked (useParentDialogA11y), arrow keys skip chapters (video) / steps (steps view).
 */

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Per-look class strings. Values are what each Figma file draws; do not "tidy" them into one.
const LOOK = {
  talent: {
    headerSub: 'text-[10px] leading-3',
    dialog:
      'rounded-[24px] border-[1.5px] border-[rgba(28,42,33,0.55)] bg-white shadow-[0_14px_16px_rgba(28,42,33,0.08),4px_4px_0_rgba(28,42,33,0.45)]',
    logo: 'top-[12%]',
    caption: 'top-[68%]',
    eyebrow: 'text-[10px] text-white/30',
    duration: 'text-[10px]',
    chaptersLabel: 'text-[10px] text-[#babab7]',
    row: 'h-[51px] px-[10px]',
    rowOn: 'border-[1.5px] border-brand-green bg-[#ebf1ec]',
    time: 'w-[25px] text-[10px]',
    timeOff: 'text-[#babab7]',
    numOn:
      'size-6 border-[1.2px] border-[#1c2a21] bg-brand-green text-[9px] font-bold text-white shadow-[2px_2px_0_#1c2a21]',
    numOff:
      'size-7 border-[1.2px] border-[#1c2a21] bg-[#ebf1ec] font-heading text-[15px] font-semibold text-[#142916]',
    title: 'truncate',
    desc: 'text-[10px] max-sm:text-[11px] truncate',
    playing:
      'rotate-[4deg] rounded-[8px] border border-[#1c2a21] bg-[#ffd86b] px-2.5 py-0.5 text-[12px] font-medium leading-normal tracking-[0.4px] text-[#1c2a21] shadow-[2px_2px_0_#1c2a21]',
    cardLabel: 'text-[10px]',
    stepEyebrow: 'text-[10px]',
    footCount: 'text-[#babab7]',
    bulletText: 'font-bold text-[#575755]',
    bulletTick: 'text-[8px]',
  },
  // Roles with no Figma-drawn tutorial (recruiter, institution, role selection, agency): the talent skin with every
  // text at 12px or more, which the talent file's 10px captions are not.
  roles: {
    headerSub: 'text-[12px] leading-4',
    dialog:
      'rounded-[24px] border-[1.5px] border-[rgba(28,42,33,0.55)] bg-white shadow-[0_14px_16px_rgba(28,42,33,0.08),4px_4px_0_rgba(28,42,33,0.45)]',
    logo: 'top-[12%]',
    caption: 'top-[68%]',
    eyebrow: 'text-[12px] text-white/60',
    duration: 'text-[12px]',
    chaptersLabel: 'text-[12px] text-[#959592]',
    row: 'min-h-[51px] px-[10px] py-1',
    rowOn: 'border-[1.5px] border-brand-green bg-[#ebf1ec]',
    time: 'w-[25px] text-[12px]',
    timeOff: 'text-[#959592]',
    numOn:
      'size-6 border-[1.2px] border-[#1c2a21] bg-brand-green text-[9px] font-bold text-white shadow-[2px_2px_0_#1c2a21]',
    numOff:
      'size-7 border-[1.2px] border-[#1c2a21] bg-[#ebf1ec] font-heading text-[15px] font-semibold text-[#142916]',
    title: 'sm:truncate',
    desc: 'text-[12px] sm:truncate',
    playing:
      'rotate-[4deg] rounded-[8px] border border-[#1c2a21] bg-[#ffd86b] px-2.5 py-0.5 text-[12px] font-medium leading-normal tracking-[0.4px] text-[#1c2a21] shadow-[2px_2px_0_#1c2a21]',
    cardLabel: 'text-[12px]',
    stepEyebrow: 'text-[12px]',
    footCount: 'text-[#959592]',
    bulletText: 'font-bold text-[#575755]',
    bulletTick: 'text-[9px]',
  },
  parent: {
    headerSub: 'text-[12px] leading-4',
    dialog: 'rounded-3xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.3)]',
    logo: 'top-[32%]',
    caption: 'top-[70%]',
    eyebrow: 'text-[12px] text-white/60',
    duration: 'text-[12px]',
    chaptersLabel: 'text-[12px] text-[#959592]',
    row: 'min-h-[51px] px-[10px] py-1',
    rowOn: 'border-[#c1d4c4] bg-[#ebf1ec]',
    time: 'w-[28px] text-[12px]',
    timeOff: 'text-[#959592]',
    numOn: 'size-6 bg-brand-green text-[11px] font-bold text-white',
    numOff: 'size-7 border border-[#c1d4c4] bg-[#ebf1ec] text-[15px] font-semibold text-[#142916]',
    title: 'sm:truncate',
    desc: 'text-[12px] sm:truncate',
    playing:
      'rounded-full bg-brand-green px-2.5 py-0.5 text-[12px] font-medium leading-3 text-white',
    cardLabel: 'text-[12px]',
    stepEyebrow: 'text-[12px]',
    footCount: 'text-[#959592]',
    bulletText: 'text-[#575755]',
    bulletTick: 'text-[9px]',
  },
};

const Img = ({ src, w, h, className }) => (
  <img
    src={src}
    alt=""
    aria-hidden="true"
    width={w}
    height={h}
    draggable={false}
    className={className}
  />
);

/*
 * Playful touches (talent look only): sticker on the top edge (-4deg) and three doodle stars.
 * The two tape strips drawn on the video's corners are left out (product owner, 2026-11-15).
 */
const TutorialDecor = ({ sticker }) => (
  <>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-[96px] top-[-27px] z-20 -rotate-[4deg] whitespace-nowrap rounded-[8px] border-[1.2px] border-[#1c2a21] bg-[#ffd86b] px-3 py-1.5 text-[13px] font-bold leading-normal tracking-[0.5px] text-[#1c2a21] shadow-[2px_2px_0_#1c2a21] max-sm:right-4"
    >
      {sticker}
    </span>
    <GenzDoodleStar
      size={18}
      color="#C8951A"
      className="pointer-events-none absolute right-[43.5px] top-[-15.5px] z-20"
    />
    <GenzDoodleStar
      size={11}
      color="#C8951A"
      className="pointer-events-none absolute right-[66.5px] top-[12.5px] z-20"
    />
    <GenzDoodleStar
      size={12}
      color="#387440"
      className="pointer-events-none absolute bottom-[49.5px] left-[-9.5px] z-20"
    />
  </>
);

const Header = ({ onClose, titleId, title, look }) => (
  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e6e6e6] bg-[#fefdfa] px-6 py-3 max-sm:px-4">
    <div className="flex min-w-0 items-center gap-2">
      <Img src={playHeader} w={28} h={28} className="shrink-0" />
      <div className="flex min-w-0 flex-col gap-0.5 px-1">
        <h2 id={titleId} className="truncate text-[14px] font-bold leading-[17px] text-brand-green">
          {title}
        </h2>
        <p aria-hidden="true" className={classNames('truncate text-[#70706e]', look.headerSub)}>
          {title}
        </p>
      </div>
    </div>
    <button
      type="button"
      onClick={onClose}
      aria-label="Close tutorial"
      className="relative flex size-7 shrink-0 items-center justify-center rounded-full before:absolute before:-inset-2 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
    >
      <Img src={closeIcon} w={28} h={28} />
    </button>
  </div>
);

const VideoView = ({ cfg, look, active, setActive, onPlay, onDone }) => {
  const isParent = cfg.look === 'parent';
  const isTalent = cfg.look === 'talent';
  return (
    <>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-[22px] pb-0 pt-2 max-sm:px-3">
        <div
          className="relative flex aspect-[556/313] w-full flex-col items-center justify-center overflow-hidden rounded-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 40%, rgba(105,218,120,0.18), transparent 60%), linear-gradient(160deg, #2f6b39 0%, #1d4a25 100%)',
          }}
        >
          <img
            src={logo}
            alt=""
            aria-hidden="true"
            className={classNames('absolute left-1/2 w-[12.8%] -translate-x-1/2', look.logo)}
            draggable={false}
          />
          {isParent ? (
            <button
              type="button"
              onClick={onPlay}
              aria-label="Play tutorial video"
              className="absolute left-1/2 top-[40%] flex size-[60px] -translate-x-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-sm:size-12"
            >
              <Img src={playCircle} w={60} h={60} className="size-full" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlay}
              aria-label="Play tutorial video"
              // 68px gold disc, 1.5px ink border, hard 3px ink shadow, ink play glyph
              className={classNames(
                'absolute left-1/2 top-1/2 flex size-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-[#1c2a21] bg-[#ffd86b] shadow-[3px_3px_0_#1c2a21] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-sm:size-12',
                // Talent Focused draws a plain translucent disc with a white glyph.
                isTalent &&
                  'focused:size-[60px] focused:border focused:border-white/25 focused:bg-white/[0.18] focused:shadow-none focused:backdrop-blur-sm'
              )}
            >
              <svg aria-hidden="true" viewBox="0 0 22 22" className="size-[22px]">
                <path
                  d="M7 5L19 11L7 17V5Z"
                  fill="#1C2A21"
                  className={isTalent ? 'focused:fill-white' : undefined}
                />
              </svg>
            </button>
          )}
          <div
            className={classNames(
              'absolute inset-x-0 flex flex-col items-center gap-2 text-center',
              look.caption
            )}
          >
            <p className="font-heading text-[19px] font-semibold leading-[23.75px] tracking-[-0.026em] text-white/70 max-sm:text-[16px]">
              Ghana Talent Hub
            </p>
            <p
              className={classNames(
                'font-semibold uppercase leading-[14px] tracking-[1.2px]',
                look.eyebrow
              )}
            >
              Onboarding tutorial · Coming soon
            </p>
          </div>
          {cfg.duration && (
            <span
              className={classNames(
                'absolute bottom-2.5 right-3 rounded bg-[#1c2a21]/30 px-2 py-1 font-bold leading-3 text-white',
                look.duration
              )}
            >
              {cfg.duration}
            </span>
          )}
        </div>

        <div className="mt-5 border-t-2 border-[#f8f8f4] pt-3">
          <p
            className={classNames(
              'font-bold uppercase leading-[13px] tracking-[1px]',
              look.chaptersLabel
            )}
          >
            Chapters
          </p>
          <ul className="mt-2 flex flex-col pb-3" aria-label="Chapters">
            {cfg.chapters.map((c, i) => {
              const on = i === active;
              return (
                <li key={c.title}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={on ? 'true' : undefined}
                    className={classNames(
                      'flex w-full items-center gap-4 rounded-[10px] border text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-green max-sm:gap-2',
                      look.row,
                      on ? look.rowOn : 'border-transparent'
                    )}
                  >
                    {c.time && (
                      <span
                        className={classNames(
                          'shrink-0 font-semibold leading-[14px]',
                          look.time,
                          on ? 'text-brand-green' : look.timeOff
                        )}
                      >
                        {c.time}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={classNames(
                        'flex shrink-0 items-center justify-center rounded-full',
                        on ? look.numOn : look.numOff
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span
                        className={classNames(
                          'text-[13px] font-semibold leading-4',
                          look.title,
                          on ? 'text-brand-green' : 'text-[#1c2a21]'
                        )}
                      >
                        {c.title}
                      </span>
                      <span
                        className={classNames(
                          'leading-[14px]',
                          look.desc,
                          isTalent && i === 1 ? 'text-[#959592]' : 'text-[#70706e]'
                        )}
                      >
                        {c.desc}
                      </span>
                    </span>
                    {on && <span className={classNames('shrink-0', look.playing)}>Playing</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e6e6e6] bg-[#fefdfa] px-[34px] py-3 max-sm:px-4">
        <p className="flex items-center gap-1 text-[12px] leading-[15px] text-[#70706e] max-sm:hidden">
          <Img src={infoIcon} w={14} h={14} />
          Use arrow keys to skip between chapters
        </p>
        <Button
          variant="primary"
          size="md"
          rightIcon={<ArrowRightIcon />}
          onClick={onDone}
          className="max-sm:w-full"
        >
          Got It
        </Button>
      </div>
    </>
  );
};

// "{word}" inside a heading is drawn in brand green.
const Heading = ({ text }) =>
  text.split(/(\{[^}]+\})/).map((part, i) =>
    part.startsWith('{') ? (
      <span key={i} className="text-brand-green">
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    )
  );

const Bullets = ({ items, look }) => (
  <ul className="mt-2 flex flex-col gap-2">
    {items.map((item) => {
      const [lead, rest] = Array.isArray(item) ? item : [item, null];
      return (
        <li
          key={lead}
          className={classNames(
            'flex items-start gap-2 text-[12px] leading-[15px]',
            Array.isArray(item) ? 'text-[#575755]' : look.bulletText
          )}
        >
          <span
            aria-hidden="true"
            className={classNames(
              'mt-px flex size-4 shrink-0 items-center justify-center rounded-full border border-[#c1d4c4] bg-[#ebf1ec] font-normal text-[#2a5730]',
              look.bulletTick
            )}
          >
            ✓
          </span>
          <span>
            {rest === null ? (
              lead
            ) : (
              <>
                <span className="font-bold">{lead}</span>
                {rest}
              </>
            )}
          </span>
        </li>
      );
    })}
  </ul>
);

const StepsView = ({ cfg, look, step, setStep, onDone }) => {
  const total = cfg.chapters.length;
  const c = cfg.chapters[step];
  const last = step === total - 1;
  return (
    <>
      <div
        className="flex shrink-0 items-center justify-center gap-[7px] py-[13px]"
        aria-hidden="true"
      >
        {cfg.chapters.map((_, i) => (
          <span
            key={i}
            className={classNames(
              'h-[7px] rounded-full transition-all',
              i === step ? 'w-[22px] bg-brand-green' : 'w-[7px] bg-[#ebf1ec]'
            )}
          />
        ))}
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-8 pb-6 pt-2 max-sm:px-4">
        <div className="flex items-center gap-7 max-sm:flex-col max-sm:items-stretch max-sm:gap-4">
          <div
            aria-hidden="true"
            className="relative flex h-[180px] w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#c1d4c4] bg-[#ebf1ec] max-sm:h-24 max-sm:w-full"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 35%, rgba(56,116,64,0.12), transparent 70%)',
            }}
          >
            {c.icon && <span className="mb-8 text-[48px] leading-none max-sm:mb-0">{c.icon}</span>}
            <span
              className={classNames(
                'absolute bottom-3 left-3 right-3 text-center font-bold uppercase tracking-[1px] text-[#2a5730]',
                look.cardLabel
              )}
            >
              {c.label ?? c.title}
            </span>
            <span className="absolute -bottom-2 right-3 text-[60px] font-semibold leading-none text-brand-green/10">
              {step + 1}
            </span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2" aria-live="polite">
            <p
              className={classNames(
                'flex items-center gap-2 font-bold uppercase leading-[13px] tracking-[1px] text-brand-green',
                look.stepEyebrow
              )}
            >
              <span aria-hidden="true" className="h-0.5 w-[18px] rounded-sm bg-[#c1d4c4]" />
              Step {step + 1} of {total}
            </p>
            <h3 className="font-heading text-[26px] font-semibold leading-[32.5px] tracking-[-0.02em] text-[#111111] max-sm:text-[22px] max-sm:leading-7">
              <Heading text={c.heading ?? c.title} />
            </h3>
            <p className="text-[13px] leading-[18.5px] text-[#70706e]">{c.intro ?? c.desc}</p>
            {c.bullets && <Bullets items={c.bullets} look={look} />}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[rgba(28,42,33,0.06)] px-6 py-4 max-sm:px-4">
        <p className={classNames('text-[12px] font-medium leading-[15px]', look.footCount)}>
          Step {step + 1} of {total}
        </p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="flex h-[38px] items-center gap-1.5 rounded-[10px] border border-[#c6c6c3] px-[21px] text-[13px] font-semibold text-[#70706e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:opacity-60 max-sm:h-11"
          >
            <Img src={chevBack} w={13} h={13} />
            Back
          </button>
          <button
            type="button"
            onClick={() => (last ? onDone() : setStep(step + 1))}
            className="flex h-10 items-center gap-1.5 rounded-[10px] border border-[#2a5730] bg-brand-green px-[22px] text-[13px] font-semibold text-white shadow-[0_3px_0_0_#224626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green max-sm:h-11"
          >
            {last ? 'Done' : 'Next'}
            <Img src={chevNext} w={13} h={13} />
          </button>
        </div>
      </div>
    </>
  );
};

const TutorialDialog = ({ role, onClose, initialView }) => {
  const cfg = ROLE_TUTORIALS[role] ?? ROLE_TUTORIALS.talent;
  const look = LOOK[cfg.look];
  const total = cfg.chapters.length;
  const titleId = useId();
  const dialogRef = useRef(null);
  const [view, setView] = useState(initialView);
  const [chapter, setChapter] = useState(0);
  const [step, setStep] = useState(0);

  const close = useCallback(() => {
    log('close', role);
    onClose?.();
  }, [onClose, role]);

  useParentDialogA11y({ dialogRef, onClose: close });
  log('mount', { role, initialView, chapters: total });

  // Switching video -> steps unmounts the focused button; put focus back inside the dialog so Esc / Tab keep working.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (!dialogRef.current?.contains(document.activeElement)) {
        log('view changed, refocusing dialog', view);
        dialogRef.current?.querySelector(FOCUSABLE)?.focus();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [view]);

  const toSteps = () => {
    log('video -> step 1');
    setStep(0);
    setView('steps');
  };

  const onKeyDown = (e) => {
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const prev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!next && !prev) return;
    const delta = next ? 1 : -1;
    const clamp = (n) => Math.min(total - 1, Math.max(0, n));
    if (view === 'video') setChapter((c) => clamp(c + delta));
    else setStep((s) => clamp(s + delta));
    e.preventDefault();
  };

  return createPortal(
    <div
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1c2a21]/70 p-4 max-sm:p-2"
    >
      <div
        className={classNames(
          'relative flex max-h-full w-full flex-col',
          view === 'video' ? 'max-w-[600px]' : 'max-w-[680px]'
        )}
      >
        {cfg.decor && (
          // The talent Focused frames draw no sticker or stars.
          <div className={cfg.look === 'talent' ? 'focused:hidden' : 'contents'}>
            <TutorialDecor
              sticker={view === 'video' ? cfg.sticker : (cfg.stickerSteps ?? cfg.sticker)}
            />
          </div>
        )}
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={onKeyDown}
          className={classNames('flex min-h-0 w-full flex-1 flex-col overflow-hidden', look.dialog)}
        >
          <Header onClose={close} titleId={titleId} title={cfg.headerTitle} look={look} />
          {view === 'video' ? (
            <VideoView
              cfg={cfg}
              look={look}
              active={chapter}
              setActive={setChapter}
              onPlay={toSteps}
              onDone={toSteps}
            />
          ) : (
            <StepsView cfg={cfg} look={look} step={step} setStep={setStep} onDone={close} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

/**
 * @param {object} props
 * @param {string} props.role      key of ROLE_TUTORIALS (talent | parent | recruiter | institution | roleSelect | agency)
 * @param {boolean} [props.isOpen] default true (mount it conditionally, or pass isOpen)
 * @param {() => void} props.onClose
 * @param {'video'|'steps'} [props.initialView]
 */
export default function RoleTutorialModal({ role, isOpen = true, onClose, initialView = 'video' }) {
  if (!isOpen) return null;
  return <TutorialDialog role={role} onClose={onClose} initialView={initialView} />;
}
