import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import ParentHero from './ParentHero.jsx';
import WardsCard from './WardsCard.jsx';
import WaitingCard from './WaitingCard.jsx';
import ActivityCard from './ActivityCard.jsx';
import ParentRail from './ParentRail.jsx';
import WardAccessCard, { WardAccessBanner } from './WardAccessCard.jsx';
import { EditHomeBanner, EditHomeTray, HomeCardChrome } from '../../talentHome/EditHomePanel.jsx';
import { useParentHomeLayout } from './parentHomeLayout.js';
import offlineWarning from '../../../../assets/parent/home-offline-warning.svg';
import tabHome from '../../../../assets/parent/home-tab-home.svg';
import tabFlag from '../../../../assets/parent/home-tab-flag.svg';
import tabEye from '../../../../assets/parent/home-tab-eye.svg';
import plus from '../../../../assets/parent/home-plus.svg';
import { HOME_TABS, HOME_VARIANTS, OFFLINE } from './data/parentHomeData.js';
import {
  heroDate,
  homeActivity,
  homeGuide,
  homeReadiness,
  homeTabs,
  homeVariant,
  homeWardCards,
  parentChrome,
  salutation,
  waitingItems,
} from '../live/parentLiveView.js';

const log = debug('ParentOverview');

/*
 * ParentOverview — the parent home main column (Figma PD-01 "Main" 10027:1678, 1376 wide, gap 16):
 *   PD-01  10027:1458  variant="busy"
 *   PD-01d 10056:158090 variant="caughtUp" (no "Waiting for your OK" card; Recent activity sits under Your wards)
 *   PD-07  10077:20066  variant="busy" + offline (amber callout 10077:20286 on top: bg #fdf5e0, border rgba(160,112,10,.25), r12)
 * Renders ONLY the column content; <ParentFrame> supplies <main> padding and scroll.
 * Props: variant ('busy' | 'caughtUp'), offline (bool), live (GET /parent/me payload: every card then reads the parent's
 * real wards, flags and activity; the "Who viewed" card is hidden because no such data exists for parents yet).
 * Layout: >= xl two columns (912fr / 448fr, gap 16), below that one column. Tabs only change the selected look (no routing yet).
 * The Abena / Elliot tabs open that ward's page; the offline banner is role="status".
 * Live (Round 2): a paused ward shows WardAccessBanner on top (PD03-08) and WardAccessCard closes the main column (PD06-01); neither is part of the editable layout.
 */
// Overview stays on this page; the ward tabs open that ward's page (Abena: her flag, Elliot: the ward page).
const TAB_TO = { abena: '/parent/wards/abena?tab=flags', elliot: '/parent/wards/elliot' };
const TAB_ICON = { home: tabHome, flag: tabFlag, eye: tabEye };

