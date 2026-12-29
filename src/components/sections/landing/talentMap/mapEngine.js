/*
 * Camera and pointer handling for the talent map: tweens, momentum, drag, pinch, Ctrl/⌘ + wheel, slow auto spin.
 * React owns which view, layers and towns are on; the engine owns where the camera is and draws every frame.
 */
import { geoInterpolate } from 'd3-geo';
import { createDrawer, DETAIL_ZOOM } from './mapDraw.js';
import { CITY_INFO, GHANA_CITIES, defaultLayers } from './talentMapData.js';
import { debug } from '../../../../utils/debug.js';

const log = debug('talentMapEngine');

export const MIN_ZOOM = 0.62;
export const STEP_ZOOM = 1.7;
export const HOME_CENTRE = [16, 14];
const FLAT_CENTRE = [10, 0];
/* The camera point that puts Ghana where the design draws it. */
const GHANA_CENTRE = [-1.05, 7.5];
const GHANA_SPAN = 0.1122; // radians of latitude, border to border
const TAP_CITIES = Object.keys(CITY_INFO);

const clampLat = (lat) => Math.max(-80, Math.min(80, lat));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const wrap = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;

export function createMapEngine(
  canvas,
  { reduce, onFrame, onZoom, onHover, onTap, onInteract, onWheelHint }
) {
  // st.rot is the d3 rotation (the negated centre of the view).
  const st = {
    rot: [-HOME_CENTRE[0], -HOME_CENTRE[1]],
    zoom: 1,
    view: 'beams',
    viewSince: 0,
    flat: false,
    layers: defaultLayers(),
    types: { verify: true, assess: true, match: true, hire: true },
    hover: null,
    city: null,
    reduce,
  };
  const drawer = createDrawer(canvas, st);
  let tween = null;
  let velocity = [0, 0];
  let auto = !reduce;
  let touring = false;
  let inView = true;
  let frame = 0;
  let last = performance.now();
  let lastZoom = null;
  const pointers = new Map();
  let drag = null;
  let pinch = null;

  const ghanaZoom = () => {
    const { height, radius, desktop, width } = drawer.size();
    const target = desktop ? height * 0.71 : Math.min(height * 0.86, width * 1.3);
    return Math.max(DETAIL_ZOOM + 1, target / (radius * GHANA_SPAN));
  };
  const maxZoom = () => ghanaZoom() * 1.4;
  const limit = (zoom) => Math.max(MIN_ZOOM, Math.min(maxZoom(), zoom));

  function flyTo({ centre, zoom, ms = 1200 }) {
    const toRot = centre ? [-centre[0], -centre[1]] : st.rot.slice();
    const toZoom = zoom === undefined ? st.zoom : limit(zoom);
    velocity = [0, 0];
    if (st.reduce || ms === 0) {
      st.rot = toRot;
      st.zoom = toZoom;
      tween = null;
      return;
    }
    const rot = geoInterpolate(st.rot.slice(0, 2), toRot);
    const fromRot = st.rot.slice();
    const fromZoom = st.zoom;
    const started = performance.now();
    // A flat map pans in a straight line; the globe follows a great circle.
    const flat = st.flat;
    tween = (now) => {
      const k = Math.min(1, (now - started) / ms);
      const e = ease(k);
      st.rot = flat
        ? [fromRot[0] + (toRot[0] - fromRot[0]) * e, fromRot[1] + (toRot[1] - fromRot[1]) * e]
        : rot(e);
      st.zoom = Math.exp(Math.log(fromZoom) + (Math.log(toZoom) - Math.log(fromZoom)) * e);
      if (k >= 1) tween = null;
    };
  }

  function loop(now) {
    const dt = Math.min(64, now - last);
    last = now;
    if (inView || touring) {
      if (!drag?.moved && !pinch) {
        if (velocity[0] || velocity[1]) {
          st.rot[0] += velocity[0];
          st.rot[1] = clampLat(st.rot[1] + velocity[1]);
          velocity = velocity.map((v) => (Math.abs(v) < 0.02 ? 0 : v * 0.93));
        } else if ((auto || touring) && !tween && st.zoom < 1.2 && !st.city && !st.hover) {
          st.rot[0] += dt * 0.0035;
        }
      }
      if (tween) tween(now);
      drawer.draw(now);
      const rounded = Math.round(st.zoom * 100);
      if (rounded !== lastZoom) {
        lastZoom = rounded;
        onZoom(st.zoom, ghanaZoom());
      }
      onFrame(drawer);
    }
    frame = requestAnimationFrame(loop);
  }

  const local = (event) => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };

  const interact = () => {
    auto = false;
    tween = null;
    onInteract();
  };

  function down(event) {
    if (touring || event.button > 0) return;
    pointers.set(event.pointerId, local(event));
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { distance: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, zoom: st.zoom };
      drag = null;
      interact();
      return;
    }
    const [x, y] = local(event);
    drag = { id: event.pointerId, x, y, lastX: x, lastY: y, moved: false, grab: holdsPage(x, y) };
    velocity = [0, 0];
  }

  /* A finger on the globe (or on a zoomed map) moves the map; anywhere else it scrolls the page. */
  function holdsPage(x, y) {
    if (st.zoom > 1.2) return true;
    if (st.flat) return false;
    const { radius, centre } = drawer.size();
    const [cx, cy] = centre;
    return Math.hypot(x - cx, y - cy) <= radius * st.zoom;
  }

  // `touch-action` cannot cover just the globe, so the page scroll is stopped per gesture.
  function touchMove(event) {
    if (!touring && (drag?.grab || pointers.size > 1) && event.cancelable) event.preventDefault();
  }

  function move(event) {
    const [x, y] = local(event);
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, [x, y]);
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      st.zoom = limit((pinch.zoom * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.distance);
      return;
    }
    if (drag && event.pointerId === drag.id) {
      const dx = x - drag.lastX;
      const dy = y - drag.lastY;
      if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) > 5) {
        drag.moved = true;
        interact();
        onHover(null);
        canvas.dataset.dragging = 'true';
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch {
          log('pointer already released');
        }
      }
      if (drag.moved) {
        const { radius } = drawer.size();
        const k = 57.3 / (radius * st.zoom);
        // Beside the globe a vertical swipe belongs to the page, so only sideways movement turns it.
        const vertical = event.pointerType === 'mouse' || drag.grab;
        st.rot[0] += dx * k;
        if (vertical) st.rot[1] = clampLat(st.rot[1] - dy * k);
        velocity = st.zoom > 2 ? [0, 0] : [dx * k * 0.6, vertical ? -dy * k * 0.6 : 0];
      }
      drag.lastX = x;
      drag.lastY = y;
      return;
    }
    if (touring || event.pointerType !== 'mouse') return;
    const hit = drawer.hitTest(x, y, TAP_CITIES, 16);
    canvas.style.cursor = hit ? 'pointer' : '';
    onHover(hit);
  }

  function up(event) {
    pointers.delete(event.pointerId);
    if (pinch && pointers.size < 2) pinch = null;
    if (!drag || event.pointerId !== drag.id) return;
    const tap = !drag.moved && event.type === 'pointerup';
    if (st.reduce) velocity = [0, 0];
    drag = null;
    delete canvas.dataset.dragging;
    if (!tap) return;
    const [x, y] = local(event);
    const hit = drawer.hitTest(
      x,
      y,
      [...GHANA_CITIES, ...TAP_CITIES],
      event.pointerType === 'mouse' ? 18 : 28
    );
    onTap(hit);
  }

  function leave(event) {
    // Moving onto the city card keeps it open so its link can be clicked.
    if (
      event.pointerType === 'mouse' &&
      !drag &&
      !event.relatedTarget?.closest?.('[data-city-card]')
    )
      onHover(null);
  }

  // Ctrl/⌘ + scroll (or a trackpad pinch) zooms; a plain scroll keeps scrolling the page.
  function wheel(event) {
    if (touring) return;
    if (!(event.ctrlKey || event.metaKey)) {
      onWheelHint();
      return;
    }
    event.preventDefault();
    interact();
    st.zoom = limit(st.zoom * Math.exp(-event.deltaY * 0.004));
  }

  const events = [
    ['pointerdown', down],
    ['pointermove', move],
    ['pointerup', up],
    ['pointercancel', up],
    ['pointerleave', leave],
  ];
  events.forEach(([name, handler]) => canvas.addEventListener(name, handler));
  canvas.addEventListener('wheel', wheel, { passive: false });
  canvas.addEventListener('touchmove', touchMove, { passive: false });

  const resizer = new ResizeObserver(() => {
    const wasGhana = st.zoom > DETAIL_ZOOM;
    drawer.resize();
    if (wasGhana) st.zoom = ghanaZoom();
    lastZoom = null;
  });
  resizer.observe(canvas);
  const watcher = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
    },
    { threshold: 0.02 }
  );
  watcher.observe(canvas);
  drawer.resize();
  frame = requestAnimationFrame(loop);

  return {
    st,
    flyTo,
    ghanaZoom,
    maxZoom,
    centre: () => [wrap(-st.rot[0]), -st.rot[1]],
    isInView: () => inView,
    set(next) {
      if (next.view !== undefined && next.view !== st.view) st.viewSince = performance.now();
      Object.assign(st, next);
    },
    setTouring(value) {
      touring = value;
      if (!value) auto = false;
    },
    stopAuto() {
      auto = false;
    },
    setAuto(value) {
      auto = value && !st.reduce;
    },
    setReduce(value) {
      st.reduce = value;
      if (value) {
        auto = false;
        velocity = [0, 0];
      }
    },
    goHome(ms) {
      flyTo({ centre: st.flat ? FLAT_CENTRE : HOME_CENTRE, zoom: 1, ms });
    },
    goGhana(ms) {
      auto = false;
      flyTo({ centre: GHANA_CENTRE, zoom: ghanaZoom(), ms });
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      events.forEach(([name, handler]) => canvas.removeEventListener(name, handler));
      canvas.removeEventListener('wheel', wheel);
      canvas.removeEventListener('touchmove', touchMove);
    },
  };
}
