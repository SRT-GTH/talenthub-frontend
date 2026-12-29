/*
 * Canvas drawing for the talent map (globe and flat map), adapted from the designer's resources repo and restyled to the P-07 v2
 * frames. 2D canvas only (no WebGL), no shadowBlur per frame (glows are wide low-alpha strokes, cheaper on phones).
 * Geometry: Natural Earth (public domain), simplified, in assets/talentMap/geo.json.
 */
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import geo from '../../../../assets/talentMap/geo.json';
import {
  BEAMS,
  CITIES,
  DEMAND,
  EVENT_COLORS,
  FLOWS,
  GHANA_BEAMS,
  GHANA_CITIES,
  GHANA_DOT,
  HEAT,
  PULSE_CITIES,
  formatNumber,
} from './talentMapData.js';

export const FONT = "'GTH Parent Rounded', 'Nunito', system-ui, sans-serif";

/* Desktop globe: the design's 450px in a 1080px stage, held back on narrower windows so it clears the headline column. */
export const desktopRadius = (width, height) =>
  Math.min(height * 0.4167, Math.max(270, width / 2 - 400));

/* Zoom factor at which Ghana's detail (internal arcs, town labels) replaces the international view. */
export const DETAIL_ZOOM = 4;

const feature = (type, coordinates) => ({
  type: 'Feature',
  properties: {},
  geometry: { type, coordinates },
});
const collection = (list) => ({
  type: 'FeatureCollection',
  features: list.map((f) => feature(f.t, f.c)),
});
const LAND = collection(geo.land);
const AFRICA = collection(geo.af.filter((f) => f.n !== 'Ghana'));
const ghanaShape = geo.af.find((f) => f.n === 'Ghana');
export const GHANA = feature(ghanaShape.t, ghanaShape.c);
const GRATICULE = geoGraticule10();
const SPHERE = { type: 'Sphere' };

const link = ([a, b, type], i) => ({
  a,
  b,
  type,
  offset: (i * 0.97) % 7,
  at: geoInterpolate(CITIES[a], CITIES[b]),
  distance: geoDistance(CITIES[a], CITIES[b]),
});
const beams = BEAMS.map(link);
const ghanaBeams = GHANA_BEAMS.map(link);
const flows = FLOWS.map(([city, count]) => ({
  city,
  count,
  at: geoInterpolate(CITIES.Accra, CITIES[city]),
  distance: geoDistance(CITIES.Accra, CITIES[city]),
}));

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

const GLOBE_LABELS = [
  'London',
  'Berlin',
  'Lisbon',
  'Cairo',
  'Dubai',
  'Lagos',
  'Nairobi',
  'Johannesburg',
  'Cape Town',
  'Dakar',
  'Kinshasa',
  'New York',
  'Toronto',
  'São Paulo',
  'Riyadh',
  'Mumbai',
  'Singapore',
];

const circle = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
};

const pill = (ctx, x, y, w, h) => {
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
};

/**
 * `st` is read every frame: { rot, zoom, view, flat, layers, types, hover, city, reduce, viewSince }.
 */
