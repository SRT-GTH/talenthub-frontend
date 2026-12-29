import { classNames } from '../../../../utils/classNames.js';
import { EVENT_COLORS, EVENT_TYPES, RANGES, VIEWS, formatNumber } from './talentMapData.js';
import globeIcon from '../../../../assets/talentMap/tool-globe.svg';
import flatIcon from '../../../../assets/talentMap/tool-flat-map.svg';
import ghanaIcon from '../../../../assets/talentMap/tool-ghana.svg';
import zoomInIcon from '../../../../assets/talentMap/tool-zoom-in.svg';
import zoomOutIcon from '../../../../assets/talentMap/tool-zoom-out.svg';
import tourIcon from '../../../../assets/talentMap/tool-auto-tour.svg';
import layersIcon from '../../../../assets/talentMap/tool-layers.svg';

export const GLASS =
  'border border-white/[.08] bg-[#06120b]/[.78] xl:bg-[#06120b]/[.66] xl:backdrop-blur-md';
export const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd86b]';
const BUTTON = classNames('cursor-pointer border-0 font-sans', FOCUS);

export const ViewTabs = ({ view, onChange }) => (
  <div
    role="group"
    aria-label="Map view"
    className={classNames(
      GLASS,
      'grid w-full max-w-[460px] grid-cols-2 gap-[2px] rounded-[22px] p-1 min-[480px]:flex min-[480px]:w-fit min-[480px]:rounded-full'
    )}
  >
    {VIEWS.map((v) => {
      const selected = v.id === view;
      return (
        <button
          key={v.id}
          type="button"
          aria-pressed={selected}
          onClick={() => onChange(v.id)}
          className={classNames(
            BUTTON,
            'flex min-h-11 items-center justify-center gap-[6px] whitespace-nowrap rounded-full px-4 text-[13px] leading-4 xl:min-h-8',
            selected
              ? 'bg-white/[.12] font-bold text-white'
              : 'bg-transparent font-semibold text-white/60 hover:bg-white/[.06] hover:text-white/90'
          )}
        >
          {selected ? <span className="size-[6px] rounded-full bg-[#a8e063]" /> : null}
          {v.label}
        </button>
      );
    })}
  </div>
);

const Tool = ({ icon, label, pressed, disabled, onClick, ...rest }) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={pressed}
    disabled={disabled}
    onClick={onClick}
    className={classNames(
      BUTTON,
      'group relative flex size-11 items-center justify-center rounded-[10px] disabled:cursor-default disabled:opacity-35 xl:size-10',
      pressed ? 'bg-white/[.14]' : 'bg-transparent hover:bg-white/[.08]'
    )}
    {...rest}
  >
    <img src={icon} alt="" className="size-[18px] object-contain" />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-[8px] bg-[#fffdf7] px-[10px] py-[6px] text-[12px] font-bold leading-[14px] text-[#1c2a21] xl:group-hover:block xl:group-focus-visible:block"
    >
      {label}
    </span>
  </button>
);

const Divider = () => <span aria-hidden="true" className="hidden h-px w-6 bg-white/10 xl:block" />;

export const ToolRail = ({ ui, zoom, maxZoom, actions, className }) => (
  <div
    role="toolbar"
    aria-label="Map tools"
    className={classNames(
      GLASS,
      'flex w-fit max-w-full flex-wrap items-center justify-center gap-[2px] rounded-[14px] p-1 max-[379px]:max-w-[194px] xl:w-[50px] xl:flex-col xl:flex-nowrap',
      className
    )}
  >
    <Tool
      icon={globeIcon}
      label="Globe view"
      pressed={!ui.flat && !ui.ghana}
      onClick={actions.home}
    />
    <Tool icon={flatIcon} label="Flat map" pressed={ui.flat} onClick={actions.toggleFlat} />
    <Divider />
    <Tool
      icon={ghanaIcon}
      label="Focus on Ghana"
      pressed={ui.ghana}
      onClick={actions.toggleGhana}
    />
    <Tool
      icon={zoomInIcon}
      label="Zoom in"
      disabled={zoom >= maxZoom - 0.05}
      onClick={actions.zoomIn}
    />
    <Tool icon={zoomOutIcon} label="Zoom out" disabled={zoom <= 0.63} onClick={actions.zoomOut} />
    <Divider />
    <Tool
      icon={tourIcon}
      label="Auto tour (kiosk mode)"
      data-tour-button
      onClick={actions.startTour}
    />
    <Tool
      icon={layersIcon}
      label="Layers"
      pressed={ui.panel}
      data-layers-button
      onClick={() => actions.togglePanel()}
    />
  </div>
);

