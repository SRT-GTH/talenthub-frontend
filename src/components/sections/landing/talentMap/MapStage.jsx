import { useCallback, useEffect, useRef, useState } from 'react';
import { classNames } from '../../../../utils/classNames.js';
import KioskOverlay from './KioskOverlay.jsx';
import MapDataText from './MapDataText.jsx';
import { FOCUS, GLASS, Legend, ToolRail, ViewTabs } from './MapControls.jsx';
import { ArrowLink, CityCard, JobsPanel, LayersPanel, RegionPanel, Ticker } from './MapPanels.jsx';
import { DETAIL_ZOOM, desktopRadius } from './mapDraw.js';
import { MIN_ZOOM } from './mapEngine.js';
import { GHANA_CITIES, WORLD_MOVES } from './talentMapData.js';
import useTalentMap from './useTalentMap.js';
import arrowIcon from '../../../../assets/talentMap/spin-arrow-left.svg';
import './talentMap.css';

const SpinButton = ({ direction, onClick, className }) => (
  <button
    type="button"
    aria-label={direction < 0 ? 'Spin the map west' : 'Spin the map east'}
    onClick={onClick}
    className={classNames(
      FOCUS,
      'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[.14] bg-[#06120b]/70 hover:bg-[#14301f]',
      className
    )}
  >
    <img
      src={arrowIcon}
      alt=""
      className={classNames('size-[18px]', direction > 0 && 'rotate-180')}
    />
  </button>
);

function hintText({ wheelHint, zoom, ui }) {
  if (wheelHint) return ['Hold Ctrl (⌘ on Mac) and scroll to zoom'];
  if (!ui.ghana && !ui.flat && zoom > 1.6 && zoom < DETAIL_ZOOM)
    return ['Press + again to dive into Ghana'];
  if (!ui.ghana && zoom < 0.8) return ['World view · 23 destinations in 14 countries'];
  return ['Drag the globe or press ← → to spin', 'Drag the globe to spin · tap a city'];
}

