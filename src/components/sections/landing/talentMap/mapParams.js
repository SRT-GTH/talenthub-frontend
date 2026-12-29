/*
 * The talent map's state in the URL, so every design frame and state has an address:
 *   view=demand|flows|hotspots · map=flat · focus=ghana · city=Kumasi · zoom=62|170 · lon=-14 (spin) · panel=layers
 *   tour=1|2|3 (or ?kiosk) · range=7|30 · hide=verify,assess,match,hire · flip=bubbles,night,… (layer switches changed)
 */
import {
  EVENT_TYPES,
  GHANA_CITIES,
  LAYERS,
  RANGES,
  TOUR,
  VIEWS,
  defaultLayers,
} from './talentMapData.js';

const list = (value) => (value ? value.split(',') : []);
const number = (value) => (value === null || value === '' ? null : Number(value));

export function readMapParams(search) {
  const q = new URLSearchParams(search);
  const view = VIEWS.some((v) => v.id === q.get('view')) ? q.get('view') : 'beams';
  const city = GHANA_CITIES.includes(q.get('city')) ? q.get('city') : null;
  const flat = q.get('map') === 'flat';
  const ghana = !flat && (q.get('focus') === 'ghana' || Boolean(city) || view === 'hotspots');
  const zoom = number(q.get('zoom'));
  const lon = number(q.get('lon'));
  const tour = q.has('kiosk') ? 1 : Number(q.get('tour')) || 0;
  const hidden = list(q.get('hide'));
  const flipped = list(q.get('flip'));
  const layers = defaultLayers();
  for (const layer of LAYERS) if (flipped.includes(layer.id)) layers[layer.id] = !layer.on;
  return {
    view,
    flat,
    ghana,
    city: flat ? null : city,
    zoom: Number.isFinite(zoom) && zoom > 0 ? zoom : null,
    lon: Number.isFinite(lon) ? lon : null,
    panel: q.get('panel') === 'layers',
    tour: tour >= 1 && tour <= TOUR.length ? Math.floor(tour) : 0,
    range: RANGES[q.get('range')] ? q.get('range') : 'live',
    types: Object.fromEntries(EVENT_TYPES.map((t) => [t.id, !hidden.includes(t.id)])),
    layers,
  };
}

const MAP_KEYS = [
  'view',
  'map',
  'focus',
  'city',
  'zoom',
  'lon',
  'panel',
  'tour',
  'kiosk',
  'range',
  'hide',
  'flip',
];

/* Returns the new query string, keeping any parameter the map does not own (idle, utm_…). */
export function writeMapParams(search, ui) {
  const q = new URLSearchParams(search);
  MAP_KEYS.forEach((key) => q.delete(key));
  if (ui.tour) {
    q.set('tour', String(ui.tour));
  } else {
    if (ui.view !== 'beams') q.set('view', ui.view);
    if (ui.flat) q.set('map', 'flat');
    if (ui.ghana && ui.view !== 'hotspots' && !ui.city) q.set('focus', 'ghana');
    if (ui.city) q.set('city', ui.city);
    if (ui.zoom && !ui.ghana) q.set('zoom', String(ui.zoom));
    if (ui.lon !== null && !ui.ghana) q.set('lon', String(ui.lon));
    if (ui.panel) q.set('panel', 'layers');
  }
  if (ui.range !== 'live') q.set('range', ui.range);
  const hidden = EVENT_TYPES.filter((t) => !ui.types[t.id]).map((t) => t.id);
  if (hidden.length) q.set('hide', hidden.join(','));
  const flipped = LAYERS.filter((l) => ui.layers[l.id] !== l.on).map((l) => l.id);
  if (flipped.length) q.set('flip', flipped.join(','));
  const text = q.toString().replaceAll('%2C', ',');
  return text ? `?${text}` : '';
}
