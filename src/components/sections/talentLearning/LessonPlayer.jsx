import { useEffect, useRef, useState } from 'react';
import { debug } from '../../../utils/debug.js';
import { classNames } from '../../../utils/classNames.js';
import Button from '../../ui/Button.jsx';
import {
  CheckIcon,
  CourseCaptionsIcon,
  CourseExpandIcon,
  CourseNoteIcon,
  CoursePlayOutlineIcon,
  CourseQuizHelpIcon,
  CourseSendPlaneIcon,
  CourseVolumeIcon,
  ProfilePauseGlyph,
} from '../../shared/assets.jsx';
import buddyRobot from '../../../assets/talent-home/career-buddy-robot.webp';
import QuickCheck from './QuickCheck.jsx';
import { BackRow, CARD_INK, CARD_SOFT, CourseSticker, FOCUS, HEAD } from './CourseUi.jsx';
import { LESSON } from './talentLearningCourseData.js';
import { useLearningData } from './useLearningData.js';

const log = debug('LessonPlayer');

const TOKEN = { kw: 'text-[#84cc16]', fn: 'text-[#ffd86b]', tx: 'text-white' };

const CodeBox = () => (
  <div className="flex flex-col gap-[8px] rounded-[18px] border border-[#1c2a21] bg-[#1c2a21] px-[clamp(14px,1.4vw,24px)] py-[clamp(14px,1.27vw,22px)] text-[13px] leading-[1.19] font-medium @[760px]:absolute @[760px]:top-[10.5%] @[760px]:left-[4.3%] @[760px]:w-[345px] @[760px]:text-[17px]">
    {LESSON.code.map((line, i) => (
      <div key={i} className="flex gap-[8px] whitespace-pre">
        {line.map(([text, kind], j) => (
          <span key={j} className={TOKEN[kind]}>
            {text}
          </span>
        ))}
      </div>
    ))}
  </div>
);

const ResultTable = () => (
  <div className="flex w-full max-w-[234px] flex-col overflow-hidden rounded-[14px] bg-white @[760px]:absolute @[760px]:top-[18.4%] @[760px]:left-[59.8%]">
    <div className="grid grid-cols-3 bg-[#ebf1ec] py-[8px]">
      {LESSON.table.head.map((h) => (
        <span key={h} className="px-[14px] text-[13.5px] leading-[20px] font-bold text-[#2d5d33]">
          {h}
        </span>
      ))}
    </div>
    {LESSON.table.rows.map((row) => (
      <div
        key={row[0]}
        className={classNames('grid grid-cols-3 py-[8px]', row[3] && 'bg-[#ffd86b]/50')}
      >
        {row.slice(0, 3).map((cell, i) => (
          <span
            key={i}
            className="px-[14px] text-[13.5px] leading-[20px] font-medium text-[#1c2a21]"
          >
            {cell}
          </span>
        ))}
      </div>
    ))}
  </div>
);

const ControlButton = ({ label, pressed, onClick, children, className }) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={pressed}
    onClick={onClick}
    className={classNames(
      'flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-white',
      FOCUS,
      className
    )}
  >
    {children}
  </button>
);

/*
 * VideoPlayer — the demo lesson video (no media is published). The controls work on their own state: Play / Pause swaps its label, the progress bar
 * is clickable and keys (arrows) move the position, the speed chip cycles 1x / 1.25x / 1.5x / 2x, Captions shows a caption line, Volume mutes,
 * Full screen asks the browser to expand the player. The clock follows the position (14:30 long).
 */
const TOTAL_SECONDS = 14 * 60 + 30;
const clock = (sec) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

