import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import { useUiStyle } from '../../../hooks/useUiStyle.js';
import useDismissableLayer from '../../../hooks/useDismissableLayer.js';
import { MenuDivider, MenuPanel, MenuRow } from '../../ui/MenuPanel.jsx';
import InlineState from '../../ui/InlineState.jsx';
import TimeSelect from '../../ui/TimeSelect.jsx';
import NotifButton from './NotifButton.jsx';
import NotificationRow from './NotificationRow.jsx';
import { useNotificationFeed } from './useNotificationFeed.js';
import { isLoggedIn } from '../../../services/auth.api.js';
import { isSampleMode } from '../../../utils/sampleMode.js';
import {
  COMING_UP,
  FEED_COPY,
  FILTERS,
  FILTER_EMPTY,
  PING_OPTIONS,
  PAGE_GROUPS,
  PAGE_HEADER,
  PING_SETTINGS,
  QUIET_HOURS,
  RECAP,
} from './notificationsData.js';
import iconCollapse from '../../../assets/notifications/icons/action-collapse.svg';
import selectChevron from '../../../assets/notifications/icons/select-chevron.svg';
import pingSettings from '../../../assets/notifications/icons/ping-settings.svg';
import pingChevron from '../../../assets/notifications/icons/ping-chevron.svg';
import railMoon from '../../../assets/notifications/icons/rail-moon.svg';
import doodleSquiggle from '../../../assets/notifications/icons/doodle-squiggle.svg';
import headSparkle from '../../../assets/notifications/icons/head-sparkle.svg';
import headFlame from '../../../assets/notifications/icons/head-flame.svg';
import headDoodleGold from '../../../assets/notifications/icons/head-doodle-gold.svg';
import headDoodleGreen from '../../../assets/notifications/icons/head-doodle-green.svg';
import headDoodleSquiggle from '../../../assets/notifications/icons/head-doodle-squiggle.svg';
import headDoodleRing from '../../../assets/notifications/icons/head-doodle-ring.svg';
import weekSparkleA from '../../../assets/notifications/icons/week-sparkle-a.svg';
import weekSparkleB from '../../../assets/notifications/icons/week-sparkle-b.svg';
import inboxZero from '../../../assets/notifications/illustrations/inbox-zero.svg';

const log = debug('NotificationsScreen');

/*
 * NotificationsScreen — the content column of the full-screen Notifications page
 * (Figma N-05 7471:55841 / N-06 7471:56304, Focused twins 8110:1796 / 8110:2239; the "e" frames only
 * differ by the expanded sidebar, handled by the shell). Layout (1512px canvas): header strip,
 * then filter rail 248 | feed 1fr | right column 340, gap 24.
 *
 * Playful = Bricolage titles, ink borders + shelf shadows, yellow stickers, header decorations
 * (faces / "Seen by 9 recruiters" / streak / doodles) ; Focused = SF Pro titles, hairline borders,
 * mint stickers, no decorations, tighter rows (diff of 7471:55872 vs 8110:1807).
 *
 * Props: home (useTalentHomeState object). `home.filter` / `home.readAll` select the Figma states
 * (N-06 = filter=unread & everything read -> "inbox zero").
 */
const SHELF =
  'playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[4px_4px_0_rgba(28,42,33,0.45),0_10px_24px_rgba(28,42,33,0.06)]';

const Sticker = ({ tone = 'mint', children, className }) => (
  <span
    className={classNames(
      'inline-flex items-center rounded-full px-[11px] py-[5px] font-sans text-[12px] font-bold leading-[14px]',
      tone === 'gold' && 'bg-[#ebf1ec] text-[#1f4d26] playful:bg-[#ffd86b] playful:text-[#1c2a21]',
      tone === 'white' && 'bg-[#ebf1ec] text-[#1f4d26] playful:bg-white playful:text-[#1c2a21]',
      tone === 'mint' && 'bg-[#ebf1ec] text-[#1f4d26] playful:text-[#1c2a21]',
      'playful:border-[1.2px] playful:border-solid playful:border-[#1c2a21] playful:shadow-[2px_2px_0_#1c2a21]',
      className
    )}
  >
    {children}
  </span>
);

