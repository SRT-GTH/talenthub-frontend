import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import JobsMenu from './JobsMenu.jsx';
import { debug } from '../../../utils/debug.js';
import {
  JobArrowIcon,
  JobClockIcon,
  JobNoteSparkIcon,
  JobPlusIcon,
  JobSearchIcon,
  JobSparkIcon,
  JobUserIcon,
} from '../../shared/assets.jsx';
import NotifButton from '../notifications/NotifButton.jsx';
import targetArt from '../../../assets/talent-jobs/no-matches-target.svg';
import {
  AppliedRow,
  BookmarkButton,
  BrowseRow,
  JobListRow,
  MatchCard,
  SavedCard,
} from './JobCards.jsx';
import {
  AlertsButton,
  Chip,
  JobSticker,
  JobsHeader,
  JobsTabs,
  MatchToolbar,
  TabSortMenu,
  ViewToggle,
} from './JobsChrome.jsx';
import {
  APPLIED_COPY,
  APPLIED_ROWS,
  BROWSE_COPY,
  BROWSE_ROWS,
  DISCOVERY,
  EMPTY_COPY,
  JOBS_HEADER,
  JOB_INDEX,
  JOB_LIST,
  JOBS_LIVE,
  LOADING_COPY,
  MATCH_FOOTER,
  SAVED_COPY,
  SAVED_JOBS,
  TAB_SORT_DEFAULT,
  jobById,
} from './talentJobsData.js';

const log = debug('JobsScreen');
const byId = jobById;

/*
 * Matched / Saved / Applied order: "Best match" = match score high → low, "Most recent" = posted / saved / applied date
 * new → old.
 * Ties and rows without a score or date keep their source order (Figma order in the demo, feed order live).
 */
const timeOf = (d) => {
  const t = d ? new Date(d).getTime() : NaN;
  return Number.isNaN(t) ? -Infinity : t;
};
const sortRows = (rows, sort, dateKey) =>
  rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const d =
        sort === 'match'
          ? (byId(b.r.id)?.match || 0) - (byId(a.r.id)?.match || 0)
          : timeOf(b.r[dateKey]) - timeOf(a.r[dateKey]);
      return d || a.i - b.i;
    })
    .map((x) => x.r);

const Banner = ({ dim }) => (
  <div
    className={classNames(
      'flex flex-wrap items-center gap-x-[14px] gap-y-[8px] rounded-[20px] border border-solid border-[#c1d4c4] bg-[#ebf1ec] px-[18px] py-[12px]',
      dim ? 'opacity-40' : null
    )}
  >
    <span className="flex shrink-0">
      {DISCOVERY.faces.map((src) => (
        <img
          key={src}
          src={src}
          alt=""
          className="-ml-[8px] size-[28px] rounded-full border-2 border-solid border-white object-cover first:ml-0"
        />
      ))}
    </span>
    <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-[1px]">
      <span className="font-sans text-[14px] leading-[normal] font-semibold text-[#1c2a21]">
        {DISCOVERY.title}
      </span>
      <span className="font-sans text-[12px] leading-[16px] text-[#595959]">{DISCOVERY.body}</span>
    </div>
    <JobSticker>{DISCOVERY.sticker}</JobSticker>
  </div>
);

const Skeleton = () => (
  <div className="flex flex-col gap-[16px]" aria-busy="true">
    <span className="inline-flex w-fit items-center rounded-full border border-solid border-[rgba(28,42,33,0.12)] bg-white px-[12px] py-[6px] font-sans text-[12.5px] leading-[normal] text-[#1c2a21]">
      {LOADING_COPY}
    </span>
    <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex h-[300px] flex-col gap-[14px] rounded-[22px] border border-solid border-[#e1eae2] bg-white p-[18px]"
        >
          <div className="flex items-center gap-[10px]">
            <span className="size-[40px] rounded-[12px] bg-[#ececea]" />
            <span className="flex flex-col gap-[6px]">
              <span className="h-[10px] w-[120px] rounded-full bg-[#ececea]" />
              <span className="h-[8px] w-[80px] rounded-full bg-[#ececea]" />
            </span>
          </div>
          <span className="h-[14px] w-[70%] rounded-full bg-[#ececea]" />
          <span className="flex gap-[6px]">
            <span className="h-[22px] w-[70px] rounded-[8px] bg-[#ececea]" />
            <span className="h-[22px] w-[70px] rounded-[8px] bg-[#ececea]" />
            <span className="h-[22px] w-[70px] rounded-[8px] bg-[#ececea]" />
          </span>
          <span
            className={classNames(
              'h-[64px] rounded-[16px]',
              i === 1 ? 'bg-[#dce8de]' : 'bg-[#f1f1ee]'
            )}
          />
          <span className="mt-auto flex items-center justify-between">
            <span className="h-[8px] w-[60px] rounded-full bg-[#ececea]" />
            <span className="h-[30px] w-[110px] rounded-[10px] bg-[#ececea]" />
          </span>
        </div>
      ))}
    </div>
  </div>
);

