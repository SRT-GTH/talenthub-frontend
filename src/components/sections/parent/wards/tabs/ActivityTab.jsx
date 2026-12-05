import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { debug } from '../../../../../utils/debug.js';
import ParentButton from '../../ParentButton.jsx';
import ParentStateCard from '../../states/ParentStateCard.jsx';
import FilterChips from './FilterChips.jsx';
import TabCard from './TabCard.jsx';
import TabRow from './TabRow.jsx';
import spotCaughtUp from '../../../../../assets/parent/spot-caught-up.svg';
import spotSearch from '../../../../../assets/parent/spot-search.svg';
import { ICONS, activityData } from './data/tabsData.js';

const log = debug('ActivityTab');

/*
 * ActivityTab — PW-13 10049:1713, content under the ward header + tabs: one 1329-wide column, gap 20.
 * Filter chips (All / Learning / Skills / Clubs / Volunteering), then two cards "This week" and "Earlier" (11/700 uppercase labels) of icon-tile rows without trailing chips.
 * Empty (no rows) and filtered-empty (a chip with nothing under it) use ParentStateCard; demo `?state=empty`, `?filter=clubs&state=filtered-empty` (no frame).
 * Props: ward (wardsData entry; the rows are the same mock set for every ward), data (live: { filters, groups } from
 * parentLiveView activityTab; an empty live feed shows one note card).
 */
const ActivityTab = ({ ward, data }) => {
  const [params] = useSearchParams();
  const base = data || activityData();
  // Demo states (no frame): `?state=empty` nothing yet · `?state=filtered-empty` the chosen category (`?filter=clubs`, default Clubs) has no rows. `?filter=` preselects a chip.
  const demo = data ? null : params.get('state');
  const pick = (name) => base.filters.find((f) => f.toLowerCase().startsWith(name.toLowerCase()));
  const startFilter = (params.get('filter') && pick(params.get('filter'))) || base.filters[0];
  const emptyCat =
    demo === 'filtered-empty'
      ? startFilter === base.filters[0]
        ? pick('clubs')
        : startFilter
      : null;
  const d =
    demo === 'empty'
      ? { ...base, groups: [] }
      : emptyCat
        ? {
            ...base,
            groups: base.groups
              .map((g) => ({ ...g, rows: g.rows.filter((r) => r.cat !== emptyCat) }))
              .filter((g) => g.rows.length),
          }
        : base;
  const [filter, setFilter] = useState(emptyCat || startFilter);
  if (d.groups.length === 0) {
    return (
      <ParentStateCard
        size="compact"
        role="status"
        spot={spotCaughtUp}
        title={`No activity from ${ward.firstName} yet`}
      >
        When {ward.firstName} finishes an assessment, verifies a skill or adds a certificate, it
        shows here.
      </ParentStateCard>
    );
  }
  const groups =
    filter === d.filters[0]
      ? d.groups
      : d.groups
          .map((g) => ({ ...g, rows: g.rows.filter((r) => r.cat === filter) }))
          .filter((g) => g.rows.length);
  log('render, ward:', ward?.id, 'filter:', filter, 'groups:', groups.length);
  return (
    <div className="flex w-full min-w-0 flex-col gap-[20px]">
      <FilterChips items={d.filters} label="Filter activity" value={filter} onChange={setFilter} />
      {groups.length === 0 ? (
        <ParentStateCard
          size="compact"
          role="status"
          spot={spotSearch}
          title={`Nothing under ${filter} yet`}
          actions={
            <ParentButton variant="secondary" onClick={() => setFilter(d.filters[0])}>
              Show all activity
            </ParentButton>
          }
        >
          {ward.firstName} has no {filter.toLowerCase()} activity to show. Try another filter.
        </ParentStateCard>
      ) : null}
      {groups.map((g) => (
        <TabCard key={g.id} title={g.label} variant="label" id={`activity-${g.id}`}>
          <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
            {g.rows.map((r, i) => (
              <TabRow
                key={r.id}
                icon={ICONS[r.icon]}
                title={r.title}
                sub={r.sub}
                last={i === g.rows.length - 1}
              />
            ))}
          </ul>
        </TabCard>
      ))}
    </div>
  );
};

export default ActivityTab;