const VideoPlayer = () => {
  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState(11 * 60 + 48);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [captions, setCaptions] = useState(false);
  const [muted, setMuted] = useState(false);
  const frameRef = useRef(null);
  const pct = (position / TOTAL_SECONDS) * 100;

  const seekTo = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const next = Math.round(
      Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * TOTAL_SECONDS
    );
    log('seek', next);
    setPosition(next);
  };

  return (
    <div
      ref={frameRef}
      className={classNames('overflow-hidden rounded-[26px] bg-[#1c2a21]', CARD_INK)}
    >
      <div className="@container relative bg-[#1c2a21]">
        <div className="flex flex-col gap-[14px] p-[clamp(14px,1.3vw,22px)] @[760px]:block @[760px]:h-[clamp(300px,22vw,380px)] @[760px]:p-0">
          <CodeBox />
          <ResultTable />
          <CourseSticker
            rotate="playful:rotate-[5deg]"
            textClass="text-[12px]"
            className="self-start @[760px]:absolute @[760px]:top-[73.7%] @[760px]:left-[59.8%]"
          >
            {LESSON.tableTag}
          </CourseSticker>
        </div>
        {captions ? (
          <p className="m-0 bg-black/60 px-[14px] py-[6px] text-center font-sans text-[13px] leading-[18px] text-white">
            {LESSON.caption}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-[14px] bg-[#1c2a21] pt-[12px] pr-[18px] pb-[14px] pl-[18px]">
        <button
          type="button"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => {
            log('play / pause', !playing);
            setPlaying((v) => !v);
          }}
          className={classNames(
            'flex size-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#ffd86b] text-[#1c2a21]',
            FOCUS
          )}
        >
          {playing ? (
            <ProfilePauseGlyph className="size-[16px]" />
          ) : (
            <CoursePlayOutlineIcon className="size-[14px]" />
          )}
        </button>
        <span className="shrink-0 text-[13px] leading-[15.5px] font-semibold whitespace-nowrap text-white">
          {clock(position)} / {clock(TOTAL_SECONDS)}
        </span>
        <span
          role="slider"
          tabIndex={0}
          aria-label="Video position"
          aria-valuemin={0}
          aria-valuemax={TOTAL_SECONDS}
          aria-valuenow={position}
          aria-valuetext={clock(position)}
          onClick={seekTo}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') setPosition((p) => Math.min(TOTAL_SECONDS, p + 10));
            if (event.key === 'ArrowLeft') setPosition((p) => Math.max(0, p - 10));
          }}
          className={classNames(
            'relative flex h-[24px] min-w-[24px] flex-1 cursor-pointer items-center',
            FOCUS
          )}
        >
          <span className="relative block h-[6px] w-full overflow-hidden rounded-full bg-white/20">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[#387440]"
              style={{ width: `${pct}%` }}
            />
          </span>
        </span>
        <button
          type="button"
          aria-label={`Playback speed ${LESSON.speeds[speedIndex]}`}
          onClick={() => {
            const next = (speedIndex + 1) % LESSON.speeds.length;
            log('speed', LESSON.speeds[next]);
            setSpeedIndex(next);
          }}
          className={classNames(
            'hidden min-h-[24px] shrink-0 cursor-pointer rounded-full border border-solid border-white/40 bg-transparent px-[9px] py-[3px] text-[12.5px] leading-[14.9px] font-bold text-white sm:inline-block',
            FOCUS
          )}
        >
          {LESSON.speeds[speedIndex]}
        </button>
        <ControlButton
          label="Captions"
          pressed={captions}
          onClick={() => {
            log('captions', !captions);
            setCaptions((v) => !v);
          }}
          className={classNames('max-sm:hidden', captions && 'bg-white/20')}
        >
          <CourseCaptionsIcon className="size-[18px]" />
        </ControlButton>
        <ControlButton
          label={muted ? 'Unmute' : 'Mute'}
          pressed={muted}
          onClick={() => {
            log('mute', !muted);
            setMuted((v) => !v);
          }}
          className={classNames('max-sm:hidden', muted && 'opacity-50')}
        >
          <CourseVolumeIcon className="size-[18px]" />
        </ControlButton>
        <ControlButton
          label="Full screen"
          onClick={() => {
            log('full screen');
            const el = frameRef.current;
            if (document.fullscreenElement) document.exitFullscreen?.();
            else el?.requestFullscreen?.().catch(() => {});
          }}
        >
          <CourseExpandIcon className="size-[18px]" />
        </ControlButton>
      </div>
    </div>
  );
};

const QuickCheckGate = ({ onTake }) => (
  <div className="flex flex-wrap items-center gap-[16px] rounded-[20px] border-[1.2px] border-[#c8951a] bg-[#faf4e8] px-[18px] py-[16px]">
    <span
      className={classNames(
        'flex size-[48px] shrink-0 items-center justify-center rounded-[14px] border border-[rgba(28,42,33,0.1)] bg-[#ffd86b] playful:rotate-[6deg] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[4px_4px_0_rgba(28,42,33,0.45),0_10px_24px_rgba(28,42,33,0.06)]'
      )}
    >
      <CourseQuizHelpIcon className="size-[22px] text-[#1c2a21]" />
    </span>
    <span className="flex min-w-0 flex-1 basis-[200px] flex-col gap-[2px]">
      <span className="text-[15px] leading-[17.9px] font-semibold text-[#1c2a21]">
        {LESSON.gate.title}
      </span>
      <span className="text-[13px] leading-[15.5px] text-[#595959]">{LESSON.gate.body}</span>
    </span>
    <Button variant="primary" size="sm" onClick={onTake} className="max-sm:w-full">
      {LESSON.gate.cta}
    </Button>
  </div>
);