export function createDrawer(canvas, st) {
  const ctx = canvas.getContext('2d');
  const path = geoPath().context(ctx);
  let width = 0;
  let height = 0;
  let desktop = false;
  let radius = 1;
  let projection = geoOrthographic();
  let taken = [];

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    desktop = window.innerWidth >= 1280;
    // Design frame: 1080px high stage, 450px globe centred 610px down. Smaller screens fit the globe in their box.
    radius = desktop ? desktopRadius(width, height) : Math.min(width, height) * 0.46;
  }

  const centre = () => [width / 2, height * (desktop ? 0.565 : 0.5)];

  function prepare() {
    const [cx, cy] = centre();
    projection = st.flat
      ? geoNaturalEarth1()
          .rotate([st.rot[0], 0])
          .scale(Math.min(width * 0.175, height * (desktop ? 0.3 : 0.36)) * st.zoom)
          .translate([cx, cy + (st.rot[1] * radius * st.zoom) / 90])
      : geoOrthographic()
          .rotate([st.rot[0], st.rot[1]])
          .scale(radius * st.zoom)
          .translate([cx, cy])
          .clipAngle(90);
    path.projection(projection);
  }

  const visible = (ll) => st.flat || geoDistance(ll, [-st.rot[0], -st.rot[1]]) < Math.PI / 2 - 0.02;

  const onCanvas = (p) => p[0] > -40 && p[0] < width + 40 && p[1] > -40 && p[1] < height + 40;

  function lifted(ll, k) {
    const p = projection(ll);
    if (st.flat) return [p[0], p[1] - k * Math.min(width * 0.175, radius) * st.zoom * 0.5];
    const [cx, cy] = projection.translate();
    return [cx + (p[0] - cx) * (1 + k), cy + (p[1] - cy) * (1 + k)];
  }

  /*
   * Whether a point raised `k` radii above the ground can be seen. It is hidden only while the globe is in
   * front of it: on the far side AND inside the disc. Testing the ground point alone cut lifted arcs in mid-air.
   */
  function inSight(ll, k) {
    if (st.flat) return true;
    const away = geoDistance(ll, [-st.rot[0], -st.rot[1]]);
    return away < Math.PI / 2 || (1 + k) * Math.sin(away) > 1;
  }

  function arc(item, from, to, steps = 36, lift = 1) {
    const points = [];
    const peak = (0.04 + 0.4 * item.distance) * lift;
    const sample = (t) => {
      const ll = item.at(t);
      const k = peak * Math.sin(Math.PI * t);
      return { t, ll, k, seen: inSight(ll, k) };
    };
    // Halves the step between a seen and a hidden sample, so the line ends on the edge of the globe.
    const edge = (seen, hidden) => {
      let a = seen;
      let b = hidden;
      for (let n = 0; n < 8; n += 1) {
        const mid = sample((a.t + b.t) / 2);
        if (mid.seen) a = mid;
        else b = mid;
      }
      return lifted(a.ll, a.k);
    };
    let last = null;
    for (let i = 0; i <= steps; i += 1) {
      const s = sample(from + ((to - from) * i) / Math.max(1, steps));
      if (last?.seen && !s.seen) points.push(edge(last, s));
      if (last && !last.seen && s.seen) points.push(edge(s, last));
      points.push(s.seen ? lifted(s.ll, s.k) : null);
      last = s;
    }
    return points;
  }

  function stroke(points, style, lineWidth) {
    ctx.strokeStyle = style;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    let pen = false;
    for (const p of points) {
      if (!p) {
        pen = false;
      } else if (pen) {
        ctx.lineTo(p[0], p[1]);
      } else {
        ctx.moveTo(p[0], p[1]);
        pen = true;
      }
    }
    ctx.stroke();
  }

  /* Records a box and returns false when it collides with an earlier label, so names never stack. */
  function claim(x, y, w, h) {
    if (x < 2 || x + w > width - 2) return false;
    if (taken.some((b) => x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]))
      return false;
    taken.push([x, y, w, h]);
    return true;
  }

  const detail = () => !st.flat && st.zoom > DETAIL_ZOOM;

  function drawBase() {
    const [cx, cy] = projection.translate();
    const r = projection.scale();
    if (!st.flat) {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.14);
      glow.addColorStop(0, 'rgba(63,163,90,.45)');
      glow.addColorStop(0.45, 'rgba(46,122,65,.14)');
      glow.addColorStop(1, 'rgba(46,122,65,0)');
      ctx.fillStyle = glow;
      circle(ctx, cx, cy, r * 1.14);
      ctx.fill();
      const ocean = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
      ocean.addColorStop(0, '#0d2b1c');
      ocean.addColorStop(0.7, '#061b11');
      ocean.addColorStop(1, '#030e08');
      ctx.fillStyle = ocean;
    } else {
      ctx.fillStyle = '#061910';
    }
    ctx.beginPath();
    path(SPHERE);
    ctx.fill();
    if (st.flat) {
      ctx.strokeStyle = 'rgba(46,122,65,.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    if (st.layers.graticule) {
      ctx.strokeStyle = 'rgba(255,255,255,.055)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      path(GRATICULE);
      ctx.stroke();
    }

    ctx.lineWidth = 0.6;
    ctx.fillStyle = '#123a27';
    ctx.strokeStyle = '#1f4a33';
    ctx.beginPath();
    path(LAND);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = detail() ? '#10301f' : '#1d5236';
    ctx.strokeStyle = st.layers.borders ? 'rgba(255,255,255,.3)' : detail() ? '#1f4a33' : '#2f6b48';
    ctx.lineWidth = st.layers.borders ? 0.9 : 0.7;
    ctx.beginPath();
    path(AFRICA);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    path(GHANA);
    ctx.fillStyle = detail() ? '#17442a' : '#2f7a47';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,216,107,.18)';
    ctx.lineWidth = detail() ? 10 : 6;
    ctx.stroke();
    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (!st.flat) {
      if (st.layers.night) {
        const shade = ctx.createLinearGradient(cx - r * 0.6, cy - r * 0.6, cx + r, cy + r);
        shade.addColorStop(0.4, 'rgba(0,0,0,0)');
        shade.addColorStop(1, 'rgba(0,0,0,.45)');
        ctx.fillStyle = shade;
        ctx.beginPath();
        path(SPHERE);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(126,224,143,.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      path(SPHERE);
      ctx.stroke();
    }
  }

  function marker(p, color, emphasis = 1) {
    ctx.fillStyle = rgba(color, 0.15 * emphasis);
    ctx.strokeStyle = rgba(color, 0.75 * emphasis);
    ctx.lineWidth = 1.2;
    circle(ctx, p[0], p[1], desktop ? 9 : 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    circle(ctx, p[0], p[1], desktop ? 3 : 2);
    ctx.fill();
  }

  // A lifted arc to a city at the horizon would loop out past the globe, so arcs fade out before it.
  function horizonFade(city) {
    if (st.flat) return 1;
    const away = geoDistance(CITIES[city], [-st.rot[0], -st.rot[1]]);
    return Math.max(0, Math.min(1, (1.45 - away) / 0.2));
  }

  function drawBeams(list, time, lift) {
    ctx.lineCap = 'round';
    const marks = new Map();
    for (const beam of list) {
      if (!st.types[beam.type]) continue;
      const fade = horizonFade(beam.b);
      if (!fade) continue;
      ctx.globalAlpha = fade;
      const color = EVENT_COLORS[beam.type];
      const clock = st.reduce ? 3 : (((time / 1000 - beam.offset) % 8) + 8) % 8;
      if (st.layers.beams) {
        const full = arc(beam, 0, 1, 40, lift);
        stroke(full, rgba(color, 0.18), 6);
        stroke(full, rgba(color, 0.88), desktop ? 2 : 1.4);
        if (!st.reduce && clock < 1.6) {
          const head = Math.min(1, clock / 0.9);
          const tail = Math.max(0, Math.min(1, clock - 0.45));
          if (head > tail) stroke(arc(beam, tail, head, 20, lift), 'rgba(255,255,255,.9)', 2);
        }
      }
      if (visible(CITIES[beam.b])) marks.set(beam.b, beam.type);
      if (st.layers.rings && !st.reduce && clock > 0.85 && clock < 1.8 && visible(CITIES[beam.b])) {
        const p = projection(CITIES[beam.b]);
        const k = (clock - 0.85) / 0.95;
        ctx.strokeStyle = rgba(color, 1 - k);
        ctx.lineWidth = 1.2;
        circle(ctx, p[0], p[1], 6 + k * 18);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (!detail()) {
      for (const [city, type] of marks) marker(projection(CITIES[city]), EVENT_COLORS[type]);
    }
  }

  function drawPulses(time) {
    if (!st.layers.pulses) return;
    PULSE_CITIES.forEach((city, i) => {
      const type = i % 2 ? 'assess' : 'verify';
      if (!st.types[type] || !visible(CITIES[city])) return;
      const p = projection(CITIES[city]);
      const phase = st.reduce ? 0.4 : ((((time / 1000 - i * 0.35) % 2) + 2) % 2) / 1.7;
      const scale = Math.min(3, st.zoom);
      if (phase < 1) {
        ctx.strokeStyle = rgba(EVENT_COLORS[type], 0.9 * (1 - phase));
        ctx.lineWidth = 1.2;
        circle(ctx, p[0], p[1], ((4 + phase * 14) * scale) / 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = EVENT_COLORS[type];
      circle(ctx, p[0], p[1], 2.2);
      ctx.fill();
    });
  }

  /* Town dots with activity rings, shown once the map is focused on Ghana. */
  function drawTowns() {
    for (const city of GHANA_CITIES) {
      const p = projection(CITIES[city]);
      if (!onCanvas(p)) continue;
      const color = EVENT_COLORS[GHANA_DOT[city] || 'verify'];
      const r = Math.max(6, Math.sqrt(HEAT[city]) * (desktop ? 1.8 : 1.1));
      ctx.fillStyle = rgba(color, 0.18);
      ctx.strokeStyle = rgba(color, 0.65);
      ctx.lineWidth = 1.2;
      circle(ctx, p[0], p[1], r);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      circle(ctx, p[0], p[1], 2.5);
      ctx.fill();
    }
    for (const city of ['Abidjan', 'Lomé']) {
      const p = projection(CITIES[city]);
      if (onCanvas(p)) marker(p, EVENT_COLORS.match);
    }
  }

  function drawDemand(time, grow) {
    ctx.font = `700 12px ${FONT}`;
    const zoomedOut = st.zoom < 2.5;
    const sizing = Math.sqrt(st.zoom) * (desktop ? 1 : Math.max(0.5, radius / 450));
    const entries = Object.entries(DEMAND).sort((a, b) => b[1] - a[1]);
    for (const [city, value] of entries) {
      if (!visible(CITIES[city])) continue;
      const p = projection(CITIES[city]);
      const breathe = st.reduce ? 1 : 1 + 0.06 * Math.sin(time / 600 + value);
      const r = Math.sqrt(value) * 1.35 * grow * breathe * sizing;
      const fill = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], Math.max(1, r));
      fill.addColorStop(0, 'rgba(255,216,107,.55)');
      fill.addColorStop(0.8, 'rgba(255,216,107,.18)');
      fill.addColorStop(1, 'rgba(255,216,107,.05)');
      ctx.fillStyle = fill;
      ctx.strokeStyle = 'rgba(255,216,107,.7)';
      ctx.lineWidth = 1;
      circle(ctx, p[0], p[1], r);
      ctx.fill();
      ctx.stroke();
      if (zoomedOut ? value >= 60 : true) {
        const text = formatNumber(value);
        const w = ctx.measureText(text).width;
        if (claim(p[0] + r * 0.6 + 4, p[1] - 8, w, 15)) {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(text, p[0] + r * 0.6 + 4, p[1] + 4);
        }
      }
    }
  }

  function drawFlows(time) {
    const k = st.reduce ? 1 : Math.max(0.001, Math.min(1, (time - st.viewSince) / 1400));
    ctx.lineCap = 'round';
    const thickness = desktop ? 1 : 0.6;
    for (const flow of flows) {
      ctx.globalAlpha = horizonFade(flow.city);
      if (!ctx.globalAlpha) {
        ctx.globalAlpha = 1;
        continue;
      }
      const points = arc(flow, 0, k, 44);
      const w = Math.max(1.5, flow.count / 6) * thickness;
      stroke(points, 'rgba(255,216,107,.16)', w + 5);
      stroke(points, 'rgba(255,216,107,.85)', w);
      ctx.globalAlpha = 1;
    }
    for (const flow of flows) {
      if (visible(CITIES[flow.city])) marker(projection(CITIES[flow.city]), EVENT_COLORS.match);
    }
    if (k < 0.95) return;
    ctx.font = `600 11px ${FONT}`;
    for (const flow of flows) {
      const spot = horizonFade(flow.city) === 1 && arc(flow, 0.6, 0.6, 0)[0];
      if (!spot) continue;
      const name = `${flow.city} `;
      const count = String(flow.count);
      const nameWidth = ctx.measureText(name).width;
      const w = nameWidth + ctx.measureText(count).width + 18;
      const x = spot[0] - w / 2;
      const y = [0, -22, 22].map((dy) => spot[1] - 10 + dy).find((top) => claim(x, top, w, 20));
      if (y === undefined) continue;
      ctx.fillStyle = 'rgba(6,18,11,.9)';
      ctx.strokeStyle = 'rgba(255,216,107,.45)';
      ctx.lineWidth = 1;
      pill(ctx, x, y, w, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillText(name, x + 9, y + 14);
      ctx.fillStyle = '#ffd86b';
      ctx.fillText(count, x + 9 + nameWidth, y + 14);
    }
  }

  function drawHeat(time) {
    for (const [city, value] of Object.entries(HEAT)) {
      if (!visible(CITIES[city])) continue;
      const p = projection(CITIES[city]);
      const breathe = st.reduce ? 1 : 0.85 + 0.15 * Math.sin(time / 900 + value);
      const r = Math.max(4, ((value * st.zoom) / 14) * breathe * (radius / 450));
      const fill = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      fill.addColorStop(0, 'rgba(168,224,99,.6)');
      fill.addColorStop(0.5, 'rgba(168,224,99,.2)');
      fill.addColorStop(1, 'rgba(168,224,99,0)');
      ctx.fillStyle = fill;
      circle(ctx, p[0], p[1], r);
      ctx.fill();
    }
  }

  function drawLabels() {
    ctx.textBaseline = 'alphabetic';
    if (st.layers.labels && st.zoom > 0.8) {
      if (detail()) {
        ctx.font = `600 ${desktop ? 14 : 12}px ${FONT}`;
        const names = [...GHANA_CITIES, 'Abidjan', 'Lomé'];
        for (const city of names) {
          const p = projection(CITIES[city]);
          if (!onCanvas(p)) continue;
          const w = ctx.measureText(city).width;
          const gap = desktop ? 16 : 10;
          // Right of the dot first, then left, below, above.
          const spots = [
            [p[0] + gap, p[1] + 1],
            [p[0] - gap - w, p[1] + 1],
            [p[0] - w / 2, p[1] + gap + 14],
            [p[0] - w / 2, p[1] - gap],
          ];
          const spot = spots.find(([x, y]) => claim(x, y - 12, w, 16));
          if (!spot) continue;
          ctx.fillStyle = GHANA_CITIES.includes(city)
            ? 'rgba(255,255,255,.88)'
            : 'rgba(255,255,255,.6)';
          ctx.fillText(city, spot[0], spot[1]);
        }
      } else {
        if (visible(CITIES.Tamale)) {
          const p = projection(CITIES.Tamale);
          ctx.font = `700 12px ${FONT}`;
          if (claim(p[0] - 62, p[1] - 24, 46, 16)) {
            ctx.fillStyle = '#ffd86b';
            ctx.fillText('GHANA', p[0] - 62, p[1] - 12);
          }
        }
        ctx.font = `600 11px ${FONT}`;
        for (const city of GLOBE_LABELS) {
          if (!visible(CITIES[city])) continue;
          const p = projection(CITIES[city]);
          if (!onCanvas(p)) continue;
          const text = city.toUpperCase();
          const w = ctx.measureText(text).width;
          const spot = [
            [p[0] + 9, p[1] - 4],
            [p[0] - 9 - w, p[1] - 4],
          ].find(([x, y]) => claim(x, y - 10, w, 13));
          if (!spot) continue;
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          ctx.fillText(text, spot[0], spot[1]);
        }
      }
    }
    for (const city of new Set([st.hover, st.city])) {
      if (!city || !visible(CITIES[city])) continue;
      const p = projection(CITIES[city]);
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 1.6;
      circle(ctx, p[0], p[1], 14);
      ctx.stroke();
      if (city === st.city) {
        const r = desktop ? 46 : 24;
        ctx.setLineDash([4, 5]);
        circle(ctx, p[0], p[1], r);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    taken = [];
    prepare();
    drawBase();
    const grow = st.reduce ? 1 : Math.max(0, Math.min(1, (time - st.viewSince) / 700));
    if (st.view === 'beams') {
      if (st.layers.bubbles) drawDemand(time, 1);
      if (detail()) {
        drawBeams(ghanaBeams, time, 1.6);
        drawTowns();
      } else {
        drawBeams(beams, time, 1);
      }
      drawPulses(time);
    } else if (st.view === 'demand') {
      drawDemand(time, grow);
    } else if (st.view === 'flows') {
      drawFlows(time);
    } else {
      drawHeat(time);
      if (detail()) drawTowns();
      drawPulses(time);
    }
    drawLabels();
  }

  /* Nearest city within `reach` px of a canvas point. */
  function hitTest(x, y, names, reach = 16) {
    let best = null;
    let bestDistance = reach;
    for (const city of names) {
      if (!visible(CITIES[city])) continue;
      const p = projection(CITIES[city]);
      const d = Math.hypot(p[0] - x, p[1] - y);
      if (d < bestDistance) {
        bestDistance = d;
        best = city;
      }
    }
    return best;
  }

  /* Canvas position of a city, or null when it is on the far side or off the canvas. */
  function locate(city) {
    if (!city || !visible(CITIES[city])) return null;
    const p = projection(CITIES[city]);
    return onCanvas(p) ? p : null;
  }

  return {
    resize,
    draw,
    hitTest,
    locate,
    size: () => ({ width, height, radius, desktop, centre: centre() }),
  };
}
