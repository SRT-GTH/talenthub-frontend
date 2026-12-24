import { classNames } from '../../../../utils/classNames.js';

/*
 * CaretGlyph — the small solid triangle Figma types as "▾" / "▴" / "▸" in SF Pro (filter chips 8482:43, "Jump to" 8508:503, "How consent works" 8497:9 …).
 * The fallback fonts draw those three characters as a 4 px speck, so the full-size triangles ("▼" / "▲" / "▶") are used at a matching size:
 * about 9 x 7 px at the default 9px. Decorative (aria-hidden): the control's own label or aria-expanded carries the meaning.
 * Props: direction 'down' | 'up' | 'right', className (colour, size).
 */
const GLYPH = { down: '▼', up: '▲', right: '▶' };

const CaretGlyph = ({ direction = 'down', className }) => (
  <span
    aria-hidden="true"
    className={classNames('inline-block text-[9px] leading-[1] font-normal', className)}
  >
    {GLYPH[direction]}
  </span>
);

export default CaretGlyph;