const ParentOverview = ({ variant = 'busy', offline = false, live = null }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [params, setParams] = useSearchParams();
  const layout = useParentHomeLayout();
  const editing = params.get('edit') === '1';
  const setEditing = (on) => {
    const next = new URLSearchParams(params);
    if (on) next.set('edit', '1');
    else next.delete('edit');
    setParams(next, { replace: true });
  };
  const editHome = { update: ({ edit }) => setEditing(Boolean(edit)) };
  const customize = () => {
    log('Customize: edit home on');
    setEditing(true);
  };
  // One card of the main column, with the edit controls around it.
  const card = (id, node) => (
    <HomeCardChrome key={id} id={id} editing={editing} layout={layout}>
      {node}
    </HomeCardChrome>
  );
  const data = live ? homeVariant(live) : (HOME_VARIANTS[variant] ?? HOME_VARIANTS.busy);
  const tabs = live ? homeTabs(live) : HOME_TABS;
  const tabTo = live
    ? Object.fromEntries(tabs.filter((t) => t.to).map((t) => [t.id, t.to]))
    : TAB_TO;
  const mainCards = live
    ? {
        wards: <WardsCard wards={homeWardCards(live)} />,
        waiting: (
          <WaitingCard items={waitingItems(live)} reviewCount={live.counts?.toReview || 0} />
        ),
        activity: (
          <ActivityCard
            items={homeActivity(live)}
            seeAllTo={
              live.wards?.[0] ? `/parent/wards/${live.wards[0].id}?tab=activity` : '/parent/wards'
            }
          />
        ),
      }
    : { wards: <WardsCard />, waiting: <WaitingCard />, activity: <ActivityCard /> };
  log('render', { variant, offline, tab, live: Boolean(live), showWaiting: data.showWaiting });

  return (
    <div className="mx-auto flex w-full max-w-[1376px] flex-col gap-[16px]">
      {offline && (
        <div
          role="status"
          className="flex items-start gap-[12px] rounded-[12px] border border-solid border-[rgba(160,112,10,0.25)] bg-[#fdf5e0] px-[16px] py-[14px]"
        >
          <img src={offlineWarning} alt="" className="size-[18px] shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-[2px] leading-normal">
            <p className="m-0 font-sans text-[14px] font-semibold text-[#a0700a]">
              {OFFLINE.title}
            </p>
            <p className="m-0 font-sans text-[13px] text-[#1c2a21]/85">{OFFLINE.body}</p>
          </div>
        </div>
      )}

      {/* Round 2 (PD03-08): a paused ward is said on the home, not only on its own page. */}
      {live ? <WardAccessBanner wards={live.wards} /> : null}
      {editing && <EditHomeBanner home={editHome} layout={layout} />}

      {live ? (
        <ParentHero
          onCustomize={customize}
          firstName={parentChrome(live).firstName}
          greeting={data.greeting}
          stats={data.stats}
          date={heroDate()}
          salutation={salutation()}
        />
      ) : (
        <ParentHero greeting={data.greeting} stats={data.stats} onCustomize={customize} />
      )}

      <div
        role="tablist"
        aria-label="Home views"
        className="flex items-center gap-[6px] rounded-[16px] border border-solid border-[#e7e7e7] bg-[#f8f8f4] px-[6px] py-[20px]"
      >
        {tabs.map((t) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                log('tab:', t.id);
                if (tabTo[t.id]) navigate(tabTo[t.id]);
                else setTab(t.id);
              }}
              className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-[8px] rounded-[12px] px-[16px] py-[12px] font-sans text-[15px] leading-normal whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] ${
                selected
                  ? 'border border-solid border-[#1c2a21]/10 bg-white font-bold text-[#1c2a21] shadow-[0_2px_4px_rgba(28,42,33,0.04),0_1px_1px_rgba(28,42,33,0.04)]'
                  : 'bg-[#f8f8f4] font-semibold text-[#595959]'
              }`}
            >
              <img src={TAB_ICON[t.icon]} alt="" className="size-[18px] shrink-0 object-contain" />
              {t.label}
              {t.chip && (
                <span className="rounded-full bg-[#ebf1ec] px-[10px] py-[4px] font-sans text-[12px] leading-normal font-semibold text-[#387440] max-sm:hidden">
                  {t.chip}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-[16px] xl:grid-cols-[minmax(0,912fr)_minmax(0,448fr)]">
        <div className="flex min-w-0 flex-col gap-[16px]">
          {layout.onPage
            .filter((c) => c.id !== 'waiting' || data.showWaiting)
            .map((c) => card(c.id, mainCards[c.id]))}
          {/* Round 2 (PD06-01): one place that lists every ward with its access, to opt out or restore (fixed: not part of the editable layout). */}
          {live ? <WardAccessCard wards={live.wards} /> : null}
        </div>
        {live ? (
          <ParentRail guide={homeGuide(live)} readiness={homeReadiness(live)} viewers={null} />
        ) : (
          <ParentRail />
        )}
      </div>

      {editing ? (
        <EditHomeTray layout={layout} />
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-[8px] rounded-[20px] border border-dashed border-[#c1d4c4] px-[20px] py-[24px]">
          <img src={plus} alt="" className="size-[16px]" />
          <p className="m-0 font-sans text-[14px] leading-normal font-medium text-[#595959]">
            Add cards or rearrange your home
          </p>
          <button
            type="button"
            onClick={customize}
            className="cursor-pointer rounded-[4px] border-0 bg-transparent p-0 font-sans text-[14px] leading-normal font-semibold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
          >
            Customize
          </button>
        </div>
      )}
    </div>
  );
};

export default ParentOverview;
