import { useRef, useState } from 'react';
import useDismissableLayer from '../../hooks/useDismissableLayer.js';
import { ArrowheadDownIcon } from '../shared/assets.jsx';
import { classNames } from '../../utils/classNames.js';
import { debug } from '../../utils/debug.js';
import { MenuPanel, MenuRow } from './MenuPanel.jsx';

const log = debug('TimeSelect');

/*
 * TimeSelect — a time-of-day picker: a labelled trigger that opens a `ui/MenuPanel` list of times in steps (default 30 minutes, "9:00 PM" style).
 * Props: label, value (a "9:00 PM" string), onChange(value), error (string; turns the trigger red), stepMinutes, className.
 */
const timeOptions = (stepMinutes = 30) => {
  const out = [];
  for (let m = 0; m < 24 * 60; m += stepMinutes) {
    const h = Math.floor(m / 60);
    const min = String(m % 60).padStart(2, '0');
    out.push(`${h % 12 === 0 ? 12 : h % 12}:${min} ${h < 12 ? 'AM' : 'PM'}`);
  }
  return out;
};

const TimeSelect = ({ label, value, onChange, error, stepMinutes = 30, className }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismissableLayer(ref, open, () => setOpen(false));
  return (
    <div ref={ref} className={classNames('relative flex flex-col gap-[6px]', className)}>
      <span className="font-sans text-[12px] leading-[20px] font-medium tracking-[0.2px] text-[#575755]">
        {label}
      </span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${value}`}
        onClick={() => setOpen((o) => !o)}
        className={classNames(
          'flex h-[44px] w-[160px] cursor-pointer items-center justify-between gap-[8px] rounded-[10px] border border-solid bg-white px-[14px] font-sans text-[14px] leading-[20px] tracking-[0.2px] text-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
          error ? 'border-[#c0392b]' : 'border-[#c1d4c4]'
        )}
      >
        {value}
        <ArrowheadDownIcon className="size-[20px] shrink-0 text-[#387440]" />
      </button>
      {open ? (
        <MenuPanel
          role="listbox"
          aria-label={label}
          className="absolute top-[calc(100%+4px)] left-0 z-30 max-h-[240px] w-[160px] overflow-y-auto"
        >
          {timeOptions(stepMinutes).map((time) => (
            <MenuRow
              key={time}
              role="option"
              aria-selected={time === value}
              label={time}
              selected={time === value}
              onClick={() => {
                log('picked', { label, time });
                onChange(time);
                setOpen(false);
              }}
            />
          ))}
        </MenuPanel>
      ) : null}
    </div>
  );
};

export default TimeSelect;
