import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { classNames } from '../../../../utils/classNames.js';
import { ArrowRightIcon } from '../../../shared/assets.jsx';
import { RANKINGS, formatNumber } from './talentMapData.js';
import jobsIcon from '../../../../assets/talentMap/rank-jobs.svg';
import skillsIcon from '../../../../assets/talentMap/rank-skills.svg';
import regionsIcon from '../../../../assets/talentMap/rank-regions.svg';

const SHORT = 7;

const CARDS = [
  {
    id: 'jobs',
    title: 'Jobs in demand',
    icon: jobsIcon,
    sub: (p) => `Open roles on GTH ${p.words}`,
  },
  {
    id: 'skills',
    title: 'Fastest-rising skills',
    icon: skillsIcon,
    sub: (p) => `Growth in verified skills vs last ${p.previous}`,
  },
  {
    id: 'regions',
    title: 'Top regions',
    icon: regionsIcon,
    sub: (p) => `Moments on GTH ${p.words}`,
  },
];

const Sparkline = ({ points }) => {
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const d = points
    .map(
      (v, i) =>
        `${i ? 'L' : 'M'}${((i * 56) / (points.length - 1)).toFixed(1)},${(18 - ((v - min) / span) * 16).toFixed(1)}`
    )
    .join(' ');
  return (
    <svg
      width="56"
      height="20"
      viewBox="0 0 56 20"
      aria-hidden="true"
      className="shrink-0 max-[359px]:hidden"
    >
      <path d={d} fill="none" stroke="#387440" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

const Delta = ({ children }) => (
  <span className="min-w-[51px] shrink-0 rounded-full bg-[#ebf1ec] px-2 py-[3px] text-center text-[13px] font-bold leading-4 text-[#2a5730]">
    {children}
  </span>
);

const Row = ({ kind, row, index, top }) => (
  <li className="flex flex-col gap-2">
    <div className="flex items-center gap-3">
      <span className="w-[18px] shrink-0 text-[15px] font-bold text-[#1c2a21]/45">{index + 1}</span>
      <span
        className={classNames(
          'min-w-0 flex-1 text-[16px] leading-[19px]',
          index ? 'font-semibold' : 'font-bold'
        )}
      >
        {row.name}
      </span>
      {kind === 'skills' ? (
        <Sparkline points={row.spark} />
      ) : (
        <span className="text-[16px] font-bold leading-[19px]">{formatNumber(row.value)}</span>
      )}
      {kind === 'regions' ? null : <Delta>{row.change}</Delta>}
    </div>
    {kind === 'skills' ? null : (
      <div aria-hidden="true" className="h-[6px] overflow-hidden rounded-[4px] bg-[#efede4]">
        <div
          className={classNames('h-full rounded-[4px]', index ? 'bg-[#387440]/85' : 'bg-[#c8951a]')}
          style={{ width: `${(row.value / top) * 91}%` }}
        />
      </div>
    )}
  </li>
);

/* "What Ghana is hiring for, right now." — period switch and three ranked cards (?period=month|year, ?full=jobs,skills,regions). */
const RankingsSection = () => {
  const [params] = useSearchParams();
  const [period, setPeriod] = useState(() =>
    RANKINGS[params.get('period')] ? params.get('period') : 'week'
  );
  const [open, setOpen] = useState(() => (params.get('full') || '').split(','));
  const data = RANKINGS[period];
  const toggle = (id) =>
    setOpen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <section
      id="rankings"
      aria-labelledby="rankings-title"
      className="bg-[linear-gradient(180deg,#fbf6ea_0%,#f1ede2_100%)] px-5 py-14 text-[#1c2a21] md:px-10 md:py-20 xl:px-24 xl:py-[110px]"
    >
      <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-8 xl:gap-11">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[640px] flex-col gap-3">
            <p className="m-0 text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-[#387440]">
              Rankings · updated every hour
            </p>
            <h2
              id="rankings-title"
              className="m-0 font-heading text-[34px] font-semibold leading-[1.04] tracking-[-0.015em] md:text-[44px] xl:text-[52px]"
            >
              What Ghana is hiring for,
              <br className="max-sm:hidden" /> <span className="text-[#387440]">right now.</span>
            </h2>
            <p className="m-0 text-[16px] leading-6 text-[#575755] md:text-[18px]">
              The same live data as the map, ranked. Use it to pick your next skill or your first
              job.
            </p>
          </div>
          <div
            role="group"
            aria-label="Rankings period"
            className="flex w-fit max-w-full shrink-0 gap-[2px] rounded-[14px] border border-[#1c2a21]/[.18] bg-white p-1"
          >
            {Object.entries(RANKINGS).map(([id, p]) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === period}
                onClick={() => setPeriod(id)}
                className={classNames(
                  'min-h-11 cursor-pointer whitespace-nowrap rounded-[10px] border-0 px-2 font-sans text-[14px] min-[360px]:px-3 min-[360px]:text-[15px] leading-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] sm:px-4 xl:min-h-9',
                  id === period
                    ? 'bg-[#387440] font-bold text-white'
                    : 'bg-transparent font-semibold text-[#1c2a21]/75 hover:bg-[#ebf1ec]'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {CARDS.map((card) => {
            const rows = data[card.id];
            const full = open.includes(card.id);
            const top = Math.max(...rows.map((r) => r.value || 0));
            return (
              <article
                key={card.id}
                className="flex min-w-0 flex-col gap-[18px] rounded-[26px] border-[1.4px] border-[#1c2a21] bg-[#fffdf7] px-4 pb-[22px] pt-[26px] shadow-[5px_5px_0_rgba(28,42,33,0.2),0_10px_24px_rgba(28,42,33,0.06)] sm:px-[26px] lg:px-4 xl:px-[26px]"
              >
                <header className="flex items-center gap-[14px]">
                  <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[14px] border border-[#1c2a21]/[.12] bg-[#ebf1ec]">
                    <img src={card.icon} alt="" className="size-[22px]" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <h3 className="m-0 font-heading text-[20px] font-semibold leading-7 xl:text-[23px]">
                      {card.title}
                    </h3>
                    <p className="m-0 text-[14px] font-medium leading-[17px] text-[#575755]">
                      {card.sub(data)}
                    </p>
                  </div>
                </header>
                <ol
                  className={classNames(
                    'm-0 flex list-none flex-col p-0',
                    card.id === 'skills' ? 'gap-[30px]' : 'gap-4'
                  )}
                >
                  {rows.slice(0, full ? rows.length : SHORT).map((row, i) => (
                    <Row key={row.name} kind={card.id} row={row} index={i} top={top} />
                  ))}
                </ol>
                <footer className="flex flex-wrap items-center justify-between gap-[10px] border-t border-[#1c2a21]/10 pt-[14px]">
                  <button
                    type="button"
                    aria-expanded={full}
                    onClick={() => toggle(card.id)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-[10px] border-0 bg-transparent p-0 font-sans text-[15px] font-bold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] xl:min-h-6"
                  >
                    <span className="underline underline-offset-4">
                      {full ? `Show top ${SHORT}` : 'See the full list'}
                    </span>
                    <span
                      aria-hidden="true"
                      className={classNames('flex size-4 [&>svg]:size-full', full && '-rotate-90')}
                    >
                      <ArrowRightIcon />
                    </span>
                  </button>
                  <span className="rounded-[6px] border border-dashed border-[#c8951a] px-2 py-[3px] text-[12px] font-bold leading-[14px] text-[#7a5a0e]">
                    Sample data
                  </span>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RankingsSection;
