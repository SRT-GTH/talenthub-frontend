import bgGrid from '../../assets/hero/institution-panel-bg-grid.webp';
import { splitPx as cq } from '../../utils/splitPanel.js';

/*
 * SplitPanel — the green right panel of the school, agency and staff sign-in pages (Figma 8589:82, 8596:82, 8640:415409; 739 wide).
 * It always fills the height left on screen and never scrolls (SplitPageLayout scrolls the form column only).
 * The photos and cards sit on one stage with the frame's own proportions (739 x `refHeight`). The stage is as large as the panel allows in
 * BOTH directions and centred, so on any screen it is the same picture, only smaller. Children are placed in frame px with splitPx() (`cqw` of the
 * stage); keep every size in splitPx(), font sizes too, or a card stops matching its neighbours when the stage shrinks.
 * Props: label, refHeight (frame height), glowTop (y of the bottom-left glow), children.
 */
const Glow = ({ x, y, color, blur }) => (
  <div
    className="absolute rounded-full"
    style={{
      left: cq(x),
      top: cq(y),
      width: cq(473),
      height: cq(473),
      backgroundColor: `color-mix(in srgb, ${color} 50%, transparent)`,
      filter: `blur(${cq(blur)})`,
    }}
  />
);

const SplitPanel = ({ label, refHeight = 916, glowTop = 666, children }) => (
  <aside
    aria-label={label}
    data-testid="split-panel"
    className="relative hidden min-h-0 shrink-0 self-stretch overflow-hidden bg-[#387440] lg:block"
    style={{ width: 'clamp(360px, 42.77vw, 739px)', containerType: 'size' }}
  >
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Glow x={618} y={-210} color="#F7EFDD" blur={100} />
      <Glow x={-170} y={glowTop} color="#F9EBEA" blur={150} />
      <img
        src={bgGrid}
        alt=""
        draggable={false}
        className="absolute right-0 bottom-0 block max-w-none object-cover"
        style={{ width: cq(358), height: cq(405), transform: 'rotate(180deg)' }}
      />
    </div>
    <div
      aria-hidden="true"
      data-testid="split-panel-stage"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{
        width: `min(100cqw, ${((739 / refHeight) * 100).toFixed(4)}cqh)`,
        aspectRatio: `739 / ${refHeight}`,
        containerType: 'inline-size',
      }}
    >
      {children}
    </div>
  </aside>
);

export default SplitPanel;
