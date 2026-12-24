import { useEffect, useRef, useState } from 'react';
import kofiAvatar from '../../../../assets/engagement-v2/journey/kofi-avatar.svg';
import journeyMap from '../../../../assets/engagement-v2/journey/journey-map.webp';
import { COPY } from './journeyData.js';
import { Region } from './JourneyMapCanvas.jsx';
import JourneyNode from './JourneyNode.jsx';
import { nodePill, nodeSub } from './journeyText.js';

/* Which milestone closes each region (Discoverable ends TAMALE, Top 20% ends KUMASI, Top Talent ends ACCRA). */
const REGION_MILESTONE = { tamale: 'm1', kumasi: 'm2', accra: 'm3' };

const STEP = 94; // one node to the next
const REGION_HEAD = 132; // region top to its first node (leaves room for the "Continue" pill)
const REGION_TAIL = 88; // last node to the next region
const MAX_SPREAD = 220; // furthest a node sits from the middle

/* Winding road: nodes alternate left and right of the middle, region by region. */
const layOut = (model, width) => {
  const spread = Math.min(MAX_SPREAD, width / 2 - 82);
  const nodes = [];
  let y = 0;
  const regions = model.regions.map((r) => {
    const top = y;
    const own = model.nodes.filter((n) =>
      n.kind === 'stage' ? r.stages.includes(n.id) : n.id === REGION_MILESTONE[r.id]
    );
    own.forEach((n, i) => {
      const side = nodes.length % 2 ? 1 : -1;
      nodes.push({ ...n, cx: width / 2 + side * spread, cy: top + REGION_HEAD + i * STEP });
    });
    y = top + REGION_HEAD + (own.length - 1) * STEP + REGION_TAIL;
    return { ...r, x: 12, y: top + 12, top };
  });
  return { nodes, regions, height: y + 28 };
};

const roadThrough = (nodes) =>
  nodes
    .map((n, i) => {
      if (!i) return `M${n.cx} ${n.cy}`;
      const p = nodes[i - 1];
      const mid = (p.cy + n.cy) / 2;
      return `C${p.cx} ${mid} ${n.cx} ${mid} ${n.cx} ${n.cy}`;
    })
    .join('');

/*
 * JourneyMapTall — the road map on phones and tablets (< lg), where the drawn 1112px map would be too small to read.
 * Figma has no phone frame for this page: same photo, road, regions and nodes as JourneyMapCanvas, on a tall road.
 */
const JourneyMapTall = ({ model }) => {
  const hostRef = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { nodes, regions, height } = layOut(model, width);
  const at = nodes.findIndex((n) => n.id === model.current?.id);
  const here = nodes[at];
  const travelled = model.current ? nodes.slice(0, at + 1) : nodes;
  const kofi = width >= 600 ? 64 : 44; // avatar width
  const inward = here && here.cx > width / 2 ? -1 : 1;

  return (
    <div
      ref={hostRef}
      className="relative w-full overflow-hidden rounded-[24px]"
      style={{ height }}
      data-journey-map="tall"
    >
      {width ? (
        <>
          <img
            src={journeyMap}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover [filter:brightness(1.08)_contrast(0.955)_saturate(0.45)] playful:[filter:none]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-white/25" />
          {regions.slice(1).map((r) => (
            <span
              key={r.id}
              aria-hidden="true"
              className="absolute inset-x-[12px] h-0 border-t-[1.5px] border-dashed border-white/[.85]"
              style={{ top: r.top }}
            />
          ))}
          <svg
            aria-hidden="true"
            className="absolute inset-0"
            width={width}
            height={height}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={roadThrough(nodes)} stroke="white" strokeOpacity="0.75" strokeWidth="18" />
            <path d={roadThrough(nodes)} stroke="#a9b8a6" strokeWidth="4" strokeDasharray="1 12" />
            <path
              d={roadThrough(travelled)}
              stroke={model.next ? '#387440' : '#c8951a'}
              strokeWidth="6"
            />
          </svg>
          {regions.map((r) => (
            <Region key={r.id} region={r} />
          ))}
          {nodes.map((n) => (
            <JourneyNode
              key={n.id}
              node={n}
              compact
              sub={nodeSub(n, model)}
              pill={nodePill(n, model)}
            />
          ))}
          {here ? (
            <img
              src={kofiAvatar}
              alt="Kofi's avatar"
              width={kofi}
              height={Math.round(kofi * 1.485)}
              className="absolute"
              style={{
                left: here.cx + inward * (42 + kofi / 2) - kofi / 2,
                top: here.cy + 39 - kofi * 1.485,
              }}
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute bottom-[10px] left-[16px] font-sans text-[12px] font-semibold tracking-[2px] text-white"
          >
            {COPY.gulf}
          </span>
        </>
      ) : null}
    </div>
  );
};

export default JourneyMapTall;
