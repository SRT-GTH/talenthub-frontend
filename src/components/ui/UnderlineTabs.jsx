import { Link } from 'react-router-dom';
import { classNames } from '../../utils/classNames.js';

/*
 * UnderlineTabs — the text tab bar of the parent screens (Figma "tabs" 10057:648 ward page, 10057:913 To review): tabs px14 pt10 pb12, 15px, a 3px underline on the active tab
 * (green #387440, label 600) and #737373 / 500 on the others, a hairline #e1eae2 under the bar, count chips (11.5/700, 12 below lg) beside the label.
 * Props: tabs [{ id, label, to?, onClick?, count?, showZero?, countTone? ('mint' default #ebf1ec | 'amber' ink on #c8951a) }], activeId, label (the nav's accessible name), className.
 * A count of 0 is hidden unless the tab sets `showZero` (To review "all caught up" draws a "0" on every tab).
 * A tab with `to` is a router <Link> (aria-current on the active one); without it a <button> that calls `onClick` (tabs whose page is not designed yet only log).
 * Heights as drawn (Figma 10057:648 ward page and 10057:913 To review, the same in both): an inactive tab is 40 high (pt10 + 18 label + pb12), the active one 43 because its 3px underline is added below.
 * The bar scrolls sideways inside itself on narrow screens with no visible scrollbar.
 * Used by parent/wards/WardShell (ward page) and parent/flags/ReviewCorrections (To review); it replaced three copy-pasted tab bars.
 */
const TAB_BASE =
  'flex shrink-0 cursor-pointer items-center gap-[8px] border-0 border-b-[3px] border-solid bg-transparent px-[14px] pt-[10px] pb-[12px] font-sans text-[15px] leading-normal no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#387440]';

const COUNT_TONES = {
  mint: 'bg-[#ebf1ec] text-[#2d5d33]',
  amber: 'bg-[#c8951a] text-[#1c2a21]',
};

const UnderlineTabs = ({ tabs, activeId, label, className }) => (
  <nav
    aria-label={label}
    className={classNames(
      'flex items-start gap-[4px] overflow-x-auto border-0 border-b border-solid border-[#e1eae2] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
      className
    )}
  >
    {tabs.map((t) => {
      const selected = t.id === activeId;
      const cls = classNames(
        TAB_BASE,
        selected
          ? 'border-[#387440] font-semibold text-[#387440]'
          : '!border-b-0 font-medium text-[#6b6b6b]'
      );
      const inner = (
        <>
          {t.label}
          {t.count || (t.showZero && t.count === 0) ? (
            <span
              className={classNames(
                'rounded-full px-[7px] py-px font-sans text-[11.5px] leading-normal font-bold max-lg:text-[12px]',
                COUNT_TONES[t.countTone] ?? COUNT_TONES.mint
              )}
            >
              {t.count}
            </span>
          ) : null}
        </>
      );
      return t.to ? (
        <Link
          key={t.id}
          to={t.to}
          aria-current={selected ? 'page' : undefined}
          onClick={t.onClick}
          className={cls}
        >
          {inner}
        </Link>
      ) : (
        <button key={t.id} type="button" onClick={t.onClick} className={cls}>
          {inner}
        </button>
      );
    })}
  </nav>
);

export default UnderlineTabs;