/* The dark, full-width map at the top of the page. */
const MapStage = () => {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const chipsRef = useRef(null);
  const [maxZoom, setMaxZoom] = useState(20);
  const cardCity = useRef(null);
  const maxRef = useRef(20);

  /* Runs every drawn frame: keeps the city card beside its dot and the world totals around the globe. */
  const onAnchor = useCallback((drawer) => {
    const { width, height, radius, desktop, centre } = drawer.size();
    const stage = stageRef.current;
    if (stage && desktop) stage.style.setProperty('--globe-r', `${Math.round(radius)}px`);
    if (chipsRef.current && desktop) {
      chipsRef.current.style.setProperty('--cx', `${centre[0]}px`);
      chipsRef.current.style.setProperty('--cy', `${centre[1]}px`);
      chipsRef.current.style.setProperty('--k', String(radius / 450));
    }
    const card = cardRef.current;
    if (!card) return;
    const point = desktop ? drawer.locate(cardCity.current) : null;
    if (!point) {
      card.style.visibility = desktop ? 'hidden' : 'visible';
      card.style.transform = '';
      return;
    }
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    let x = point[0] - 64 - w;
    if (x < 380) x = point[0] + 64;
    x = Math.min(x, width - w - 8);
    const y = Math.max(180, Math.min(point[1] - h / 2, height - h - 200));
    card.style.visibility = 'visible';
    card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }, []);

  const map = useTalentMap(canvasRef, { onAnchor });
  const { ui, zoom, hover, wheelHint, reduce, paused, actions } = map;
  const touring = ui.tour > 0;
  const shownCity = hover || ui.city;
  const showZoom = !ui.ghana && zoom < DETAIL_ZOOM && Math.abs(zoom - 1) > 0.04;
  const [hint, touchHint] = hintText({ wheelHint, zoom, ui });
  const worldView = !ui.ghana && !ui.flat && zoom < 0.8 && ui.view === 'beams';

  useEffect(() => {
    cardCity.current = shownCity;
  }, [shownCity]);

  /* The furthest zoom depends on the canvas size. */
  useEffect(() => {
    const canvas = canvasRef.current;
    const measure = () => {
      const desktop = window.innerWidth >= 1280;
      const r = desktop
        ? desktopRadius(canvas.clientWidth, canvas.clientHeight)
        : Math.min(canvas.clientWidth, canvas.clientHeight) * 0.46;
      const target = desktop
        ? canvas.clientHeight * 0.71
        : Math.min(canvas.clientHeight * 0.86, canvas.clientWidth * 1.3);
      maxRef.current = Math.max(DETAIL_ZOOM + 1, target / (r * 0.1122)) * 1.4;
      setMaxZoom(maxRef.current);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const closePanel = () => {
    actions.togglePanel(false);
    stageRef.current?.querySelector('[data-layers-button]')?.focus({ preventScroll: true });
  };
  const exitTour = () => {
    actions.stopTour();
    window.setTimeout(
      () => stageRef.current?.querySelector('[data-tour-button]')?.focus({ preventScroll: true }),
      80
    );
  };

  /* While touring, the stage covers the window: lock the page behind it. */
  useEffect(() => {
    if (!touring) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [touring]);

  /* ?idle=60 starts the tour after that many seconds without input (event screens). */
  const startTour = useRef(actions.startTour);
  useEffect(() => {
    startTour.current = actions.startTour;
  });
  useEffect(() => {
    const idle = Number(new URLSearchParams(window.location.search).get('idle'));
    if (!(idle > 0) || touring) return undefined;
    let timer = 0;
    const arm = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => startTour.current(), idle * 1000);
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [touring]);

  /* Keyboard: Esc always; arrows and letter shortcuts while the map is on screen and no field has focus. */
  const keys = useRef(null);
  useEffect(() => {
    keys.current = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([inert]):not(.contents)'))
        return;
      if (event.key === 'Escape') {
        if (touring) exitTour();
        else if (ui.panel) closePanel();
        else actions.clearHover();
        return;
      }
      if (touring || !actions.isMapInView()) return;
      const target = event.target;
      if (target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      // Outside the stage only a page with nothing focused listens, so keys never hijack the rest of the page.
      if (target !== document.body && !stageRef.current.contains(target)) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        actions.spin(event.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        if (target !== canvasRef.current) return;
        event.preventDefault();
        actions.tilt(event.key === 'ArrowUp' ? 1 : -1);
        return;
      }
      const map = {
        '+': actions.zoomIn,
        '=': actions.zoomIn,
        '-': actions.zoomOut,
        _: actions.zoomOut,
        f: actions.toggleFlat,
        g: actions.toggleGhana,
        l: actions.togglePanel,
        t: actions.startTour,
        0: actions.home,
      };
      const run = map[event.key.toLowerCase()];
      if (run) {
        event.preventDefault();
        run();
      }
    };
  });
  useEffect(() => {
    const listen = (event) => keys.current?.(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const chrome = touring ? 'hidden' : '';
  // The desktop frames draw the spin arrows only on the resting globe; smaller screens always keep them.
  const spinRest = (ui.flat || ui.ghana || ui.panel || showZoom) && 'xl:hidden';

  return (
    <section
      ref={stageRef}
      aria-label="Live talent map"
      data-tour={touring || undefined}
      className={classNames(
        'tm-stage overflow-hidden bg-[#030906] font-sans text-white',
        touring
          ? 'fixed inset-0 z-[60] flex flex-col overflow-y-auto'
          : 'relative flex flex-col pt-[72px] md:pt-[88px] xl:block xl:h-[clamp(860px,100svh,1080px)] xl:pt-0'
      )}
    >
      <div aria-hidden="true" className="tm-dots pointer-events-none absolute inset-0" />

      <header
        className={classNames(
          'relative z-10 flex flex-col items-start gap-[10px] px-5 pt-4 md:px-10 xl:absolute xl:left-[64px] xl:top-[140px] xl:w-[330px] xl:p-0',
          chrome
        )}
      >
        <p className="m-0 flex items-center gap-2 text-[11px] font-semibold uppercase leading-[13px] tracking-[0.1em] text-white/70">
          <span className="size-[7px] shrink-0 rounded-full bg-[#a8e063] shadow-[0_0_0_3px_rgba(168,224,99,0.3)]" />
          Live talent map · shown 15 min late
        </p>
        <h1 className="m-0 font-heading text-[36px] font-semibold leading-none tracking-[-0.02em] text-white min-[400px]:text-[44px]">
          Ghana’s talent,
          <br />
          <span className="text-[#ffd86b]">live.</span>
        </h1>
        <p className="m-0 max-w-[420px] text-[15px] leading-[22px] text-white/[.62]">
          Every beam is a Ghanaian talent matched to a job somewhere in Africa or beyond. No names,
          ever.
        </p>
        <ArrowLink href="#skills" className="py-1 text-[14px] font-bold text-[#ffd86b] max-xl:py-3">
          See where my skills are wanted
        </ArrowLink>
      </header>

      <div
        className={classNames(
          'relative z-10 flex justify-center px-4 pt-4 xl:absolute xl:left-1/2 xl:top-[128px] xl:-translate-x-1/2 xl:p-0',
          chrome
        )}
      >
        <ViewTabs view={ui.view} onChange={actions.setView} />
      </div>

      <div
        className={
          touring
            ? 'relative min-h-[280px] flex-1 xl:absolute xl:inset-0'
            : 'relative mt-3 h-[min(100vw,70svh)] min-h-[300px] md:h-[min(80vw,640px)] xl:absolute xl:inset-0 xl:mt-0 xl:h-auto'
        }
      >
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label="Interactive globe of Ghanaian talent matched to jobs. Left and right arrows spin it, up and down tilt it, plus and minus zoom."
          aria-describedby="talent-map-data"
          className={classNames(
            'tm-canvas absolute inset-0 size-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#ffd86b]'
          )}
        />
        {worldView && !touring ? (
          <ul ref={chipsRef} className="tm-moves m-0 hidden list-none p-0 xl:block">
            {WORLD_MOVES.map((move) => (
              <li
                key={move.id}
                className={classNames(GLASS, 'absolute rounded-[10px] px-3 py-2')}
                style={{ '--dx': move.at[0] - 864, '--dy': move.at[1] - 610 }}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-white/55">
                  {move.label}
                </span>
                <span className="text-[14px] font-semibold text-white">{move.value}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {worldView && !touring ? (
        <ul className="relative z-10 m-0 grid list-none grid-cols-2 gap-2 px-4 py-0 sm:grid-cols-4 xl:hidden">
          {WORLD_MOVES.map((move) => (
            <li key={move.id} className={classNames(GLASS, 'rounded-[10px] px-3 py-2')}>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-white/55">
                {move.label}
              </span>
              <span className="text-[14px] font-semibold text-white">{move.value}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div
        className={classNames(
          'relative z-10 flex items-center justify-between gap-2 px-4 pt-3 xl:contents',
          chrome
        )}
      >
        <SpinButton
          direction={-1}
          onClick={() => actions.spin(-1)}
          className={classNames(
            'xl:absolute xl:left-[max(372px,calc(50%-var(--globe-r,450px)-42px))] xl:top-[calc(56.5%-22px)] xl:z-10',
            spinRest,
            chrome
          )}
        />
        <p
          className={classNames(
            'm-0 flex min-w-0 items-center gap-2 rounded-[22px] border px-[14px] py-2 text-center text-[11px] font-bold uppercase leading-[14px] tracking-[0.08em] text-white/90 xl:absolute xl:bottom-[186px] xl:left-1/2 xl:z-10 xl:-translate-x-1/2 xl:whitespace-nowrap xl:rounded-full xl:text-[12px]',
            hint.startsWith('Drag') ? 'border-[#ffd86b]/55' : 'border-white/[.14]',
            'bg-[#06120b]/[.78]',
            chrome
          )}
        >
          <span className="size-[6px] shrink-0 rounded-full bg-[#ffd86b]" />
          <span className={touchHint ? 'max-xl:hidden' : undefined}>{hint}</span>
          {touchHint ? <span className="xl:hidden">{touchHint}</span> : null}
        </p>
        <SpinButton
          direction={1}
          onClick={() => actions.spin(1)}
          className={classNames(
            'xl:absolute xl:right-[max(372px,calc(50%-var(--globe-r,450px)-42px))] xl:top-[calc(56.5%-22px)] xl:z-10',
            spinRest,
            chrome
          )}
        />
      </div>

      <div
        className={classNames(
          'relative z-20 flex justify-center px-4 pt-3 xl:absolute xl:right-[40px] xl:top-[128px] xl:p-0',
          chrome
        )}
      >
        <ToolRail ui={ui} zoom={zoom} maxZoom={maxZoom} actions={actions} />
      </div>

      {showZoom && !touring ? (
        <div className="relative z-10 flex justify-center px-4 pt-3 xl:absolute xl:right-[40px] xl:top-[448px] xl:p-0">
          <div className={classNames(GLASS, 'flex items-center gap-2 rounded-full py-2 pl-3 pr-3')}>
            <span aria-hidden="true" className="h-1 w-16 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-[#a8e063]"
                style={{
                  width: `${Math.max(8, Math.min(100, (Math.log(zoom / MIN_ZOOM) / Math.log(1.7 / MIN_ZOOM)) * 100))}%`,
                }}
              />
            </span>
            <span className="text-[12px] font-semibold leading-[14px]">
              <span className="sr-only">Zoom </span>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={actions.resetZoom}
              aria-label="Reset zoom"
              className={classNames(
                FOCUS,
                'cursor-pointer border-0 bg-transparent p-0 font-sans text-[12px] font-medium leading-[14px] text-white/55 hover:text-white max-xl:-my-2 max-xl:min-h-11 max-xl:px-2'
              )}
            >
              Reset
            </button>
          </div>
        </div>
      ) : null}

      {shownCity && !(ui.view === 'flows' && GHANA_CITIES.includes(shownCity)) ? (
        <div
          ref={cardRef}
          className={classNames(
            'z-30 px-4 pt-3 xl:invisible xl:absolute xl:left-0 xl:top-0 xl:w-[261px] xl:p-0',
            'relative',
            touring && 'max-xl:hidden'
          )}
        >
          <CityCard city={shownCity} />
        </div>
      ) : null}

      {ui.panel && !touring ? (
        <LayersPanel
          layers={ui.layers}
          actions={actions}
          onClose={closePanel}
          className="relative z-30 mx-auto mt-3 w-[calc(100%-32px)] max-w-[360px] xl:absolute xl:right-[96px] xl:top-[128px] xl:m-0 xl:w-[320px]"
        />
      ) : null}

      <div
        className={classNames(
          'relative z-10 px-4 pt-3 md:px-10 xl:absolute xl:inset-x-[64px] xl:bottom-[40px] xl:p-0',
          chrome
        )}
      >
        <Legend ui={ui} actions={actions} />
      </div>

      <div
        className={classNames(
          'relative z-10 pt-2',
          touring
            ? 'pb-2 xl:absolute xl:inset-x-[64px] xl:bottom-6 xl:p-0'
            : 'xl:absolute xl:inset-x-[64px] xl:bottom-[136px] xl:p-0'
        )}
      >
        <Ticker still={reduce || paused} />
      </div>

      <div
        className={classNames(
          'relative z-10 grid gap-3 px-4 pb-8 pt-2 md:grid-cols-2 md:px-10 xl:contents',
          chrome
        )}
      >
        <RegionPanel
          city={ui.city}
          range={ui.range}
          className={classNames(
            'xl:absolute xl:left-[64px] xl:top-[430px] xl:z-10 xl:w-[300px]',
            chrome
          )}
        />
        <JobsPanel
          className={classNames(
            'xl:absolute xl:right-[106px] xl:top-[200px] xl:z-10 xl:w-[312px]',
            ui.panel && 'xl:invisible',
            chrome
          )}
        />
      </div>

      {touring ? <KioskOverlay step={ui.tour} onExit={exitTour} /> : null}

      {!reduce && !touring ? (
        <button
          type="button"
          onClick={actions.togglePause}
          className="sr-only rounded-full bg-[#fffdf7] px-4 py-2 text-[13px] font-bold text-[#1c2a21] focus:not-sr-only focus:absolute focus:left-4 focus:top-[110px] focus:z-40"
        >
          {paused ? 'Play map motion' : 'Pause map motion'}
        </button>
      ) : null}
      <MapDataText range={ui.range} />
    </section>
  );
};

export default MapStage;