/* Where each "No matches… yet" step leads: the skills step of profile filling, Skills Lab, the profile journey. */
const EMPTY_STEP_ROUTES = ['/profile/filling/skills', '/skills-lab', '/profile/engagement'];
const EMPTY_BOOST_ROUTE = '/profile/engagement';

// What the eligibility rules (ADR-06) open to a talent with limits (an under-18, or a JHS / SHS student): above the
// Browse list, and as the explanation when nothing is listed. Nothing is shown when everything is open.
const RestrictionNote = ({ empty = false }) =>
  BROWSE_COPY.restriction ? (
    <div
      role="note"
      className="flex w-full flex-col gap-[4px] rounded-[16px] border border-solid border-[#c1d4c4] bg-[#f3f8f4] px-[16px] py-[12px] text-left"
    >
      <span className="font-sans text-[14px] leading-[18px] font-semibold text-[#1c2a21]">
        {empty ? 'Nothing open to you is listed right now' : 'What you can apply to'}
      </span>
      <span className="font-sans text-[13px] leading-[19px] text-[#3d4a40]">
        {BROWSE_COPY.restriction}
      </span>
    </div>
  ) : null;

const EmptyMatches = ({ jobs }) => {
  const navigate = useNavigate();
  const go = (to, why) => {
    log('empty state ->', why, to);
    navigate(to);
  };
  return (
    <div className="flex flex-col items-center gap-[14px] rounded-[24px] border border-solid border-[#e1eae2] bg-white px-[24px] py-[32px] text-center">
      <RestrictionNote empty={!BROWSE_ROWS.length} />
      <img src={targetArt} alt="" aria-hidden="true" className="size-[150px]" />
      <h2 className="m-0 font-sans text-[31px] leading-[37px] font-semibold text-[#1c2a21] playful:font-heading max-sm:text-[26px]">
        {EMPTY_COPY.title}
      </h2>
      <p className="m-0 max-w-[470px] font-sans text-[13px] leading-[19px] text-[#595959] max-lg:text-[14px]">
        {EMPTY_COPY.body}
      </p>
      <ul className="m-0 flex w-full max-w-[560px] list-none flex-col overflow-hidden rounded-[16px] border border-solid border-[#e1eae2] p-0">
        {[JobPlusIcon, JobSparkIcon, JobUserIcon].map((Icon, i) => (
          <li
            key={EMPTY_COPY.steps[i].title}
            className="border-0 border-b border-solid border-[#e1eae2] last:border-b-0"
          >
            <button
              type="button"
              onClick={() => go(EMPTY_STEP_ROUTES[i], EMPTY_COPY.steps[i].title)}
              className="flex w-full cursor-pointer items-center gap-[12px] border-0 bg-[#f8f8f4] px-[14px] py-[10px] text-left hover:bg-[#f1f1ec] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#387440]"
            >
              <span className="flex size-[26px] shrink-0 items-center justify-center rounded-[8px] border border-solid border-[rgba(28,42,33,0.2)] bg-white">
                <Icon className="size-[15px]" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-sans text-[13px] leading-[normal] font-semibold text-[#1c2a21]">
                  {EMPTY_COPY.steps[i].title}
                </span>
                <span className="font-sans text-[12px] leading-[normal] text-[#737373]">
                  {EMPTY_COPY.steps[i].sub}
                </span>
              </span>
              <JobArrowIcon className="size-[16px] shrink-0" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-[12px] pt-[6px]">
        <NotifButton size="md" tone="primary" onClick={() => go(EMPTY_BOOST_ROUTE, 'boost')}>
          {EMPTY_COPY.primary}
        </NotifButton>
        <NotifButton size="md" tone="secondary" onClick={() => jobs.update({ tab: 'browse' })}>
          {EMPTY_COPY.secondary}
        </NotifButton>
      </div>
    </div>
  );
};

const ListCard = ({ children }) => (
  <div className="overflow-hidden rounded-[22px] border border-solid border-[#e1eae2] bg-white">
    {children}
  </div>
);

/* Matched chips (J-01 "All · 80%+ match · Remote / Hybrid · Internships · Accra"), read from the card fields both sources fill. */
const MATCH_FILTER_TESTS = {
  '80%+ match': (j) => (j.match || 0) >= 80,
  'Remote / Hybrid': (j) => /remote|hybrid/i.test(j.location || ''),
  Internships: (j) => /intern/i.test(`${j.type || ''} ${j.title || ''}`),
  Accra: (j) => /accra/i.test(j.location || ''),
};

const MatchedTab = ({ jobs, saved, toggle }) => {
  const open = (job) => jobs.update({ job: job.id });
  const dismiss = (job) => jobs.update({ modal: 'not-for-me', dismiss: job.id });
  const sub = jobs.sub ?? 'All';
  const sort = jobs.sort ?? TAB_SORT_DEFAULT.matched;
  const visible = JOB_LIST.filter((j) => !jobs.hidden.includes(j.id));
  const shown = sortRows(visible.filter(MATCH_FILTER_TESTS[sub] ?? (() => true)), sort, 'postedAt');
  // A quick filter narrows the list: the footer then counts what is shown instead of the drawn "That's all 6".
  const filtered = sub !== 'All' && Boolean(MATCH_FILTER_TESTS[sub]);
  log('matched order', { sub, sort, filtered, shown: shown.length, of: visible.length });
  const pending =
    jobs.modal === 'not-for-me' ? (jobs.dismiss ?? (JOBS_LIVE ? null : 'bi-intern')) : null;
  const list = jobs.view === 'list';
  return (
    <>
      <Banner />
      {list ? (
        <ListCard>
          {shown.map((j) => (
            <JobListRow
              key={j.id}
              job={j}
              saved={saved.has(j.id)}
              onSave={() => toggle(j.id)}
              onOpen={open}
            />
          ))}
        </ListCard>
      ) : (
        <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 xl:grid-cols-3">
          {shown.map((j, i) => (
            <MatchCard
              key={j.id}
              job={j}
              featured={i === 0}
              onDismiss={dismiss}
              showDismiss={pending === j.id}
              saved={saved.has(j.id)}
              onSave={() => toggle(j.id)}
              onOpen={open}
            />
          ))}
        </div>
      )}
      {filtered ? (
        // ⚠️ ASSUMPTION: no frame draws a filtered footer or an empty filter result; same 12px footer style.
        <p
          role="status"
          className="m-0 text-center font-sans text-[12px] leading-[18px] text-[#737373]"
        >
          {shown.length
            ? `Showing ${shown.length} of ${visible.length} matches.`
            : 'No matches for this filter yet.'}{' '}
          <button
            type="button"
            onClick={() => jobs.update({ sub: null })}
            className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[12px] font-semibold text-[#2d5d33] underline"
          >
            Show all
          </button>
        </p>
      ) : (
        <p className="m-0 text-center font-sans text-[12px] leading-[18px] text-[#737373]">
          {MATCH_FOOTER.done} {MATCH_FOOTER.sub}{' '}
          <button
            type="button"
            onClick={() => jobs.update({ tab: 'browse' })}
            className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[12px] font-semibold text-[#2d5d33] underline"
          >
            {MATCH_FOOTER.link}
          </button>
        </p>
      )}
    </>
  );
};

const LOCATION_OPTIONS = (place) => [
  { id: 'any', label: 'Anywhere in Ghana' },
  {
    id: 'district',
    label: place?.district ? `Near you · ${place.district}` : 'Near you',
    disabled: !place?.district,
  },
  {
    id: 'region',
    label: place?.region ? `In ${place.region}` : 'In your region',
    disabled: !place?.region,
  },
  { id: 'remote', label: 'Remote' },
];
const BROWSE_SORTS = [
  { id: 'newest', label: 'Newest' },
  { id: 'match', label: 'Best match' },
  { id: 'closing', label: 'Closing soon' },
];
const distinct = (rows, key) => [...new Set(rows.map((r) => r[key]).filter(Boolean))].sort();

const BrowseTab = ({ jobs, saved, toggle }) => {
  const [mine, setMine] = useState(false);
  const [query, setQuery] = useState('');
  const [where, setWhere] = useState('any');
  const [type, setType] = useState('any');
  const [pay, setPay] = useState('any');
  const [industry, setIndustry] = useState('any');
  const [sort, setSort] = useState('newest');
  const q = query.trim().toLowerCase();
  const place = BROWSE_COPY.place;
  const types = distinct(BROWSE_ROWS, 'typeLabel');
  const industries = distinct(BROWSE_ROWS, 'industry');
  const rows = (mine ? BROWSE_ROWS.filter((r) => r.match) : BROWSE_ROWS)
    .filter((r) => !q || `${r.title} ${r.meta}`.toLowerCase().includes(q))
    .filter((r) =>
      where === 'any'
        ? true
        : where === 'district'
          ? r.near === 'district'
          : where === 'region'
            ? r.near === 'district' || r.near === 'region'
            : r.near === 'remote'
    )
    .filter((r) => type === 'any' || r.typeLabel === type)
    .filter((r) => pay === 'any' || r.hasPay)
    .filter((r) => industry === 'any' || r.industry === industry)
    .sort((a, b) =>
      sort === 'match'
        ? (b.match || 0) - (a.match || 0)
        : sort === 'closing'
          ? (a.closesInDays ?? 9999) - (b.closesInDays ?? 9999)
          : String(b.posted || '').localeCompare(String(a.posted || ''))
    );
  const filtered =
    where !== 'any' || type !== 'any' || pay !== 'any' || industry !== 'any' || mine || q;
  const open = (r) => jobs.update({ job: r.id });
  const narrowed = where !== 'any' || type !== 'any' || pay !== 'any' || industry !== 'any' || mine;
  const clear = () => {
    log('browse: clear search and filters');
    setQuery('');
    setWhere('any');
    setType('any');
    setPay('any');
    setIndustry('any');
    setMine(false);
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-[10px] gap-y-[10px]">
        <label className="flex h-[40px] min-w-[240px] flex-[0_1_400px] items-center gap-[10px] rounded-full border border-solid border-[rgba(28,42,33,0.15)] bg-white px-[14px]">
          <JobSearchIcon className="size-[20px] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={BROWSE_COPY.search}
            aria-label={BROWSE_COPY.search}
            className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-[#1c2a21] outline-none placeholder:text-[#999999] max-lg:text-[14px]"
          />
        </label>
        <JobsMenu
          label={
            where === 'any' ? 'Location' : LOCATION_OPTIONS(place).find((o) => o.id === where).label
          }
          value={where}
          active={where !== 'any'}
          options={LOCATION_OPTIONS(place)}
          onChange={setWhere}
          hint={place?.district ? null : 'Add your district to your profile to see roles near you.'}
        />
        {types.length ? (
          <JobsMenu
            label={type === 'any' ? 'Job type' : type}
            value={type}
            active={type !== 'any'}
            options={[{ id: 'any', label: 'Any type' }, ...types.map((t) => ({ id: t, label: t }))]}
            onChange={setType}
          />
        ) : null}
        <JobsMenu
          label={pay === 'any' ? 'Pay' : 'Pay listed'}
          value={pay}
          active={pay !== 'any'}
          options={[
            { id: 'any', label: 'Any' },
            { id: 'listed', label: 'Pay listed', note: 'Only roles that show their pay' },
          ]}
          onChange={setPay}
        />
        {industries.length ? (
          <JobsMenu
            label={industry === 'any' ? 'Industry' : industry}
            value={industry}
            active={industry !== 'any'}
            options={[
              { id: 'any', label: 'Any industry' },
              ...industries.map((t) => ({ id: t, label: t })),
            ]}
            onChange={setIndustry}
          />
        ) : null}
        {/* J-18: search + filters on the left, layout / sort / alerts pushed to the right edge */}
        <div className="ml-auto flex flex-wrap items-center gap-[10px]">
          <ViewToggle view={jobs.view} onView={(v) => jobs.update({ view: v })} />
          <JobsMenu
            align="right"
            label={BROWSE_SORTS.find((o) => o.id === sort).label}
            value={sort}
            options={BROWSE_SORTS}
            onChange={setSort}
          />
          <AlertsButton onClick={() => jobs.update({ modal: 'alerts' })} />
        </div>
      </div>
      <RestrictionNote empty={!BROWSE_ROWS.length} />
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <span className="font-sans text-[14px] leading-[normal] font-semibold text-[#1c2a21]">
          {filtered ? `${rows.length} of ${BROWSE_COPY.count}` : BROWSE_COPY.count}
        </span>
        <label className="flex cursor-pointer items-center gap-[8px] font-sans text-[12.5px] text-[#595959]">
          {BROWSE_COPY.onlyMine}
          <button
            type="button"
            role="switch"
            aria-checked={mine}
            aria-label={BROWSE_COPY.onlyMine}
            onClick={() => setMine((m) => !m)}
            className={classNames(
              'relative h-[20px] w-[36px] cursor-pointer rounded-full border-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]',
              mine ? 'bg-[#387440]' : 'bg-[#c9c9c4]'
            )}
          >
            <span
              className={classNames(
                'absolute top-[2px] size-[16px] rounded-full bg-white transition-all',
                mine ? 'left-[18px]' : 'left-[2px]'
              )}
            />
          </button>
        </label>
      </div>
      {!rows.length ? (
        // A search or filter with no result (or no open role at all) says so instead of an empty list.
        <p
          role="status"
          className="m-0 py-[24px] text-center font-sans text-[14px] leading-[20px] text-[#595959]"
        >
          {!filtered
            ? 'No open roles are listed right now.'
            : q
              ? `No roles match “${query.trim()}”${narrowed ? ' with these filters' : ''}.`
              : 'No roles match these filters.'}{' '}
          {filtered ? (
            <button
              type="button"
              onClick={clear}
              className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#2d5d33] underline"
            >
              {q && !narrowed ? 'Clear search' : q ? 'Clear search and filters' : 'Clear filters'}
            </button>
          ) : null}
        </p>
      ) : jobs.view === 'cards' ? (
        <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const full = byId(r.id);
            const [company, ...rest] = r.meta.split(' · ');
            const job = full ?? {
              id: r.id,
              company: { name: company, confidential: false, logo: null },
              title: r.title,
              location: rest.slice(0, 2).join(' · '),
              type: rest[2] ?? '',
              pay: BROWSE_COPY.unmatched,
              match: 0,
              why: [],
              posted: r.age,
            };
            return r.match || full ? (
              <MatchCard
                key={r.id}
                job={job}
                saved={saved.has(r.id)}
                onSave={() => toggle(r.id)}
                onOpen={open}
              />
            ) : (
              <UnmatchedCard key={r.id} row={r} company={company} meta={rest} onOpen={open} />
            );
          })}
        </div>
      ) : (
        <ListCard>
          {rows.map((r) => (
            <BrowseRow
              key={r.id}
              row={r}
              onOpen={open}
              {...(JOBS_LIVE ? { saved: saved.has(r.id), onSave: () => toggle(r.id) } : {})}
            />
          ))}
        </ListCard>
      )}
    </>
  );
};

const UnmatchedCard = ({ row, company, meta, onOpen }) => (
  <article className="flex min-w-0 flex-col gap-[14px] rounded-[22px] border border-solid border-[#e1eae2] bg-white p-[18px]">
    <span className="font-sans text-[13.5px] leading-[normal] font-semibold text-[#1c2a21]">
      {company}
    </span>
    <h3 className="m-0 font-sans text-[23px] leading-[1.2] font-semibold text-[#1c2a21] playful:font-heading max-sm:text-[21px]">
      {row.title}
    </h3>
    <span className="font-sans text-[12px] leading-[16px] text-[#737373]">{meta.join(' · ')}</span>
    <span className="w-fit rounded-full border border-solid border-[rgba(28,42,33,0.15)] bg-[#f8f8f4] px-[12px] py-[4px] font-sans text-[12px] text-[#737373]">
      {BROWSE_COPY.unmatched}
    </span>
    <div className="mt-auto flex items-center justify-between">
      <span className="font-sans text-[12px] text-[#737373]">{row.age}</span>
      <NotifButton size="sm" tone="secondary" onClick={() => onOpen(row)}>
        View opportunity
      </NotifButton>
    </div>
  </article>
);

const SubFilters = ({ items, value, onChange }) => (
  <div className="flex flex-wrap items-center gap-[8px]">
    {items.map((f) => (
      <Chip key={f.id} on={value === f.id} onClick={() => onChange(f.id)}>
        {`${f.label} ${f.count}`}
      </Chip>
    ))}
  </div>
);

const SavedTab = ({ jobs, toggle }) => {
  const [removed, setRemoved] = useState([]);
  // Live: Remove unsaves through the API (the feed reload drops the row); demo: hide it locally.
  const remove = (id) => (JOBS_LIVE ? toggle(id) : setRemoved((r) => [...r, id]));
  const sub = jobs.sub ?? 'all';
  const sort = jobs.sort ?? TAB_SORT_DEFAULT.saved;
  const items = sortRows(
    SAVED_JOBS.filter((s) => !removed.includes(s.id) && byId(s.id)).filter((s) =>
      sub === 'all' ? true : sub === 'closed' ? s.status === 'closed' : s.status !== 'closed'
    ),
    sort,
    'savedAt'
  );
  log('saved order', { sort, ids: items.map((s) => s.id) });
  const open = (j) => jobs.update({ job: j.id });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <SubFilters
          items={SAVED_COPY.filters}
          value={sub}
          onChange={(v) => jobs.update({ sub: v === 'all' ? null : v })}
        />
        <div className="flex flex-wrap items-center gap-[10px]">
          <ViewToggle view={jobs.view} onView={(v) => jobs.update({ view: v })} />
          <TabSortMenu jobs={jobs} value={sort} />
          <AlertsButton onClick={() => jobs.update({ modal: 'alerts' })} />
        </div>
      </div>
      <div className="flex items-center gap-[14px] rounded-[20px] border border-solid border-[#eedeb8] bg-[#faf4e8] py-[14px] pl-[14px] pr-[18px]">
        <JobClockIcon className="size-[18px] shrink-0 text-[#967014]" />
        <span className="font-sans text-[14px] leading-[17px] font-medium text-[#1c2a21] max-sm:text-[13px]">
          {SAVED_COPY.notice}
        </span>
      </div>
      {jobs.view === 'list' ? (
        <ListCard>
          {items.map((s) => (
            <JobListRow
              key={s.id}
              job={byId(s.id)}
              saved
              onSave={() => remove(s.id)}
              onOpen={open}
            />
          ))}
        </ListCard>
      ) : (
        <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 xl:grid-cols-3">
          {items.map((s, i) => (
            <SavedCard
              key={s.id}
              job={byId(s.id)}
              featured={i === 0}
              status={s.status}
              onRemove={() => remove(s.id)}
              onOpen={open}
            />
          ))}
        </div>
      )}
    </>
  );
};

const AppliedTab = ({ jobs }) => {
  const sub = jobs.sub ?? 'all';
  // J-21: a withdrawn application stays in the list, dimmed, with "Apply again" (Active 3 → 2, Closed 1 → 2).
  const withdrawn = !JOBS_LIVE && (jobs.withdrawn || jobs.wd);
  const all = APPLIED_ROWS.map((r) =>
    withdrawn && r.id === 'data-analyst'
      ? {
          ...r,
          step: -1,
          tone: 'withdrawn',
          group: 'closed',
          status: APPLIED_COPY.withdrawnStatus,
          action: APPLIED_COPY.withdrawnAction,
        }
      : r
  );
  const sort = jobs.sort ?? TAB_SORT_DEFAULT.applied;
  const rows = sortRows(
    all.filter((r) =>
      sub === 'all' ? true : sub === 'active' ? r.group !== 'closed' : r.group === sub
    ),
    sort,
    'appliedAt'
  );
  log('applied order', { sort, ids: rows.map((r) => r.id) });
  const filters = withdrawn
    ? APPLIED_COPY.filters.map((f) =>
        f.id === 'active' ? { ...f, count: '2' } : f.id === 'closed' ? { ...f, count: '2' } : f
      )
    : APPLIED_COPY.filters;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <SubFilters
          items={filters}
          value={sub}
          onChange={(v) => jobs.update({ sub: v === 'all' ? null : v })}
        />
        <div className="flex flex-wrap items-center gap-[10px]">
          <TabSortMenu jobs={jobs} value={sort} />
          <AlertsButton onClick={() => jobs.update({ modal: 'alerts' })} />
        </div>
      </div>
      <div className="flex flex-col gap-[14px]">
        {rows.map((r, i) => {
          const j = byId(r.id);
          return (
            <AppliedRow
              key={r.id}
              row={r}
              featured={i === 0 && r.tone === 'good'}
              logo={
                j?.company.logo || r.logo ? (
                  <img
                    src={j?.company.logo || r.logo}
                    alt=""
                    aria-hidden="true"
                    className="size-[40px] shrink-0 rounded-[12px]"
                  />
                ) : (
                  <span
                    className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[#8b5cf6] font-sans text-[14px] font-bold text-white"
                    aria-hidden="true"
                  >
                    {j?.company.initials ?? ''}
                  </span>
                )
              }
              onAction={() => jobs.update({ job: r.id })}
            />
          );
        })}
      </div>
      <div className="flex w-fit items-center gap-[8px] rounded-full bg-[#ebf1ec] px-[14px] py-[8px]">
        <JobNoteSparkIcon className="size-[14px] shrink-0" />
        <span className="font-sans text-[12px] leading-[16px] text-[#2d5d33]">
          {APPLIED_COPY.tip}
        </span>
      </div>
    </>
  );
};

const JobsScreen = ({ jobs }) => {
  const [demoSaved, setDemoSaved] = useState(() => new Set());
  // Live: saved = the talent's bookmarks; toggling calls the API and the feed reloads.
  const saved = JOBS_LIVE
    ? new Set(JOB_INDEX.filter((j) => j.bookmarkId).map((j) => j.id))
    : demoSaved;
  const toggle = (id) => {
    log('toggle save', id);
    if (JOBS_LIVE) {
      jobs.data?.toggleSave(id).catch((err) => log.error('save failed:', err?.message));
      return;
    }
    setDemoSaved((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  // Signed in and the feed is still on its way: the bindings still hold the Figma demo, so show the
  // loading frame on every tab with no demo numbers (sticker, header decor, tab counts, banner).
  const liveLoading = jobs.data?.status === 'loading';
  const empty = jobs.state === 'empty' && jobs.tab === 'matched';
  const loading = jobs.state === 'loading' && (jobs.tab === 'matched' || liveLoading);
  const sticker = liveLoading
    ? null
    : empty
      ? JOBS_HEADER.stickers.empty
      : JOBS_HEADER.stickers[jobs.tab];
  if (liveLoading) log('live feed loading: demo counts hidden', { tab: jobs.tab });

  return (
    <div className="mx-auto flex w-full max-w-[1433px] flex-col gap-[24px] px-[clamp(12px,3vw,52px)] pt-[clamp(16px,1.85vw,32px)] pb-[24px]">
      <JobsHeader sticker={sticker} decor={!liveLoading} />
      <div className="flex flex-col gap-[16px]">
        <JobsTabs
          hideCounts={liveLoading}
          matchedCount={empty ? '0' : undefined}
          tab={jobs.tab}
          onTab={(tab) =>
            jobs.update({
              tab: tab === 'matched' ? null : tab,
              sub: null,
              view: null,
              state: null,
              sort: null,
            })
          }
        />
        {jobs.tab === 'matched' ? <MatchToolbar jobs={jobs} dim={empty} /> : null}
        {loading && !liveLoading ? <Banner dim /> : null}
      </div>
      {empty ? (
        <EmptyMatches jobs={jobs} />
      ) : loading ? (
        <Skeleton />
      ) : jobs.tab === 'matched' ? (
        <MatchedTab jobs={jobs} saved={saved} toggle={toggle} />
      ) : jobs.tab === 'browse' ? (
        <BrowseTab jobs={jobs} saved={saved} toggle={toggle} />
      ) : jobs.tab === 'saved' ? (
        <SavedTab jobs={jobs} toggle={toggle} />
      ) : (
        <AppliedTab jobs={jobs} />
      )}
    </div>
  );
};

export { BookmarkButton };
export default JobsScreen;