/*
 * Quiet hours and ping settings keep their choices on this device (localStorage). The signed-in settings page has the full per-channel
 * matrix (GET / PUT /settings/notifications); these two cards have no field there, so they are saved locally until the backend has one.
 */
const PREFS_KEY = 'gth:notif-page-prefs';
const DEFAULT_PREFS = {
  quiet: { on: true, from: '10:00 PM', to: '7:00 AM' },
  pings: Object.fromEntries(PING_SETTINGS.rows.map((r) => [r.label, r.value])),
};
const readPrefs = () => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(PREFS_KEY) || 'null');
    if (raw?.quiet && raw?.pings)
      return {
        quiet: { ...DEFAULT_PREFS.quiet, ...raw.quiet },
        pings: { ...DEFAULT_PREFS.pings, ...raw.pings },
      };
  } catch {
    /* storage can throw: use the defaults */
  }
  return DEFAULT_PREFS;
};
const usePagePrefs = () => {
  const [prefs, setPrefs] = useState(readPrefs);
  const update = (patch) =>
    setPrefs((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      log('prefs saved', next);
      return next;
    });
  return [prefs, update];
};

// `live` (signed in, ADR-15): the quiet-hours card is left out, because nothing on the server holds pings yet (the choice only
// lives on this device); demo and preview modes keep the drawn card with its time pickers.
const FilterRail = ({ active, onSelect, counts, className, prefs, updatePrefs, live = false }) => {
  const quiet = prefs.quiet.on;
  const setQuiet = (fn) => updatePrefs({ quiet: { ...prefs.quiet, on: fn(prefs.quiet.on) } });
  return (
    <aside
      aria-label={FEED_COPY.railTitle}
      className={classNames(
        'flex flex-col gap-[12px] rounded-[24px] border border-solid border-[#e1eae2] bg-white px-[12px] py-[16px]',
        className
      )}
    >
      <span className="px-[8px] pb-[8px] pt-[4px] font-sans text-[12px] font-bold leading-[14px] text-[#737373]">
        {FEED_COPY.railTitle}
      </span>
      <nav className="flex flex-col gap-[12px] playful:gap-[12px]">
        {FILTERS.map((f) => {
          const on = active === f.id;
          const count = String(counts?.[f.id] ?? 0);
          // Figma only ships white-on-dark for "All" and grey for the rest; the opposite state is
          // the same glyph recoloured with a filter (⚠️ ASSUMPTION — no active frame for the others).
          const whiteGlyph = f.id === 'all';
          const iconFilter = on
            ? whiteGlyph
              ? undefined
              : 'brightness(0) invert(1)'
            : whiteGlyph
              ? 'brightness(0) invert(0.6)'
              : undefined;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(f.id)}
              className={classNames(
                'flex h-[38px] items-center gap-[10px] rounded-[14px] px-[12px] text-left font-sans text-[14px] leading-[17px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green playful:h-[40px]',
                on
                  ? 'bg-[#1c2a21] font-semibold text-white'
                  : 'font-medium text-[#959592] hover:bg-[#f4f7f4]'
              )}
            >
              <img
                src={f.icon}
                alt=""
                aria-hidden="true"
                className="size-[16px] shrink-0"
                style={{ filter: iconFilter }}
              />
              <span className="min-w-0 flex-1 truncate">{f.label}</span>
              <span
                className={classNames(
                  'rounded-full px-[8px] py-[2px] text-[11.5px] font-bold leading-[14px] playful:border playful:border-solid playful:border-[rgba(28,42,33,0.35)]',
                  on
                    ? 'bg-[rgba(255,255,255,0.18)] text-white'
                    : f.hot
                      ? 'bg-[#c8951a] text-white'
                      : 'bg-[#ebf1ec] text-[#2d5d33]'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>
      {live ? null : (
        <>
          <hr className="m-0 h-px border-0 bg-[#e1eae2]" />
          <div className="flex flex-col gap-[8px] rounded-[16px] bg-[#faf4e8] p-[14px]">
            <div className="flex items-center gap-[8px]">
              <img src={railMoon} alt="" aria-hidden="true" className="size-[16px]" />
              <span className="flex-1 font-sans text-[13.5px] font-semibold leading-[16px] text-[#1c2a21]">
                {QUIET_HOURS.label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={quiet}
                aria-label={QUIET_HOURS.label}
                onClick={() => setQuiet((q) => !q)}
                className={classNames(
                  'relative h-[20px] w-[36px] rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
                  quiet ? 'bg-[#387440]' : 'bg-[#c9c9c4]'
                )}
              >
                <span
                  className={classNames(
                    'absolute top-[2px] size-[16px] rounded-full bg-white transition-all',
                    quiet ? 'left-[18px]' : 'left-[2px]'
                  )}
                />
              </button>
            </div>
            <p className="m-0 font-sans text-[12.5px] leading-[18px] text-[#999999]">
              {prefs.quiet.from === DEFAULT_PREFS.quiet.from &&
              prefs.quiet.to === DEFAULT_PREFS.quiet.to
                ? QUIET_HOURS.body
                : `${prefs.quiet.from} – ${prefs.quiet.to}. We hold pings so you can sleep `}
            </p>
            {quiet ? (
              <div className="flex flex-wrap gap-[8px]">
                <TimeSelect
                  label="From"
                  value={prefs.quiet.from}
                  className="min-w-0 flex-1 basis-[110px] [&>button]:w-full"
                  onChange={(from) => updatePrefs({ quiet: { ...prefs.quiet, from } })}
                />
                <TimeSelect
                  label="To"
                  value={prefs.quiet.to}
                  className="min-w-0 flex-1 basis-[110px] [&>button]:w-full"
                  onChange={(to) => updatePrefs({ quiet: { ...prefs.quiet, to } })}
                />
              </div>
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
};

// `live` (signed in): the drawn "Seen by 9 recruiters" and "5-day streak" stickers are sample numbers, so they
// are left out; the unread chip is real (same rule as the Job Postings header).
const PageHeader = ({ caughtUp, unreadCount, live = false }) => (
  <div className="flex items-start justify-between gap-[24px]">
    <div className="flex flex-col gap-[3px]">
      <h1 className="m-0 font-sans text-[clamp(26px,1.97vw,34px)] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1c2a21] playful:font-heading">
        {PAGE_HEADER.title}
      </h1>
      <p className="m-0 font-sans text-[16px] leading-[24px] tracking-[0.2px] text-[#999999]">
        {PAGE_HEADER.subtitle}
      </p>
    </div>
    {/* "GTH · Messages header" decorations — Playful only (hidden in the Focused frames). */}
    <div
      className="relative hidden h-[84px] w-[600px] shrink-0 xl:playful:block"
      aria-hidden="true"
    >
      <span className="absolute left-0 top-[30px] flex">
        {PAGE_HEADER.faces.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className="-ml-[12px] size-[40px] rounded-full border-[3px] border-solid border-white object-cover first:ml-0"
            style={{ zIndex: 4 - i }}
          />
        ))}
      </span>
      <span className="absolute left-[136px] top-[36px] inline-flex items-center gap-[6px] rounded-full border border-solid border-[rgba(0,82,43,0.12)] bg-white px-[12px] py-[7px] font-sans text-[12px] leading-[14px] tracking-[0.2px] text-[#1c2a21] shadow-[0_1px_2px_rgba(28,42,33,0.06)]">
        <span className="size-[8px] rounded-full bg-[#349643]" />
        {caughtUp ? PAGE_HEADER.inboxCaughtUp : PAGE_HEADER.inbox(unreadCount)}
      </span>
      {live ? null : (
        <>
          <span
            className="absolute left-[337px] top-[2px] inline-flex items-center gap-[6px] rounded-full bg-[#387440] px-[14px] py-[8px] font-sans text-[13px] font-medium leading-[16px] tracking-[0.2px] text-white shadow-[0_4px_0_#224626]"
            style={{ transform: 'rotate(2deg)' }}
          >
            <img src={headSparkle} alt="" className="size-[15px]" />
            {PAGE_HEADER.sticker}
          </span>
          <span
            className="absolute left-[430px] top-[36px] inline-flex items-center gap-[6px] rounded-full border-[1.5px] border-solid border-[#c8951a] bg-[#faf4e8] px-[12px] py-[7px] font-sans text-[12px] font-semibold leading-[14px] tracking-[0.2px] text-[#c8951a] shadow-[0_3px_0_rgba(200,149,26,0.45)]"
            style={{ transform: 'rotate(2deg)' }}
          >
            <img src={headFlame} alt="" className="size-[15px]" />
            {PAGE_HEADER.streak}
          </span>
        </>
      )}
      <img src={headDoodleGold} alt="" className="absolute left-[574px] top-0 size-[22px]" />
      <img src={headDoodleGreen} alt="" className="absolute left-[316px] top-[46px] size-[12px]" />
      <img
        src={headDoodleSquiggle}
        alt=""
        className="absolute left-[298px] top-[10px] h-[20px] w-[48px]"
      />
      <img src={headDoodleRing} alt="" className="absolute left-[250px] top-[6px] size-[14px]" />
    </div>
  </div>
);

const InboxZero = ({ onExplore, onAll }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-[12px] px-[24px] py-[48px] text-center">
    <img src={inboxZero} alt="" aria-hidden="true" className="size-[180px]" />
    <Sticker tone="gold" className="playful:bg-[#ffd86b]">
      {FEED_COPY.inboxZero.sticker}
    </Sticker>
    <h2 className="m-0 font-sans text-[31px] font-semibold leading-[37px] text-[#1c2a21] playful:font-heading">
      {FEED_COPY.inboxZero.title}
    </h2>
    <p className="m-0 max-w-[460px] font-sans text-[15px] leading-[22px] text-[#737373]">
      {FEED_COPY.inboxZero.body}
    </p>
    <div className="flex flex-wrap items-center justify-center gap-[12px] pt-[8px]">
      <NotifButton size="md" tone="primary" onClick={onExplore}>
        {FEED_COPY.inboxZero.primary}
      </NotifButton>
      <NotifButton size="md" tone="secondary" onClick={onAll}>
        {FEED_COPY.inboxZero.secondary}
      </NotifButton>
    </div>
  </div>
);

/* Loading rows (no Figma frame for the full screen; mirrors the pop-up's N-04 skeleton ⚠️ ASSUMPTION). */
const FeedSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading notifications"
    className="flex flex-col gap-[10px] px-[16px] pb-[16px] pt-[8px]"
  >
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} className="flex gap-[16px] rounded-[18px] px-[16px] py-[16px]">
        <span className="size-[48px] shrink-0 rounded-full bg-[#eeeeea]" />
        <div className="flex flex-1 flex-col gap-[8px] pt-[4px]">
          <span className="h-[12px] w-[320px] max-w-full rounded-[6px] bg-[#e7e7e7]" />
          <span className="h-[10px] w-[220px] max-w-full rounded-[6px] bg-[#e1eae2]" />
          <span
            className="h-[10px] rounded-[6px] bg-[#e7e7e7]"
            style={{ width: i % 2 ? 99 : 148 }}
          />
        </div>
      </div>
    ))}
  </div>
);

/* Load failure (no Figma frame ⚠️ ASSUMPTION). */
const FeedError = ({ onRetry }) => (
  <div className="flex flex-col items-start gap-[12px] px-[24px] py-[32px]">
    <p className="m-0 font-sans text-[14px] leading-[20px] text-[#595959]">{FEED_COPY.error}</p>
    <NotifButton size="sm" tone="secondary" onClick={onRetry}>
      {FEED_COPY.retry}
    </NotifButton>
  </div>
);

/* One "Your ping settings" row: the pill opens a MenuPanel of how often it pings (Instant / Daily digest / Weekly digest / Off) and a link to the full settings. */
const PingRow = ({ row, value, onChange, onMore }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismissableLayer(ref, open, () => setOpen(false));
  const loud = value === 'Instant';
  return (
    <div ref={ref} className="relative flex items-center gap-[8px] py-[6px]">
      <span className="flex-1 font-sans text-[13.5px] font-medium leading-[16px] text-[#1c2a21]">
        {row.label}
      </span>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${row.label}: ${value}`}
        onClick={() => setOpen((o) => !o)}
        className={classNames(
          'inline-flex min-h-[24px] cursor-pointer items-center gap-[4px] rounded-full border border-solid px-[10px] py-[4px] font-sans text-[12px] font-semibold leading-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
          loud
            ? 'border-[rgba(28,42,33,0.35)] bg-[#ebf1ec] text-[#2d5d33]'
            : 'border-[rgba(28,42,33,0.35)] bg-[#f8f8f4] text-[#595959]'
        )}
      >
        {value}
        <img src={pingChevron} alt="" aria-hidden="true" className="size-[12px]" />
      </button>
      {open ? (
        <MenuPanel
          role="menu"
          aria-label={`${row.label} pings`}
          className="absolute right-0 top-[36px] z-10 w-[200px]"
        >
          {PING_OPTIONS.map((option) => (
            <MenuRow
              key={option}
              role="menuitemradio"
              aria-checked={value === option}
              label={option}
              selected={value === option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            />
          ))}
          <MenuDivider />
          <MenuRow
            role="menuitem"
            label="All notification settings"
            onClick={() => {
              setOpen(false);
              onMore();
            }}
          />
        </MenuPanel>
      ) : null}
    </div>
  );
};

const NotificationsScreen = ({ home, feed: sharedFeed }) => {
  const navigate = useNavigate();
  const { uiStyle } = useUiStyle();
  const filter = home?.filter ?? 'all';
  // The page owns the feed (it also feeds the rail badge); a bare mount fetches its own.
  const ownFeed = useNotificationFeed({
    startRead: Boolean(home?.readAll),
    enabled: !sharedFeed,
  });
  const feed = sharedFeed ?? ownFeed;
  // Signed in (ADR-15): the drawn week recap, "Coming up" interview, quiet hours and ping-setting values are sample data, so they are
  // left out (no API gives them yet; the ping rows link to Settings › Notifications). Demo and preview modes keep them, with the
  // quiet-hours times and ping menus saved on this device (usePagePrefs).
  const live = isLoggedIn() && !isSampleMode();
  // "Newest first" select: the Figma prototype only flips the pill to its open state (no list is drawn),
  // so the menu is our MenuPanel with the two orders. ⚠️ ASSUMPTION: "Oldest first" is the only other order.
  const [order, setOrder] = useState('newest');
  const [prefs, updatePrefs] = usePagePrefs();
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);
  useDismissableLayer(sortRef, sortOpen, () => setSortOpen(false));
  const items = order === 'oldest' ? [...feed.select(filter)].reverse() : feed.select(filter);
  const groups = order === 'oldest' ? [...PAGE_GROUPS].reverse() : PAGE_GROUPS;
  const empty = feed.ready && items.length === 0;
  const onAction = (action) => {
    if (!action?.to) return;
    log('action →', action.to);
    if (/^https?:\/\//i.test(action.to)) window.open(action.to, '_blank', 'noopener');
    else navigate(action.to);
  };
  const setFilter = (id) => {
    log('filter', id);
    home.update({ filter: id === 'all' ? null : id });
  };
  const title = filter === 'unread' ? FEED_COPY.unreadTitle : FEED_COPY.title;

  log('render', { filter, items: items.length, unread: feed.unreadCount });

  return (
    <div className="flex flex-col gap-[24px] px-[clamp(16px,2.31vw,40px)] pb-[32px] pt-[32px] max-md:gap-[16px] max-md:px-[12px] max-md:pt-[16px]">
      <PageHeader
        caughtUp={feed.ready && feed.unreadCount === 0}
        unreadCount={feed.unreadCount}
        live={live}
      />

      <div className="grid items-start gap-[24px] max-md:gap-[12px] lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)_340px]">
        <FilterRail
          active={filter}
          onSelect={setFilter}
          counts={feed.counts}
          prefs={prefs}
          updatePrefs={updatePrefs}
          className="max-lg:hidden"
          live={live}
        />

        {/* Phones / small tablets: the rail collapses into a horizontal chip row (no Figma mobile
            frame ⚠️ ASSUMPTION — same filters, same counts). */}
        <div
          role="group"
          aria-label={FEED_COPY.railTitle}
          className="no-scrollbar -mx-[12px] flex gap-[8px] overflow-x-auto px-[12px] pb-[2px] [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-24px),transparent)] lg:hidden"
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={classNames(
                'inline-flex h-[34px] shrink-0 items-center gap-[6px] whitespace-nowrap rounded-full border border-solid px-[14px] font-sans text-[13px] font-semibold leading-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
                filter === f.id
                  ? 'border-[#1c2a21] bg-[#1c2a21] text-white'
                  : 'border-[#e1eae2] bg-white text-[#595959]'
              )}
            >
              {f.label}
              <span className="text-[13px] font-bold opacity-70">{feed.counts?.[f.id] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* feed */}
        <section
          aria-label={title}
          className={classNames(
            'relative flex min-h-[560px] flex-col overflow-hidden rounded-[24px] border border-solid border-[#e1eae2] bg-white xl:h-[820px] lg:max-xl:h-[820px] max-lg:min-h-0'
          )}
        >
          <div className="flex flex-wrap items-center gap-[10px] pb-[14px] pl-[20px] pr-[16px] pt-[16px]">
            <h2 className="m-0 flex items-center gap-[10px] font-sans text-[21px] font-semibold leading-[26px] text-[#1c2a21] playful:font-heading">
              {title}
              {!empty && feed.unreadCount > 0 && (
                <Sticker tone="gold" className="font-sans">
                  {`${feed.unreadCount} new`}
                </Sticker>
              )}
            </h2>
            <span className="min-w-0 flex-1" />
            <div ref={sortRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={sortOpen}
                aria-label={FEED_COPY.sortLabel}
                onClick={() => setSortOpen((o) => !o)}
                className="inline-flex h-[34px] cursor-pointer items-center gap-[6px] rounded-full border border-solid border-[#e1eae2] bg-white pl-[14px] pr-[12px] font-sans text-[13px] font-semibold leading-[16px] text-[#595959] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                {order === 'oldest' ? FEED_COPY.sortOldest : FEED_COPY.sort}
                <img src={selectChevron} alt="" aria-hidden="true" className="size-[14px]" />
              </button>
              {sortOpen && (
                <MenuPanel
                  role="menu"
                  aria-label={FEED_COPY.sortLabel}
                  className="absolute right-0 top-[40px] z-10 w-[180px]"
                >
                  {[
                    ['newest', FEED_COPY.sort],
                    ['oldest', FEED_COPY.sortOldest],
                  ].map(([value, label]) => (
                    <MenuRow
                      key={value}
                      role="menuitemradio"
                      aria-checked={order === value}
                      label={label}
                      selected={order === value}
                      onClick={() => {
                        log('sort', value);
                        setOrder(value);
                        setSortOpen(false);
                      }}
                    />
                  ))}
                </MenuPanel>
              )}
            </div>
            <NotifButton size="sm" tone="secondary" onClick={feed.markAllRead}>
              {FEED_COPY.markAllRead}
            </NotifButton>
            <button
              type="button"
              aria-label="Collapse to pop-up"
              onClick={() => {
                log('collapse to pop-up');
                navigate('/home?notif=open');
              }}
              className={classNames(
                'flex size-[40px] items-center justify-center rounded-full border border-solid border-[rgba(28,42,33,0.32)] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
                SHELF
              )}
            >
              <img src={iconCollapse} alt="" aria-hidden="true" className="size-[17px]" />
            </button>
          </div>

          {feed.loading ? (
            <FeedSkeleton />
          ) : feed.error ? (
            <FeedError onRetry={feed.refresh} />
          ) : empty && filter !== 'all' && filter !== 'unread' && FILTER_EMPTY[filter] ? (
            <div className="flex flex-1 items-center justify-center p-[24px]">
              <InlineState
                title={FILTER_EMPTY[filter].title}
                className="w-full max-w-[520px]"
                actions={
                  <NotifButton size="md" tone="secondary" onClick={() => setFilter('all')}>
                    {FILTER_EMPTY.seeAll}
                  </NotifButton>
                }
              >
                {FILTER_EMPTY[filter].body}
              </InlineState>
            </div>
          ) : empty ? (
            <InboxZero onExplore={() => navigate('/home')} onAll={() => setFilter('all')} />
          ) : (
            <>
              <div className="flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[12px] pb-[12px] pt-[4px] playful:gap-[8px]">
                {groups.map((g) => {
                  const rows = items.filter((n) => n.group === g.id);
                  if (!rows.length) return null;
                  return (
                    <div key={g.id} className="flex flex-col gap-[2px] playful:gap-[8px]">
                      <div className="flex items-center gap-[8px] px-[16px] pb-[6px] pt-[18px]">
                        <span className="font-sans text-[13px] font-bold leading-[16px] text-[#1c2a21]">
                          {g.label}
                        </span>
                        <span className="font-sans text-[12px] font-medium leading-[14px] text-[#737373]">
                          {rows.length}
                        </span>
                        {g.squiggle && (
                          <img
                            src={doodleSquiggle}
                            alt=""
                            aria-hidden="true"
                            className="hidden h-[6px] w-[30px] playful:block"
                          />
                        )}
                      </div>
                      <ul className="m-0 flex flex-col gap-[2px] p-0 playful:gap-[8px]">
                        {rows.map((n) => (
                          <NotificationRow
                            key={n.id}
                            item={n}
                            variant="page"
                            unread={feed.isUnread(n)}
                            onRead={feed.markRead}
                            onAction={onAction}
                            onSettings={() => {
                              log('row menu -> /settings/notifications', n.id);
                              navigate('/settings/notifications');
                            }}
                          />
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[80px] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#ffffff_100%)]"
              />
            </>
          )}
        </section>

        {/* right column: stacks under the feed below xl */}
        <div className="flex flex-col gap-[16px] lg:max-xl:col-span-2 lg:max-xl:grid lg:max-xl:grid-cols-3 lg:max-xl:items-start">
          {live ? null : (
            <section
              className={classNames(
                'relative flex flex-col gap-[14px] overflow-hidden rounded-[24px] border border-solid border-[rgba(28,42,33,0.1)] bg-[#387440] p-[22px]',
                SHELF
              )}
            >
              <span className="font-sans text-[11.5px] font-bold leading-[14px] text-[#c1d4c4] max-lg:text-[12px]">
                {RECAP.eyebrow}
              </span>
              <h2 className="m-0 font-sans text-[25px] font-semibold leading-[30px] text-white playful:font-heading">
                {RECAP.title}
              </h2>
              <div className="flex items-center">
                {RECAP.faces.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className="-ml-[10px] size-[36px] rounded-full border border-solid border-[#387440] object-cover first:ml-0 playful:border-[2.5px]"
                  />
                ))}
                <span className="-ml-[10px] flex size-[36px] items-center justify-center rounded-full border border-solid border-[#387440] bg-[#ffd86b] font-sans text-[12px] font-bold leading-[14px] text-[#1c2a21] playful:border-[2.5px]">
                  {RECAP.more}
                </span>
              </div>
              <div className="flex flex-wrap gap-[8px] rounded-[8px] bg-[#ebf1ec] p-[4px] playful:rounded-none playful:bg-transparent playful:pb-[4px] playful:pl-0 playful:pr-0 playful:pt-[6px]">
                {RECAP.stickers.map((s, i) => (
                  <Sticker key={s.label} tone={s.tone}>
                    {i === 2 && uiStyle !== 'playful' ? RECAP.focusedXp : s.label}
                  </Sticker>
                ))}
              </div>
              <img
                src={weekSparkleA}
                alt=""
                aria-hidden="true"
                className="absolute right-[22px] top-[16px] hidden size-[22px] playful:block"
              />
              <img
                src={weekSparkleB}
                alt=""
                aria-hidden="true"
                className="absolute right-[40px] top-[46px] hidden size-[12px] playful:block"
              />
            </section>
          )}

          {live ? null : (
            <section className="flex flex-col gap-[12px] rounded-[24px] border border-solid border-[#e1eae2] bg-white p-[18px]">
              <h2 className="m-0 font-sans text-[19px] font-semibold leading-[24px] text-[#1c2a21] playful:font-heading">
                {COMING_UP.title}
              </h2>
              <div className="flex items-center gap-[12px]">
                <span
                  className={classNames(
                    'flex h-[56px] w-[56px] flex-col items-center justify-center rounded-[14px] border border-solid border-[rgba(28,42,33,0.1)] bg-[#faf4e8]',
                    SHELF
                  )}
                >
                  <span className="font-sans text-[11px] font-bold leading-[13px] text-[#967014] max-lg:text-[12px]">
                    {COMING_UP.day}
                  </span>
                  <span className="font-sans text-[21px] font-semibold leading-[26px] text-[#1c2a21] playful:font-heading">
                    {COMING_UP.date}
                  </span>
                </span>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="font-sans text-[14.5px] font-semibold leading-[17px] text-[#1c2a21]">
                    {COMING_UP.event}
                  </span>
                  <span className="font-sans text-[13px] leading-[16px] text-[#595959]">
                    {COMING_UP.when}
                  </span>
                </div>
              </div>
              <div className="flex gap-[8px]">
                <NotifButton
                  size="sm"
                  tone="primary"
                  unavailable="Calendar sync isn’t available yet"
                >
                  {COMING_UP.primary}
                </NotifButton>
                <NotifButton
                  size="sm"
                  tone="secondary"
                  onClick={() => {
                    // Same hand-off as the Home "Start mock interview" CTA: Career Buddy with a prompt.
                    log('prep -> Career Buddy', COMING_UP.event);
                    navigate('/profile/filling/career-buddy', {
                      state: { prompt: COMING_UP.prepPrompt },
                    });
                  }}
                >
                  {COMING_UP.secondary}
                </NotifButton>
              </div>
            </section>
          )}

          <section className="flex flex-col gap-[10px] rounded-[24px] border border-solid border-[#e1eae2] bg-white p-[18px]">
            <div className="flex items-center justify-between gap-[8px]">
              <h2 className="m-0 font-sans text-[19px] font-semibold leading-[24px] text-[#1c2a21] playful:font-heading">
                {PING_SETTINGS.title}
              </h2>
              <img src={pingSettings} alt="" aria-hidden="true" className="size-[16px]" />
            </div>
            {PING_SETTINGS.rows.map((r) =>
              live ? (
                <div key={r.label} className="flex items-center gap-[8px] py-[6px]">
                  <span className="flex-1 font-sans text-[13.5px] font-medium leading-[16px] text-[#1c2a21]">
                    {r.label}
                  </span>
                  <button
                    type="button"
                    aria-label={`${r.label}: change in notification settings`}
                    onClick={() => {
                      // Signed in: the drawn values are sample data; Settings › Notifications holds the real controls.
                      log('ping setting -> /settings/notifications', r.label);
                      navigate('/settings/notifications');
                    }}
                    className="inline-flex cursor-pointer items-center gap-[4px] rounded-full border border-solid border-[rgba(28,42,33,0.35)] bg-[#f8f8f4] px-[10px] py-[4px] font-sans text-[12px] font-semibold leading-[14px] text-[#595959] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                  >
                    Change
                    <img src={pingChevron} alt="" aria-hidden="true" className="size-[12px]" />
                  </button>
                </div>
              ) : (
                <PingRow
                  key={r.label}
                  row={r}
                  value={prefs.pings[r.label] ?? r.value}
                  onChange={(value) => {
                    log('ping setting', r.label, value);
                    updatePrefs({ pings: { ...prefs.pings, [r.label]: value } });
                  }}
                  onMore={() => {
                    log('ping settings -> /settings/notifications');
                    navigate('/settings/notifications');
                  }}
                />
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default NotificationsScreen;