const ModuleList = ({ progress = LESSON.progress }) => {
  return (
    <section
      className={classNames(
        'flex flex-col gap-[16px] rounded-[22px] px-[14px] pt-[18px] pb-[14px]',
        CARD_SOFT
      )}
    >
      <div className="flex flex-col gap-[6px] px-[4px] pb-[8px]">
        <h2 className={classNames(HEAD, 'text-[19px] leading-[1.25] text-[#1c2a21]')}>
          {progress.title}
        </h2>
        <span className="block h-[8px] w-full overflow-hidden rounded-full bg-[#e1eae2]">
          <span
            className="block h-full rounded-full bg-[#387440]"
            style={{ width: `${progress.pct}%` }}
          />
        </span>
        <span className="text-[12.5px] leading-[14.9px] font-medium text-[#737373]">
          {progress.summary}
        </span>
      </div>
      <ol className="flex flex-col gap-[clamp(8px,0.926vw,16px)]">
        {progress.modules.map((m) => (
          <li
            key={m.title}
            className={classNames(
              'flex items-center gap-[10px] rounded-[12px] py-[9px] pr-[10px] pl-[8px]',
              m.state === 'current' && 'border border-[#387440] bg-[#ebf1ec] playful:border-[1.2px]'
            )}
          >
            <span
              className={classNames(
                'flex size-[26px] shrink-0 items-center justify-center rounded-full text-[11.5px] max-lg:text-[12px] leading-[13.7px] font-bold',
                m.state === 'done' &&
                  'border border-[rgba(28,42,33,0.12)] bg-[#387440] text-white playful:border-[1.2px] playful:border-[#1c2a21]',
                m.state === 'current' &&
                  'border border-[rgba(28,42,33,0.12)] bg-[#ffd86b] text-[#1c2a21] playful:border-[1.2px] playful:border-[#1c2a21]',
                m.state === 'todo' && 'border-[1.2px] border-[#c1d4c4] bg-white text-[#737373]'
              )}
            >
              {m.state === 'done' ? <CheckIcon className="size-[13px]" /> : null}
              {m.state === 'current' ? <CoursePlayOutlineIcon className="size-[11px]" /> : null}
              {m.state === 'todo' ? m.n : null}
            </span>
            <span
              className={classNames(
                'min-w-0 flex-1 truncate text-[14px] leading-[16.7px]',
                m.state === 'current' ? 'font-semibold text-[#1c2a21]' : 'font-medium',
                m.state === 'todo' ? 'text-[#737373]' : 'text-[#1c2a21]'
              )}
            >
              {m.title}
            </span>
            {m.right ? (
              <span className="shrink-0 text-[11.5px] max-lg:text-[12px] leading-[13.7px] font-semibold whitespace-nowrap text-[#2d5d33]">
                {m.right}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
};

// "Stuck? Ask Career Buddy": sending (button or Enter) opens the Career Buddy chat on this page
// (`?new=chat`, rendered by AskBuddyFab), the same chat the Ask Buddy button opens.
const AskBuddy = ({ placeholder = LESSON.buddy.placeholder, onAsk }) => (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      log('ask career buddy: open chat');
      onAsk?.();
    }}
    className={classNames(
      'flex flex-col gap-[10px] rounded-[22px] bg-[#387440] p-[16px]',
      CARD_INK
    )}
  >
    <div className="flex items-center gap-[10px]">
      <img
        src={buddyRobot}
        alt=""
        width={32}
        height={32}
        draggable="false"
        className="size-[32px] shrink-0 rounded-full object-cover"
      />
      <span className="min-w-0 truncate text-[15px] leading-[17.9px] font-semibold text-white">
        {LESSON.buddy.title}
      </span>
    </div>
    <div className="flex items-center gap-[8px] rounded-full bg-white py-[10px] pr-[10px] pl-[14px]">
      <input
        type="text"
        aria-label={LESSON.buddy.title}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[13px] leading-[15.5px] text-[#1c2a21] outline-none placeholder:text-[#737373]"
      />
      <button
        type="submit"
        aria-label={LESSON.buddy.title}
        className={classNames(
          'flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#ffd86b] text-[#1c2a21]',
          FOCUS
        )}
      >
        <CourseSendPlaneIcon className="size-[14px]" />
      </button>
    </div>
  </form>
);

/*
 * LessonPlayer — ML-03 "Lesson player · SQL Module 4" (`?view=lesson`); hosts QuickCheck (`?quick=…`).
 * Focused 8110:11625 / Playful 7524:306.
 */
/*
 * Live lesson (training API). Courses carry only `totalModules` — no lesson media and no quick-check
 * questions — so the player shows the real course / module / progress and an honest "no content yet"
 * panel. ⚠️ INTERIM: "Mark module done" records progress (POST /training/progress) until the backend
 * serves quiz questions; Figma's rule is "marked done when you pass the check".
 */
const LiveLesson = ({ learning, data }) => {
  const card = data.selectedCourse;
  const e = card ? data.enrolmentFor(card.id) : null;
  const [saving, setSaving] = useState(false);
  const goBack = () => learning.update({ view: 'course', quick: null });

  if (data.loading) return null;
  if (!card || !e) {
    return (
      <section className="flex flex-col gap-[16px]">
        <BackRow
          label="Back to My Learning"
          crumb=""
          onClick={() => learning.update({ view: null })}
        />
        <p className="m-0 font-sans text-[15px] text-[#595959]">
          Start this course from its overview to open the lessons.
        </p>
      </section>
    );
  }
  const total = e.totalModules || card.totalModules || 1;
  const finished = e.status === 'completed' || e.completedCount >= total;
  const current = finished ? total : e.nextModule || 1;
  const progress = {
    title: LESSON.progress.title,
    pct: e.pct,
    summary: `${e.completedCount} of ${total} modules done · ${e.pct}%`,
    modules: Array.from({ length: total }, (_, i) => {
      const n = i + 1;
      const state =
        n <= e.completedCount ? 'done' : n === current && !finished ? 'current' : 'todo';
      return { n, title: `Module ${n}`, state };
    }),
  };
  const markDone = async () => {
    setSaving(true);
    const res = await data.completeModule(card.id);
    setSaving(false);
    if (res?.isComplete) learning.update({ view: 'certificates' });
  };

  return (
    <section
      className="flex min-w-0 flex-col gap-[clamp(12px,0.93vw,16px)]"
      data-testid="lesson-player"
    >
      <BackRow
        label={card.title}
        crumb={finished ? '·  Completed' : `·  Module ${current} of ${total}`}
        onClick={goBack}
      />
      <div className="flex min-w-0 flex-col gap-[16px] lg:flex-row lg:items-start lg:gap-[clamp(16px,1.39vw,24px)]">
        <div className="flex min-w-0 flex-1 flex-col gap-[16px]">
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-[10px] rounded-[26px] bg-[#1c2a21] p-[24px] text-center">
            <p className="m-0 font-sans text-[16px] font-semibold text-white">
              {finished ? 'You finished this course' : `Module ${current}`}
            </p>
            <p className="m-0 max-w-[460px] font-sans text-[13.5px] leading-[1.45] text-[#c1d4c4]">
              {card.externalUrl
                ? `This course is hosted by ${card.provider}. Learn there, then come back to record your progress.`
                : 'Lesson videos for this course aren’t published yet.'}
            </p>
            {card.externalUrl ? (
              <a
                href={card.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={classNames(
                  'mt-[4px] rounded-full bg-[#ffd86b] px-[18px] py-[10px] font-sans text-[14px] font-semibold text-[#1c2a21]',
                  FOCUS
                )}
              >
                Open on {card.provider}
              </a>
            ) : null}
          </div>
          <h1
            className={classNames(
              HEAD,
              'm-0 text-[clamp(22px,1.62vw,28px)] leading-[1.25] tracking-[-0.01em] text-[#1c2a21]'
            )}
          >
            {card.title}
          </h1>
          {!finished ? (
            <div className="flex flex-wrap items-center gap-[12px] rounded-[18px] border border-[#eedeb8] bg-[#faf4e8] px-[16px] py-[14px]">
              <span className="min-w-0 flex-1 font-sans text-[13.5px] leading-[1.4] text-[#595959]">
                Done with module {current}? Record it to move your progress on.
              </span>
              <Button variant="primary" size="sm" onClick={markDone} disabled={saving}>
                {saving ? 'Saving…' : `Mark module ${current} done`}
              </Button>
            </div>
          ) : null}
        </div>
        <aside className="flex min-w-0 flex-col gap-[16px] lg:w-[clamp(300px,20.83vw,360px)] lg:shrink-0">
          <ModuleList progress={progress} />
          <AskBuddy
            placeholder={`“Explain module ${current} of ${card.title} simply”`}
            onAsk={() => learning.update({ new: 'chat' })}
          />
        </aside>
      </div>
    </section>
  );
};

const LessonPlayer = ({ learning }) => {
  const data = useLearningData();
  const [tab, setTab] = useState(LESSON.tabs[0]);

  useEffect(() => {
    log('mount', { quick: learning?.quick });
  }, [learning?.quick]);

  if (data.live && !learning?.quick) return <LiveLesson learning={learning} data={data} />;

  if (learning?.quick) {
    log('branch: quick check', learning.quick);
    return <QuickCheck learning={learning} />;
  }

  const goBack = () => {
    log('back -> course');
    learning.update({ view: 'course', quick: null });
  };
  const takeQuickCheck = () => {
    log('take quick check');
    learning.update({ quick: 'question' });
  };

  return (
    <section
      data-testid="lesson-player"
      className="flex min-w-0 flex-col gap-[clamp(14px,1.39vw,24px)]"
    >
      <BackRow label={LESSON.backLabel} crumb={LESSON.crumb} onClick={goBack} />
      <div className="flex min-w-0 flex-col gap-[16px] lg:flex-row lg:items-start lg:gap-[clamp(16px,1.39vw,24px)]">
        <div className="flex min-w-0 flex-1 flex-col gap-[16px]">
          <VideoPlayer />
          <h1
            className={classNames(
              HEAD,
              'text-[clamp(20px,1.56vw,27px)] leading-[1.2] text-[#1c2a21]'
            )}
          >
            {LESSON.title}
          </h1>
          <QuickCheckGate onTake={takeQuickCheck} />
          <div role="tablist" className="flex gap-[4px] overflow-x-auto border-b border-[#e1eae2]">
            {LESSON.tabs.map((t) => {
              const on = t === tab;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(t)}
                  className={classNames(
                    '-mb-px shrink-0 cursor-pointer px-[14px] pt-[8px] pb-[10px] text-[14.5px] leading-[17.3px] whitespace-nowrap',
                    FOCUS,
                    on
                      ? 'border-b-2 border-[#1c2a21] font-semibold text-[#1c2a21]'
                      : 'font-medium text-[#737373]'
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>
          {tab === LESSON.tabs[0] ? (
            <div
              role="tabpanel"
              className="flex items-start gap-[10px] rounded-[16px] border border-[#e1eae2] bg-white px-[16px] py-[14px]"
            >
              <CourseNoteIcon className="mt-px size-[16px] shrink-0 text-[#595959]" />
              <p className="min-w-0 text-[14px] leading-[16.7px] text-[#1c2a21]">{LESSON.note}</p>
            </div>
          ) : null}
          {tab === LESSON.tabs[1] ? (
            <ol
              role="tabpanel"
              aria-label="Transcript"
              className="m-0 flex list-none flex-col gap-[4px] rounded-[16px] border border-[#e1eae2] bg-white p-[8px]"
            >
              {LESSON.transcript.map(([time, text]) => (
                <li
                  key={time}
                  className="flex gap-[12px] rounded-[10px] px-[10px] py-[8px] text-[14px] leading-[20px] text-[#1c2a21]"
                >
                  <span className="w-[44px] shrink-0 font-semibold text-[#387440]">{time}</span>
                  <span className="min-w-0">{text}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {tab === LESSON.tabs[2] ? (
            <div
              role="tabpanel"
              aria-label="Resources"
              className="flex flex-col gap-[8px] rounded-[16px] border border-[#e1eae2] bg-white p-[8px]"
            >
              {LESSON.resources.map((r) => (
                <a
                  key={r.id}
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classNames(
                    'flex min-h-[24px] flex-col gap-[2px] rounded-[10px] px-[10px] py-[8px] no-underline hover:bg-[#f8f8f4]',
                    FOCUS
                  )}
                >
                  <span className="text-[14px] leading-[20px] font-semibold text-[#387440]">
                    {r.title}
                  </span>
                  <span className="text-[13px] leading-[18px] text-[#737373]">{r.meta}</span>
                </a>
              ))}
              <p className="m-0 px-[10px] pb-[4px] text-[12px] leading-[16px] text-[#737373]">
                {LESSON.resourcesNote}
              </p>
            </div>
          ) : null}
        </div>
        <aside className="flex min-w-0 flex-col gap-[16px] lg:w-[clamp(300px,20.83vw,360px)] lg:shrink-0">
          <ModuleList />
          <AskBuddy onAsk={() => learning.update({ new: 'chat' })} />
        </aside>
      </div>
    </section>
  );
};

export default LessonPlayer;
