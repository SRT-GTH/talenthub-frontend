import { Link } from 'react-router-dom';
import { LANDING_ROUTES } from '../../../../constants/landingRoutes.js';
import { classNames } from '../../../../utils/classNames.js';
import { ArrowRightIcon } from '../../../shared/assets.jsx';
import { FOCUS, GLASS } from './MapControls.jsx';
import {
  CITY_INFO,
  EVENT_COLORS,
  EVENT_TYPES,
  GHANA_CITIES,
  HEAT,
  LAYERS,
  RANGES,
  REGION_RANKS,
  TICKER,
  TOP_JOBS,
  cityTitle,
  regionOf,
  regionValues,
} from './talentMapData.js';

const CAP = 'text-[11px] font-semibold uppercase leading-[13px] tracking-[0.1em]';

export const RegionPanel = ({ city, range, className }) => {
  const region = regionOf(city);
  const values = regionValues(region, range);
  return (
    <aside
      aria-label="Region activity"
      className={classNames(GLASS, 'flex flex-col gap-[14px] rounded-[16px] p-[18px]', className)}
    >
      <div className="flex justify-between gap-3">
        <span className={classNames(CAP, 'text-white/55')}>
          {city ? 'Selected region' : 'Most active region'}
        </span>
        <span className={classNames(CAP, 'text-white/40')}>{RANGES[range].short}</span>
      </div>
      <div className="flex items-baseline gap-[10px]">
        <h2 className="m-0 font-heading text-[24px] font-semibold leading-[29px] text-white">
          {region}
        </h2>
        <span className="text-[13px] font-semibold text-white/45">
          #{REGION_RANKS.indexOf(region) + 1} of 16
        </span>
      </div>
      <dl className="m-0 flex flex-col gap-[10px]">
        {EVENT_TYPES.map((type, i) => (
          <div key={type.id} className="flex items-center gap-[10px]">
            <dt className="w-[104px] shrink-0 text-[13px] font-medium leading-4 text-white/[.72]">
              {type.label}
            </dt>
            <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-[2px] bg-white/[.06]">
              <span
                className="block h-full rounded-[2px]"
                style={{
                  width: `${Math.max(8, (values[i] / values[0]) * 100)}%`,
                  background: EVENT_COLORS[type.id],
                }}
              />
            </span>
            <dd className="m-0 w-[52px] shrink-0 text-right text-[13px] font-bold leading-4 text-white">
              {values[i].toLocaleString('en-GB')}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
};

export const JobsPanel = ({ className }) => (
  <aside
    aria-label="Jobs in demand"
    className={classNames(GLASS, 'flex flex-col gap-3 rounded-[16px] p-[18px]', className)}
  >
    <div className="flex justify-between gap-3">
      <span className={classNames(CAP, 'text-white/55')}>Jobs in demand</span>
      <span className={classNames(CAP, 'text-white/40')}>Open roles</span>
    </div>
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {TOP_JOBS.map(([name, open, change], i) => (
        <li key={name} className="flex items-center gap-[10px]">
          <span className="text-[12px] font-bold text-white/35">{`0${i + 1}`}</span>
          <span
            className={classNames(
              'min-w-0 flex-1 text-[14px] leading-[17px]',
              i ? 'font-medium text-white/85' : 'font-bold text-white'
            )}
          >
            {name}
          </span>
          <span className="text-[13px] font-bold text-white">{open}</span>
          <span className="w-[36px] text-right text-[12px] font-bold text-[#a8e063]">{change}</span>
        </li>
      ))}
    </ol>
    <a
      href="#rankings"
      className={classNames(
        FOCUS,
        'w-fit pt-[2px] text-[13px] font-bold leading-4 text-white/85 underline underline-offset-4 max-xl:py-3'
      )}
    >
      All rankings
    </a>
  </aside>
);

export const LayersPanel = ({ layers, actions, onClose, className }) => (
  <aside
    id="map-layers"
    aria-labelledby="map-layers-title"
    className={classNames(
      'flex flex-col rounded-[16px] border border-white/[.08] bg-[#06120b]/[.92] pb-3 pt-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)]',
      className
    )}
  >
    <div className="flex items-start justify-between gap-3 pl-4 pr-3">
      <div className="flex flex-col gap-[2px]">
        <h2
          id="map-layers-title"
          className="m-0 font-heading text-[16px] font-semibold leading-[19px] text-white"
        >
          Map layers
        </h2>
        <p className="m-0 text-[12px] leading-[14px] text-white/55">
          Choose what shows on the globe
        </p>
      </div>
      <button
        type="button"
        aria-label="Close map layers"
        onClick={onClose}
        className={classNames(
          FOCUS,
          'flex size-11 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-white/[.06] text-[12px] font-semibold text-white/80 xl:size-7'
        )}
      >
        ✕
      </button>
    </div>
    {['Activity', 'Map'].map((group) => (
      <div key={group} role="group" aria-label={group}>
        <div className="px-4 pb-[6px] pt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">
          {group}
        </div>
        {LAYERS.filter((l) => l.group === group).map((layer) => {
          const on = layers[layer.id];
          return (
            <button
              key={layer.id}
              type="button"
              role="switch"
              aria-checked={on}
              onClick={() => actions.toggleLayer(layer.id)}
              className={classNames(
                FOCUS,
                'flex min-h-[46px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-2 text-left font-sans hover:bg-white/[.05]'
              )}
            >
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-[8px]"
                style={{ background: `${layer.color}24` }}
              >
                <span className="size-2 rounded-full" style={{ background: layer.color }} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="text-[13px] font-semibold leading-4 text-white">
                  {layer.label}
                </span>
                <span className="text-[11px] leading-[13px] text-white/50">{layer.sub}</span>
              </span>
              <span
                aria-hidden="true"
                className={classNames(
                  'relative h-5 w-9 shrink-0 rounded-[10px] transition-colors',
                  on ? 'bg-[#a8e063]' : 'bg-white/[.14]'
                )}
              >
                <span
                  className={classNames(
                    'absolute top-[2px] size-4 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-[left]',
                    on ? 'left-[18px] bg-[#06120b]' : 'left-[2px] bg-white/75'
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    ))}
    <div className="mt-2 flex items-center justify-between border-t border-white/[.08] px-4 pt-1">
      <button
        type="button"
        onClick={actions.resetLayers}
        className={classNames(
          FOCUS,
          'min-h-11 cursor-pointer border-0 bg-transparent p-0 font-sans text-[12px] font-semibold text-[#a8e063] xl:min-h-7'
        )}
      >
        Reset to default
      </button>
      <span className="text-[12px] font-medium text-white/45">
        {LAYERS.filter((l) => layers[l.id]).length} of {LAYERS.length} on
      </span>
    </div>
  </aside>
);

/* The cream card for a hovered or selected city. */
export const CityCard = ({ city, className }) => {
  const ghana = GHANA_CITIES.includes(city);
  const [detail, tag] = CITY_INFO[city] || [
    ghana ? `${HEAT[city]} verified skills this week` : 'On the talent map',
    null,
  ];
  return (
    <div
      data-city-card
      className={classNames(
        'flex flex-col gap-[6px] rounded-[16px] border-[1.4px] border-[#1c2a21] bg-[#fffdf7] px-4 py-[14px] text-left text-[#1c2a21] shadow-[4px_4px_0_#1c2a21]',
        className
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-2">
        <strong className="text-[17px] font-bold leading-5">{cityTitle(city)}</strong>
        {ghana ? (
          <span className="text-[13px] font-medium text-[#575755]">{regionOf(city)}</span>
        ) : null}
      </div>
      <p className="m-0 text-[13px] font-medium leading-4 text-[#1c2a21]/85">{detail}</p>
      {tag ? (
        <p className="m-0 flex items-center gap-[6px] text-[12px] font-semibold leading-[14px] text-[#575755]">
          <span className="size-[7px] shrink-0 rounded-full bg-[#c8951a]" />
          {tag}
        </p>
      ) : null}
      {ghana ? (
        <Link
          to={LANDING_ROUTES.opportunities}
          className={classNames(
            FOCUS,
            'w-fit text-[13px] font-bold leading-4 text-[#387440] underline underline-offset-2 max-xl:py-2'
          )}
        >
          See {city} roles
        </Link>
      ) : null}
    </div>
  );
};

/* Scrolling feed of sample events; still under reduced motion or when motion is paused, and paused on hover. */
export const Ticker = ({ still }) => (
  <div
    aria-hidden="true"
    className="tm-ticker h-9 w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_80px,#000_calc(100%-80px),transparent)]"
  >
    <div
      className={classNames('flex w-max items-center gap-9 py-[10px] pr-9', !still && 'tm-scroll')}
    >
      {[...TICKER, ...TICKER].map(([type, text, ago], i) => (
        <span key={`${text}-${i}`} className="flex items-center gap-2 whitespace-nowrap">
          <span className="size-[6px] rounded-full" style={{ background: EVENT_COLORS[type] }} />
          <span className="text-[13px] font-medium leading-4 text-white/[.78]">{text}</span>
          <span className="text-[10px] font-semibold uppercase leading-3 tracking-[0.1em] text-white/35">
            {ago} ago
          </span>
        </span>
      ))}
    </div>
  </div>
);

export const ArrowLink = ({ href, children, className }) => (
  <a href={href} className={classNames(FOCUS, 'inline-flex items-center gap-[6px]', className)}>
    <span className="underline underline-offset-4">{children}</span>
    <span aria-hidden="true" className="flex size-4 [&>svg]:size-full">
      <ArrowRightIcon />
    </span>
  </a>
);