export const Legend = ({ ui, actions }) => {
  const range = RANGES[ui.range];
  const { verify, match, hire } = range.totals;
  return (
    <div
      className={classNames(
        GLASS,
        'flex w-full flex-col items-center gap-3 rounded-[18px] p-3 lg:flex-row lg:flex-wrap lg:justify-start xl:h-[84px] xl:flex-nowrap xl:gap-0 xl:py-0 xl:pl-2 xl:pr-6'
      )}
    >
      <div
        role="group"
        aria-label="Time range"
        className="flex shrink-0 gap-[2px] rounded-[12px] bg-white/[.05] p-1"
      >
        {['live', '7', '30']
          .map((id) => [id, RANGES[id]])
          .map(([id, r]) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === ui.range}
              onClick={() => actions.setRange(id)}
              className={classNames(
                BUTTON,
                'min-h-11 rounded-[9px] px-[14px] text-[13px] leading-4 xl:min-h-[34px]',
                id === ui.range
                  ? 'bg-[#fffdf7] font-bold text-[#1c2a21]'
                  : 'bg-transparent font-semibold text-white/70 hover:text-white'
              )}
            >
              {r.label}
            </button>
          ))}
      </div>
      <div className="grid w-full grid-cols-2 gap-1 sm:grid-cols-4 lg:w-auto xl:ml-[28px]">
        {EVENT_TYPES.map((type) => {
          const on = ui.types[type.id];
          const color = EVENT_COLORS[type.id];
          return (
            <button
              key={type.id}
              type="button"
              aria-pressed={on}
              onClick={() => actions.toggleType(type.id)}
              className={classNames(
                BUTTON,
                'flex min-h-[63px] items-center gap-3 rounded-[12px] bg-transparent px-[18px] py-2 text-left max-[359px]:gap-2 max-[359px]:px-2 xl:px-3 min-[1360px]:px-[18px]',
                'hover:bg-white/[.06]'
              )}
            >
              <span
                className="h-[34px] w-[3px] shrink-0 rounded-[2px]"
                style={{
                  background: color,
                  opacity: on ? 1 : 0.25,
                  boxShadow: on ? `0 0 8px ${color}` : 'none',
                }}
              />
              <span className="flex min-w-0 flex-col gap-px">
                <span
                  className={classNames(
                    'font-heading text-[28px] font-semibold leading-[34px]',
                    on ? 'text-white' : 'text-white/35'
                  )}
                >
                  {formatNumber(range.totals[type.id])}
                </span>
                <span
                  className={classNames(
                    'text-[10px] font-semibold uppercase leading-3 tracking-[0.1em]',
                    on ? 'text-white/55' : 'text-white/30'
                  )}
                >
                  {type.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col items-center gap-[3px] text-center lg:ml-auto lg:items-end lg:text-right">
        <span className="text-[13px] font-semibold leading-4 text-white/85">
          {formatNumber(verify + match + hire)} moments {range.since}
        </span>
        <span className="text-[10px] font-semibold uppercase leading-3 tracking-[0.1em] text-[#ffd86b]/80">
          Sample data · town level only
        </span>
      </div>
    </div>
  );
};
