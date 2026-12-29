import { useEffect, useRef } from 'react';
import { classNames } from '../../../../utils/classNames.js';
import { FOCUS, GLASS } from './MapControls.jsx';
import { TOUR } from './talentMapData.js';

/* Auto tour overlay: live chip, exit button, caption with progress and three big counters. */
const KioskOverlay = ({ step, onExit }) => {
  const exit = useRef(null);
  const data = TOUR[step - 1];

  useEffect(() => {
    exit.current?.focus({ preventScroll: true });
  }, []);

  // Exit is the only control while the tour runs, so Tab stays on it.
  const trap = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      exit.current?.focus();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Auto tour"
      onKeyDown={trap}
      className="contents"
    >
      <div className="absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2 md:inset-x-16 md:top-12">
        <span
          className={classNames(
            GLASS,
            'flex items-center gap-2 rounded-full py-2 pl-3 pr-[14px] text-[11px] font-semibold uppercase leading-[13px] tracking-[0.1em] text-white/85'
          )}
        >
          <span className="size-[7px] rounded-full bg-[#ff8a65]" />
          Live tour · Ghana Talent Hub
        </span>
        <button
          ref={exit}
          type="button"
          onClick={onExit}
          className={classNames(
            GLASS,
            FOCUS,
            'flex min-h-11 cursor-pointer items-center gap-[10px] rounded-full py-2 pl-4 pr-2 font-sans text-[13px] font-semibold leading-4 text-white xl:min-h-[37px]'
          )}
        >
          Exit tour
          <kbd className="rounded-[6px] bg-white/10 px-2 py-[3px] font-sans text-[11px] font-semibold text-white/70">
            Esc
          </kbd>
        </button>
      </div>

      <div
        aria-live="polite"
        className="relative z-10 flex flex-col-reverse gap-4 px-4 pb-3 xl:absolute xl:inset-x-16 xl:bottom-[104px] xl:flex-row xl:items-end xl:justify-between xl:p-0"
      >
        <div
          className={classNames(
            GLASS,
            'flex flex-col gap-[14px] rounded-[20px] p-5 md:px-8 md:py-7 xl:w-[620px]'
          )}
        >
          <div className="flex items-center gap-[10px] text-[12px] font-semibold uppercase tracking-[0.1em]">
            <span className="text-white/50">
              0{step} / 0{TOUR.length}
            </span>
            <span className="h-[2px] w-4" style={{ background: data.color }} />
            <span style={{ color: data.color }}>{data.tag}</span>
          </div>
          <h2 className="m-0 font-heading text-[26px] font-semibold leading-[1.1] text-white md:text-[36px] xl:text-[44px]">
            {data.title[0]} <br className="max-sm:hidden" />
            {data.title[1]}
          </h2>
          <p className="m-0 text-[15px] leading-[22px] text-white/65 md:text-[17px]">{data.sub}</p>
          <div className="flex gap-[6px] pt-[6px]" aria-hidden="true">
            {TOUR.map((s, i) => (
              <span
                key={s.tag}
                className="h-1 w-[72px] overflow-hidden rounded-[2px] bg-white/[.14]"
              >
                <span
                  key={`${i}-${step}`}
                  className={classNames(
                    'block h-full bg-white',
                    i + 1 < step ? 'w-full' : i + 1 === step ? 'tm-progress' : 'w-0'
                  )}
                />
              </span>
            ))}
          </div>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-3 xl:flex xl:flex-col xl:gap-7">
          {data.stats.map(([value, label, color]) => (
            <div key={label} className="flex gap-2 md:gap-4">
              <span className="w-[3px] shrink-0 rounded-[2px]" style={{ background: color }} />
              <div className="flex min-w-0 flex-col-reverse justify-end gap-1">
                <dt className="text-[10px] font-semibold uppercase leading-[13px] tracking-[0.1em] text-white/55 md:text-[11px]">
                  {label}
                </dt>
                <dd className="m-0 font-heading text-[30px] font-semibold leading-[1.1] text-white md:text-[52px]">
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};

export default KioskOverlay;
