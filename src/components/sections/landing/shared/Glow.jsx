/*
 * Glow — the soft coloured circle behind landing sections (Figma: ellipse with a layer blur).
 * Drawn as a radial gradient, never with CSS `blur()`: iPhone Safari redraws a 600px blur while scrolling and
 * leaves the rest of the page white when it can't keep up.
 *
 * `size` and `blur` are Figma's numbers; `className` places the circle (the soft edge spills outside it).
 */
const STOPS = 16;
const REACH = 2.6; // the blur fades to nothing about 2.6 blur-radii outside the circle

/* Strength of a blurred circle at distance d from its centre: circle (radius r) convolved with a Gaussian (sigma). */
const strengthAt = (d, r, sigma) => {
  const step = sigma / 8;
  const g = (v) => Math.exp((-v * v) / (2 * sigma * sigma));
  let sum = 0;
  for (let x = -r; x <= r; x += step) {
    const half = Math.sqrt(Math.max(0, r * r - x * x));
    const gx = g(x - d);
    for (let y = -half; y <= half; y += step) sum += gx * g(y);
  }
  return Math.min(1, (sum * step * step) / (2 * Math.PI * sigma * sigma));
};

const cache = new Map();
const glowGradient = (size, blur, rgb, alpha) => {
  const key = `${size}|${blur}|${rgb}|${alpha}`;
  if (!cache.has(key)) {
    const edge = size / 2 + blur * REACH;
    const stops = Array.from({ length: STOPS + 1 }, (_, i) => {
      const a = i === STOPS ? 0 : alpha * strengthAt((edge * i) / STOPS, size / 2, blur);
      return `rgba(${rgb},${a.toFixed(4)}) ${((i / STOPS) * 100).toFixed(2)}%`;
    });
    cache.set(key, `radial-gradient(closest-side, ${stops.join(', ')})`);
  }
  return cache.get(key);
};

const Glow = ({ size, blur, rgb, alpha, className = '', style }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute ${className}`}
    style={{ width: size, height: size, ...style }}
  >
    <div
      className="absolute"
      style={{ inset: -blur * REACH, background: glowGradient(size, blur, rgb, alpha) }}
    />
  </div>
);

export default Glow;
