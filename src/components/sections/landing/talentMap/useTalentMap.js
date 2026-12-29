import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createMapEngine, MIN_ZOOM, STEP_ZOOM } from './mapEngine.js';
import { DETAIL_ZOOM } from './mapDraw.js';
import { readMapParams, writeMapParams } from './mapParams.js';
import { GHANA_CITIES, TOUR, TOUR_STEP_MS, defaultLayers } from './talentMapData.js';
import { debug } from '../../../../utils/debug.js';

const log = debug('useTalentMap');

const REDUCE = '(prefers-reduced-motion: reduce)';
const HOME_LAT = 14;
const SPIN_STEP = 30;

/* Points the camera where a set of URL state says it should be. */
function frameCamera(engine, ui, ms) {
  if (ui.ghana) {
    engine.goGhana(ms);
    return;
  }
  const home = ui.flat ? [10, 0] : [16, HOME_LAT];
  engine.flyTo({
    centre: ui.lon === null ? home : [ui.lon, home[1]],
    zoom: ui.zoom ? ui.zoom / 100 : 1,
    ms,
  });
}

export default function useTalentMap(canvasRef, { onAnchor }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [ui, setUi] = useState(() => readMapParams(location.search));
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState(null);
  const [wheelHint, setWheelHint] = useState(false);
  const [reduce, setReduce] = useState(() => window.matchMedia(REDUCE).matches);
  const [paused, setPaused] = useState(false);
  const engineRef = useRef(null);
  const uiRef = useRef(ui);
  const anchorRef = useRef(onAnchor);
  const zoomByHand = useRef(false);
  const wheelTimer = useRef(0);
  const wrote = useRef(location.search);

  useEffect(() => {
    uiRef.current = ui;
    anchorRef.current = onAnchor;
  });

  const patch = useCallback((next) => setUi((current) => ({ ...current, ...next })), []);

  const focusCity = useCallback(
    (city) => {
      log('focus Ghana', city);
      zoomByHand.current = false;
      patch({ ghana: true, city, flat: false, zoom: null, lon: null });
      engineRef.current?.set({ flat: false });
      engineRef.current?.goGhana();
    },
    [patch]
  );

  /* Engine: created once per canvas. */
  useEffect(() => {
    const engine = createMapEngine(canvasRef.current, {
      reduce: window.matchMedia(REDUCE).matches,
      onFrame: (drawer) => anchorRef.current?.(drawer),
      onZoom: (value, ghanaZoom) => {
        setZoom(Math.round(value * 100) / 100);
        if (!zoomByHand.current) return;
        const inside = value > Math.min(DETAIL_ZOOM, ghanaZoom);
        if (inside !== uiRef.current.ghana)
          setUi((u) => ({ ...u, ghana: inside, city: inside ? u.city : null, zoom: null }));
      },
      onHover: setHover,
      onTap: (city) => {
        const ghanaCity = uiRef.current.view !== 'flows' && GHANA_CITIES.includes(city);
        if (ghanaCity) focusCity(city);
        else setHover(city);
      },
      onInteract: () => {
        zoomByHand.current = true;
        setUi((u) => (u.zoom === null && u.lon === null ? u : { ...u, zoom: null, lon: null }));
      },
      onWheelHint: () => {
        if (window.scrollY > 40) return;
        setWheelHint(true);
        clearTimeout(wheelTimer.current);
        wheelTimer.current = window.setTimeout(() => setWheelHint(false), 2200);
      },
    });
    engineRef.current = engine;
    engine.set({ flat: uiRef.current.flat, view: uiRef.current.view });
    frameCamera(engine, uiRef.current, 0);
    return () => {
      clearTimeout(wheelTimer.current);
      engine.destroy();
      engineRef.current = null;
    };
  }, [canvasRef, focusCity]);

  useEffect(() => {
    engineRef.current?.set({
      view: ui.view,
      flat: ui.flat,
      layers: ui.layers,
      types: ui.types,
      city: ui.city,
      hover,
    });
  }, [ui.view, ui.flat, ui.layers, ui.types, ui.city, hover]);

  useEffect(() => {
    const query = window.matchMedia(REDUCE);
    const change = () => setReduce(query.matches);
    query.addEventListener?.('change', change);
    return () => query.removeEventListener?.('change', change);
  }, []);

  const still = reduce || paused;
  useEffect(() => {
    engineRef.current?.setReduce(still);
    if (!still) engineRef.current?.setAuto(true);
  }, [still]);

  /* URL → state: a link, the nav or back/forward changed the address. */
  useEffect(() => {
    if (location.search === wrote.current) return;
    wrote.current = location.search;
    const next = readMapParams(location.search);
    log('address changed', location.search);
    zoomByHand.current = false;
    setUi(next);
    const engine = engineRef.current;
    if (engine) {
      engine.set({ flat: next.flat, view: next.view });
      frameCamera(engine, next);
    }
  }, [location.search]);

  /* State → URL (replace, so Back still leaves the page). */
  useEffect(() => {
    const search = writeMapParams(wrote.current, ui);
    if (search === wrote.current) return;
    wrote.current = search;
    navigate({ search, hash: window.location.hash }, { replace: true });
  }, [ui, navigate]);

  /* Auto tour: each step sets the view and camera, then moves on. */
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !ui.tour) return undefined;
    const step = TOUR[ui.tour - 1];
    log('tour step', ui.tour);
    zoomByHand.current = false;
    engine.setTouring(true);
    engine.set({ view: step.view, flat: false });
    setUi((u) => ({
      ...u,
      view: step.view,
      flat: false,
      panel: false,
      ghana: Boolean(step.ghana),
      city: step.city || null,
      zoom: null,
      lon: null,
    }));
    setHover(null);
    // Wait a frame so the stage has its full-screen size before the camera is aimed.
    const aim = window.setTimeout(() => {
      if (step.ghana) engine.goGhana(1600);
      else engine.flyTo({ centre: step.center, zoom: step.zoom, ms: 1600 });
    }, 60);
    const next = window.setTimeout(
      () => setUi((u) => (u.tour ? { ...u, tour: (u.tour % TOUR.length) + 1 } : u)),
      TOUR_STEP_MS
    );
    return () => {
      clearTimeout(aim);
      clearTimeout(next);
    };
  }, [ui.tour]);

  const home = () => {
    zoomByHand.current = false;
    patch({ flat: false, ghana: false, city: null, zoom: null, lon: null, view: 'beams' });
    engineRef.current?.set({ flat: false });
    engineRef.current?.goHome();
  };

  const actions = {
    focusCity,
    home,
    setView(view) {
      const engine = engineRef.current;
      zoomByHand.current = false;
      if (view === 'hotspots') {
        patch({ view, ghana: true, city: null, flat: false, zoom: null, lon: null });
        engine.set({ flat: false });
        engine.goGhana();
        return;
      }
      if (view !== 'beams' && !ui.flat) {
        patch({ view, ghana: false, city: null, zoom: null, lon: null });
        engine.flyTo({ centre: [16, HOME_LAT], zoom: 1, ms: 900 });
        return;
      }
      patch({ view });
    },
    toggleFlat() {
      if (ui.flat) {
        home();
        return;
      }
      zoomByHand.current = false;
      patch({ flat: true, ghana: false, city: null, zoom: null, lon: null });
      engineRef.current.set({ flat: true });
      engineRef.current.flyTo({ centre: [10, 0], zoom: 1, ms: 0 });
    },
    toggleGhana() {
      if (ui.ghana) home();
      else focusCity(null);
    },
    zoomIn() {
      const engine = engineRef.current;
      const now = engine.st.zoom;
      zoomByHand.current = false;
      if (ui.ghana) {
        engine.flyTo({ zoom: now * 1.4, ms: 500 });
      } else if (ui.flat) {
        engine.flyTo({ zoom: now * STEP_ZOOM, ms: 500 });
      } else if (now < 0.99) {
        patch({ zoom: null });
        engine.flyTo({ zoom: 1, ms: 500 });
      } else if (now < STEP_ZOOM - 0.05) {
        patch({ zoom: STEP_ZOOM * 100 });
        engine.flyTo({ zoom: STEP_ZOOM, ms: 500 });
      } else {
        focusCity(null);
      }
    },
    zoomOut() {
      const engine = engineRef.current;
      const now = engine.st.zoom;
      zoomByHand.current = false;
      if (ui.ghana) {
        patch({
          ghana: false,
          city: null,
          zoom: STEP_ZOOM * 100,
          view: ui.view === 'hotspots' ? 'beams' : ui.view,
        });
        engine.flyTo({ centre: [16, HOME_LAT], zoom: STEP_ZOOM, ms: 900 });
        return;
      }
      const target = now > STEP_ZOOM + 0.05 ? STEP_ZOOM : now > 1.05 ? 1 : MIN_ZOOM;
      patch({ zoom: target === 1 ? null : Math.round(target * 100) });
      engine.flyTo({ zoom: target, ms: 500 });
    },
    resetZoom() {
      zoomByHand.current = false;
      const wasInside = ui.ghana || zoom > DETAIL_ZOOM;
      patch({
        ghana: false,
        city: null,
        zoom: null,
        view: ui.view === 'hotspots' ? 'beams' : ui.view,
      });
      engineRef.current.flyTo({ centre: wasInside ? [16, HOME_LAT] : undefined, zoom: 1, ms: 600 });
    },
    spin(direction) {
      const engine = engineRef.current;
      zoomByHand.current = false;
      engine.stopAuto();
      const [lon, lat] = engine.centre();
      const raw = (ui.lon ?? Math.round(lon)) + direction * SPIN_STEP;
      const next = ((((raw + 180) % 360) + 360) % 360) - 180;
      const inside = ui.ghana || zoom > DETAIL_ZOOM;
      patch({
        lon: next,
        ghana: false,
        city: null,
        view: ui.view === 'hotspots' ? 'beams' : ui.view,
      });
      engine.flyTo({
        centre: [next, ui.flat ? 0 : inside ? HOME_LAT : lat],
        zoom: inside ? 1 : undefined,
        ms: 600,
      });
    },
    tilt(direction) {
      const engine = engineRef.current;
      if (ui.flat) return;
      engine.stopAuto();
      const [lon, lat] = engine.centre();
      engine.flyTo({ centre: [lon, Math.max(-80, Math.min(80, lat + direction * 12))], ms: 400 });
    },
    togglePanel: (open) => patch({ panel: open ?? !ui.panel }),
    toggleLayer: (id) => patch({ layers: { ...ui.layers, [id]: !ui.layers[id] } }),
    resetLayers: () => patch({ layers: defaultLayers() }),
    toggleType: (id) => patch({ types: { ...ui.types, [id]: !ui.types[id] } }),
    setRange: (range) => patch({ range }),
    startTour() {
      setHover(null);
      patch({ tour: 1, panel: false });
    },
    stopTour() {
      const engine = engineRef.current;
      engine?.setTouring(false);
      patch({
        tour: 0,
        view: 'beams',
        ghana: false,
        city: null,
        flat: false,
        zoom: null,
        lon: null,
      });
      engine?.set({ view: 'beams', flat: false });
      window.setTimeout(() => {
        engineRef.current?.goHome();
        engineRef.current?.setAuto(true);
      }, 60);
    },
    clearHover: () => setHover(null),
    togglePause: () => setPaused((v) => !v),
    isMapInView: () => engineRef.current?.isInView(),
  };

  return { ui, zoom, hover, wheelHint, reduce, paused, actions };
}
