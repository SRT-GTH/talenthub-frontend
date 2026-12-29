import HomeLogoLink from '../../shared/HomeLogoLink.jsx';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import { closeOtherNavPopups } from '../../../utils/navPopups.js';
import CommunityIcon from '../community/CommunityIcon.jsx';
import { icons } from '../community/communityIcons.js';
import { TOP_NAV } from './dashboardData.js';
import DashboardSearchSheet from './DashboardSearchSheet.jsx';
import gthLogo from '../../../assets/engagement/GTHLogo 1.svg';
import avatarNav from '../../../assets/community/avatar-recruiter-nav.svg';
import emmaAvatar from '../../../assets/parent/emma.webp';
import chipUser from '../../../assets/parent/spaces-user.svg';
import {
  TalentNavProfileAvatarIllustration,
  TalentNavStreakPlayfulFigureIcon,
} from '../../shared/assets.jsx';
import StyleSwitch from '../../ui/StyleSwitch.jsx';
import { useTalentSwitcher } from '../talentHome/talentSwitcher.js';
import { getTalentNavData, getTalentSidebarData } from '../talentHome/talentShellData.js';
import TalentA11yMenu from '../talentHome/TalentA11yMenu.jsx';
import NotificationPopover from '../notifications/NotificationPopover.jsx';
import HelpPopover from '../notifications/HelpPopover.jsx';
import { NOTIFICATIONS_CHANGED } from '../notifications/useNotificationFeed.js';
import { fetchNotifications } from '../../../services/notifications.api.js';
import StreakPopover from '../talentStreak/StreakPopover.jsx';
import { useLiveStreak } from '../talentStreak/useLiveStreak.js';
import { isLoggedIn } from '../../../services/auth.api.js';
import { useRecruiterShell } from '../../../hooks/useRecruiterShell.js';

const log = debug('DashboardTopNav');

/*
 * DashboardTopNav — the dashboard-style top bar on every community screen.
 * Source: Figma `7025:85392` (identical instance on all ten frames).
 *
 * Layout: logo + global search (⌘K badge) on the left; streak pill, help /
 * notifications / messages icon buttons, language switcher, accessibility
 * toggle and the profile chip on the right.
 *
 * Deliberately NOT `EngagementTopNav` — that header is the profile-filling
 * chrome (Save & Exit + help + user chip, no search, no notification cluster).
 * Figma's community header shares only the logo, so a separate component is
 * correct rather than bending EngagementTopNav with flags. It does reuse the
 * same committed logo asset (`assets/engagement/GTHLogo 1.svg`).
 *
 * Figma geometry: h 87, px 56, py 12, bottom border #e7e7e7 + bottom.100 shadow.
 * Horizontal padding + logo height are clamped so the bar scales down.
 */

/* `active` (talent bell only, Figma 8315:464138 / 8315:463694): 'page' = on /notifications — green
   face, ink ring, white glyph, no badge; 'open' = the pop-up is open — mint face, green ring. */
const NavIconButton = ({ src, label, badge, onClick, className, active }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={classNames(
      'relative inline-flex size-[36px] max-lg:size-[40px] shrink-0 items-center justify-center rounded-[18px] max-lg:rounded-[20px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green',
      active === 'page' && 'border border-solid border-[#1c2a21] bg-[#387440]',
      active === 'open' && 'border border-solid border-[#387440] bg-[#ebf1ec]',
      !active && 'bg-[#f8fafc] hover:bg-[#eef2f6]',
      className
    )}
  >
    <span
      style={active === 'page' ? { filter: 'brightness(0) invert(1)' } : undefined}
      className="inline-flex"
    >
      <CommunityIcon src={src} size={src === icons.navMessage ? 18 : 16} />
    </span>
    {badge && active !== 'page' && (
      <span className="absolute -top-[1.5px] left-[22.67px] max-lg:left-[26px] max-lg:top-[2px] inline-flex size-[16px] max-lg:size-auto max-lg:h-[18px] max-lg:min-w-[18px] max-lg:px-[4px] max-lg:leading-none items-center justify-center overflow-hidden rounded-[100px] border-[1.5px] border-white bg-danger font-sans text-[10px] max-lg:text-[12px] font-semibold leading-5 tracking-[0.2px] text-white">
        {badge}
      </span>
    )}
  </button>
);

/* Streak pill: a plain span on recruiter pages, a button that opens the Streak pop-up on talent pages. */
const StreakPillTag = (props) => {
  const { as, pillRef, open, count, onClick, className, children } = props;
  if (as !== 'button') return <span className={className}>{children}</span>;
  return (
    <button
      ref={pillRef}
      type="button"
      aria-label={`Streak, ${count} days`}
      aria-expanded={open}
      onClick={onClick}
      className={classNames(
        className,
        'cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'
      )}
    >
      {children}
    </button>
  );
};

/*
 * Talent variant (`/home`, Figma `Nav` 8315:461634): pass `talentHome` (useTalentHomeState()).
 * Everything talent-specific is gated on it — recruiter/community pages never pass it and render
 * byte-identically. Adds: search opens the global search (⌘K / Ctrl+K), style switch, Playful streak
 * mark, per-state streak/counts, accessibility toggle (`a11y` param), talent avatar.
 * `orgSlot` (recruiter dashboard): a node rendered before the profile chip — the org switcher.
 * `panels` (recruiter dashboard, add-only): { notifications, onNotifications, language, onLanguage, a11yOpen, onA11y, search, searchQuery, onSearchInput, onSearchFocus } — pop-up nodes anchored under the bell / language button and the
 * state of the shared accessibility menu. Recruiter Settings & Account (add-only, inert unless passed): `onHelp` / `helpOpen` / `help` (the ? button and its pop-over node) and `onProfile` / `profileOpen` / `profileMenu` (the profile chip and its menu node); `onMessages` (the messages icon; recruiter pages get these from DashboardShell's recruiter defaults). Pages that do not pass it render exactly as before.
 */
const DashboardTopNav = ({ className, talentHome, orgSlot, panels }) => {
  const isTalent = Boolean(talentHome);
  // "My career" chip: Emma's sample, or a signed-in account that really holds a parent role too (null otherwise).
  const switcher = useTalentSwitcher(talentHome);
  // Signed-in recruiter: their own name and unread count, never the demo "Kofi A." / bell 5 (null for demo sessions).
  const recruiter = useRecruiterShell();
  // Playful complete/top frames draw a lime-gradient avatar; day 1/discoverable a softer #7aa870 one.
  const talentFlat = isTalent && Boolean(getTalentSidebarData(talentHome.stateKey).flat);
  const nav = isTalent
    ? {
        ...TOP_NAV,
        ...getTalentNavData(talentHome.stateKey, talentHome.live, talentHome.persona),
        // Optional per-page override (the Notifications frames show streak 12 on the day-1 shell).
        // Demo data only: with real data (`live`) the streak stays "–" until a backend exists.
        ...(talentHome.navStreak && !talentHome.live
          ? { streakCount: talentHome.navStreak }
          : null),
        // /learning frames (7522:104 / 8110:10737): bell 5, messages 4.
        ...(talentHome.navMessageCount !== undefined && !talentHome.live
          ? { messageCount: talentHome.navMessageCount }
          : null),
      }
    : recruiter
      ? {
          ...TOP_NAV,
          profileName: recruiter.shortName || '\u00a0',
          messageCount: recruiter.unreadMessages || 0,
          // The real unread count arrives below (GET /notifications); nothing until then (ADR-15).
          notificationCount: '',
          streakCount: '\u2013',
        }
      : TOP_NAV;
  // Phone-only: the inline search field is `md:flex`, so < md gets an icon
  // button that opens DashboardSearchSheet instead.
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!isTalent) return undefined;
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        log('⌘K → open global search');
        talentHome.update({ search: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTalent, talentHome]);

  // Talent only: the bell / help buttons anchor the Notifications pop-up and the Help pop-over
  // (Figma 7471:53182 / 8376:10396). Recruiter + community pages keep the presentational buttons.
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const bellRef = useRef(null);
  const streakRef = useRef(null);
  // Streak pop-up (Figma 7532:2): `?streak=open|done|risk|freeze|lost|new` works on every talent page, whichever
  // page-state hook owns the URL, so it is read from the query string here.
  const [streakParams, setNavParams] = useSearchParams();
  const streakState = ['open', 'done', 'risk', 'freeze', 'lost', 'new'].includes(
    streakParams.get('streak')
  )
    ? streakParams.get('streak')
    : null;
  // Live streak (GET /streak) for a signed-in talent; `?demo=1` keeps the drawn numbers.
  const liveStreakOn =
    isTalent && isLoggedIn() && streakParams.get('demo') !== '1' && !talentHome.persona;
  const liveStreak = useLiveStreak({ enabled: liveStreakOn });
  const streakCount = liveStreakOn
    ? liveStreak.data
      ? String(liveStreak.data.summary.current)
      : '–'
    : nav.streakCount;
  const helpRef = useRef(null);

  // Bell count: the page load gives it (talentHomeState live.notifications.unread); after a read
  // in the pop-up / full screen the feed broadcasts and the count is re-read here.
  // Signed-in recruiter: their own unread count, read on mount (no page load carries it) and after every read in the panel.
  const recruiterBell = !isTalent && Boolean(recruiter);
  const [liveUnread, setLiveUnread] = useState(null);
  useEffect(() => {
    if (!isTalent && !recruiterBell) return undefined;
    const onChange = () => {
      fetchNotifications({ limit: 1 })
        .then(({ unreadCount }) => {
          log('bell count →', unreadCount);
          setLiveUnread(unreadCount);
        })
        .catch((err) => log.error('bell count refresh failed:', err?.message));
    };
    if (recruiterBell) onChange();
    window.addEventListener(NOTIFICATIONS_CHANGED, onChange);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED, onChange);
  }, [isTalent, recruiterBell]);
  const bellCount =
    (isTalent || recruiterBell) && liveUnread !== null
      ? liveUnread > 0
        ? String(liveUnread)
        : ''
      : nav.notificationCount;

  const handleAction = (action) => {
    if (isTalent && action === 'notifications') {
      log('toggle notifications pop-up');
      // Opening a pop-up closes every other one in the bar (utils/navPopups.js).
      talentHome.update(
        talentHome.notif
          ? { notif: null, tip: null }
          : { ...closeOtherNavPopups('talent', 'notif'), notif: 'open', tip: null }
      );
      return;
    }
    if (isTalent && action === 'streak') {
      log('toggle streak pop-up');
      talentHome.update(
        streakState
          ? { streak: null }
          : { ...closeOtherNavPopups('talent', 'streak'), streak: 'open' }
      );
      return;
    }
    if (isTalent && action === 'help') {
      log('toggle help pop-over');
      // The pop-over's own views (`?help=page|searching|none`) count as open too, so "?" closes them.
      const helpShown =
        talentHome.helpOpen || ['page', 'searching', 'none'].includes(streakParams.get('help'));
      talentHome.update(
        helpShown
          ? { help: null, q: null }
          : { ...closeOtherNavPopups('talent', 'help'), help: true }
      );
      return;
    }
    // The messages icon opens the talent inbox (a pop-up may replace this once the header designs land).
    if (isTalent && action === 'messages') {
      log('messages icon -> /messages');
      if (pathname !== '/messages') navigate('/messages');
      return;
    }
    // On Messages the EN pill opens the language menu (Figma L-01, "Coming soon" languages).
    if (isTalent && action === 'language' && pathname === '/messages') {
      log('language pill -> ?lang=menu');
      talentHome.update(
        talentHome.lang === 'menu'
          ? { lang: null }
          : { ...closeOtherNavPopups('talent', 'lang'), lang: 'menu' }
      );
      return;
    }
    // Elsewhere the talent EN pill opens the Profile menu's language panel (`?menu=language`, PM-02).
    if (isTalent && action === 'language') {
      const onLanguage = streakParams.get('menu') === 'language';
      log('language pill ->', onLanguage ? 'close' : '?menu=language');
      const next = new URLSearchParams(streakParams);
      if (onLanguage) next.delete('menu');
      else {
        Object.keys(closeOtherNavPopups('talent', 'menu')).forEach((key) => next.delete(key));
        next.set('menu', 'language');
      }
      setNavParams(next, { replace: true });
      return;
    }
    // Talent profile chip: toggles the Profile menu (`?menu=open`, PM-01) — read by the talent shell on any page.
    if (isTalent && action === 'profile-menu') {
      // Only `open` / `language` are this menu (`menu=switch` is Emma's switch-space menu on the sidebar card).
      const menuOpen = ['open', 'language'].includes(streakParams.get('menu'));
      log('toggle profile menu ->', menuOpen ? 'closed' : 'open');
      const next = new URLSearchParams(streakParams);
      if (menuOpen) next.delete('menu');
      else {
        Object.keys(closeOtherNavPopups('talent', 'menu')).forEach((key) => next.delete(key));
        next.set('menu', 'open');
      }
      setNavParams(next, { replace: true });
      return;
    }
    // Every control here is presentational in this build — no destination
    // screens exist yet — so log the intent instead of silently doing nothing.
    log('nav action (no destination wired yet):', action);
  };

  return (
    <header
      className={classNames(
        'relative z-30 flex w-full items-center justify-between gap-4 border-b border-[#e7e7e7] bg-white shadow-bottom-100',
        'px-[clamp(16px,3.24vw,56px)] py-[12px] max-md:py-[8px]',
        // Recruiter V2.0 nav is 87px tall (Figma 7249:76192: logo 66px at y=10), i.e. 10px vertical padding. Talent keeps 12.
        !isTalent && 'md:py-[10px]',
        // Recruiter: the top-bar pop-overs (help, bell, profile menu) must paint over page content that sets its own z-30 (talent search header).
        !isTalent && 'z-40',
        // Talent Figma "Nav" is 90px including its bottom hairline: 12 top + 66 logo + 11 bottom + 1px border.
        isTalent && 'md:pb-[11px]',
        className
      )}
    >
      {/* Left: logo + global search */}
      <div className="flex min-w-0 flex-1 items-center gap-[clamp(16px,1.97vw,34px)]">
        <HomeLogoLink className="inline-flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green">
          <img
            src={gthLogo}
            alt="Ghana Talent Hub"
            draggable="false"
            className="block h-[clamp(44px,3.82vw,66px)] max-md:h-[36px] w-auto select-none"
          />
        </HomeLogoLink>

        {panels?.search !== undefined ? (
          <div className="relative hidden min-w-0 max-w-[553px] flex-1 md:block">
            <label className="relative hidden min-w-0 w-full items-center gap-[12px] overflow-hidden rounded-[8px] border border-[#dfdfdc] bg-white py-[10px] pl-[14px] pr-[12px] shadow-[inset_0px_1px_2px_0px_rgba(0,0,0,0.08)] transition-colors focus-within:border-[#387440] md:flex">
              <span className="sr-only">{nav.searchPlaceholder}</span>
              <span className="flex size-[28px] shrink-0 items-center justify-center rounded-[14px]">
                <CommunityIcon src={icons.navSearch} size={20} />
              </span>
              <input
                type="search"
                placeholder={nav.searchPlaceholder}
                readOnly={isTalent}
                onClick={isTalent ? () => talentHome.update({ search: true }) : undefined}
                {...(panels?.onSearchInput
                  ? {
                      value: panels.searchQuery ?? '',
                      onChange: (event) => panels.onSearchInput(event.target.value),
                      onFocus: panels.onSearchFocus,
                    }
                  : {
                      onChange: (event) =>
                        log('global search input:', event.target.value.length, 'chars'),
                    })}
                className="min-w-0 flex-1 bg-transparent font-sans text-[14px] leading-5 tracking-[0.2px] text-black outline-none placeholder:text-[#bfbfbf]"
              />
              <span className="inline-flex shrink-0 items-center rounded-[6px] border border-[#e5e7eb] bg-white px-[10px] py-[6px] font-sans text-[12px] font-semibold text-[#2d5d33] shadow-bottom-100">
                {TOP_NAV.shortcut}
              </span>
            </label>
            {panels.search}
          </div>
        ) : (
          <label className="relative hidden min-w-0 max-w-[553px] flex-1 items-center gap-[12px] overflow-hidden rounded-[8px] border border-[#dfdfdc] bg-white py-[10px] pl-[14px] pr-[12px] shadow-[inset_0px_1px_2px_0px_rgba(0,0,0,0.08)] transition-colors focus-within:border-[#387440] md:flex">
            <span className="sr-only">{nav.searchPlaceholder}</span>
            <span className="flex size-[28px] shrink-0 items-center justify-center rounded-[14px]">
              <CommunityIcon src={icons.navSearch} size={20} />
            </span>
            <input
              type="search"
              placeholder={nav.searchPlaceholder}
              readOnly={isTalent}
              onClick={isTalent ? () => talentHome.update({ search: true }) : undefined}
              {...(panels?.onSearchInput
                ? {
                    value: panels.searchQuery ?? '',
                    onChange: (event) => panels.onSearchInput(event.target.value),
                    onFocus: panels.onSearchFocus,
                  }
                : {
                    onChange: (event) =>
                      log('global search input:', event.target.value.length, 'chars'),
                  })}
              className="min-w-0 flex-1 bg-transparent font-sans text-[14px] leading-5 tracking-[0.2px] text-black outline-none placeholder:text-[#bfbfbf]"
            />
            <span className="inline-flex shrink-0 items-center rounded-[6px] border border-[#e5e7eb] bg-white px-[10px] py-[6px] font-sans text-[12px] font-semibold text-[#2d5d33] shadow-bottom-100">
              {TOP_NAV.shortcut}
            </span>
          </label>
        )}
      </div>

      {/* Right: streak, utility icons, language, accessibility, profile chip */}
      <div className="flex shrink-0 items-center gap-[clamp(10px,1.39vw,24px)]">
        {isTalent && switcher ? (
          <button
            type="button"
            disabled={switcher.busy}
            onClick={() => switcher.goParent()}
            aria-label="Switch space"
            className="inline-flex h-[32px] shrink-0 cursor-pointer items-center gap-[6px] rounded-full border border-solid border-[#c1d4c4] bg-[#ebf1ec] px-[14px] font-sans text-[13px] leading-[16px] font-semibold text-[#387440] max-md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <img src={chipUser} alt="" className="size-[14px]" />
            {switcher.chip}
          </button>
        ) : null}
        {isTalent && (
          <StyleSwitch className="max-md:hidden max-lg:[&_button>span]:sr-only lg:-mr-[4px]" />
        )}
        <div className="flex items-center gap-[12px] max-md:gap-[8px]">
          {/* Phone only — opens the full-width search sheet (the inline field is md+). */}
          <button
            type="button"
            aria-label="Search"
            aria-haspopup="dialog"
            onClick={() => {
              log('search sheet: open');
              if (isTalent) talentHome.update({ search: true });
              else setSearchOpen(true);
            }}
            className="relative inline-flex size-[36px] shrink-0 items-center justify-center rounded-[18px] bg-[#f8fafc] transition-colors after:absolute after:-inset-1 hover:bg-[#eef2f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green md:hidden"
          >
            <CommunityIcon src={icons.navSearch} size={20} />
          </button>

          {/* Round 2 (WP-R2-08): the streak chip is talents-only; recruiters and other roles have no gamification
              (PO 24 Oct, ADR-04, CQ-10), so their pages no longer show a "🔥 –" chip. */}
          {isTalent ? (
            <StreakPillTag
              as={isTalent ? 'button' : 'span'}
              isTalent={isTalent}
              pillRef={streakRef}
              open={Boolean(streakState)}
              count={streakCount}
              onClick={() => handleAction('streak')}
              className={classNames(
                'inline-flex items-center gap-[6px] overflow-hidden rounded-[100px] px-[12px] py-[8px] max-md:py-[2px]',
                isTalent ? 'bg-[#faf4e8]' : 'bg-accent-light'
              )}
            >
              <CommunityIcon
                src={icons.streakFire}
                size={20}
                className={isTalent ? 'playful:hidden' : undefined}
              />
              {isTalent && (
                <TalentNavStreakPlayfulFigureIcon className="hidden size-[24px] shrink-0 select-none playful:block" />
              )}
              <span
                className={classNames(
                  'font-sans text-[14px] font-semibold leading-6 tracking-[0.1px]',
                  isTalent ? 'text-[#c8951a]' : 'text-accent'
                )}
              >
                {streakCount}
              </span>
            </StreakPillTag>
          ) : null}

          {/* md–lg keeps only notifications + messages (help / language / accessibility
              stay lg+); phones reach them through the tab bar's More sheet. */}
          <div className="hidden items-center gap-[8px] md:flex">
            <span
              ref={helpRef}
              className={classNames('inline-flex max-lg:hidden', panels?.onHelp && 'relative')}
            >
              <NavIconButton
                src={icons.navHelp}
                label="Help"
                active={panels?.helpOpen}
                onClick={() => (panels?.onHelp ? panels.onHelp() : handleAction('help'))}
              />
              {panels?.help}
            </span>
            <span
              ref={bellRef}
              className="relative inline-flex"
              data-panel-trigger={panels ? '' : undefined}
            >
              <NavIconButton
                src={icons.navNotification}
                label={`Notifications, ${bellCount || 0} unread`}
                badge={bellCount}
                active={
                  isTalent
                    ? talentHome.notif
                      ? 'open'
                      : pathname === '/notifications'
                        ? 'page'
                        : undefined
                    : undefined
                }
                onClick={() =>
                  panels?.onNotifications ? panels.onNotifications() : handleAction('notifications')
                }
              />
              {panels?.notifications}
            </span>
            <NavIconButton
              src={icons.navMessage}
              label={`Messages, ${nav.messageCount} unread`}
              badge={nav.messageCount}
              onClick={() => (panels?.onMessages ? panels.onMessages() : handleAction('messages'))}
            />

            <span
              className="relative inline-flex max-lg:hidden"
              data-panel-trigger={panels ? '' : undefined}
            >
              <button
                type="button"
                onClick={() =>
                  panels?.onLanguage ? panels.onLanguage() : handleAction('language')
                }
                // Talent: EN opens the Profile menu's language panel (the Messages page has its own menu), so the
                // menu's outside-click check treats it as its own trigger and a second click closes the panel.
                data-profile-menu-trigger={isTalent && pathname !== '/messages' ? '' : undefined}
                aria-haspopup={panels?.onLanguage || isTalent ? 'menu' : undefined}
                aria-expanded={
                  isTalent
                    ? pathname === '/messages'
                      ? talentHome.lang === 'menu'
                      : streakParams.get('menu') === 'language'
                    : undefined
                }
                className="inline-flex h-[36px] items-center gap-[7px] overflow-hidden rounded-[99px] bg-[#f8fafc] py-[8px] pl-[12px] pr-[10px] transition-colors hover:bg-[#eef2f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                <CommunityIcon src={icons.navGlobe} size={16} />
                <span className="font-sans text-[13px] font-semibold text-neutral-dark">
                  {TOP_NAV.language}
                </span>
                <CommunityIcon src={icons.navCaret} size={14} />
              </button>
              {panels?.language}
            </span>

            {isTalent ? (
              <TalentA11yMenu home={talentHome} />
            ) : panels?.onA11y ? (
              <TalentA11yMenu
                home={{
                  a11yMode: panels.a11yOpen,
                  update: ({ a11y }) => panels.onA11y(Boolean(a11y)),
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => handleAction('accessibility')}
                aria-label="Accessibility mode"
                className="inline-flex size-[38px] items-center justify-center overflow-hidden rounded-[99px] bg-[#f8fafc] max-lg:hidden transition-colors hover:bg-[#eef2f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                <CommunityIcon src={icons.navAccessibility} size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Recruiter dashboard only (Figma "Org switcher" 10049:59479): the "Recruiting on behalf of" control sits before the profile chip. lg+ only; below lg the page renders it in its content. */}
        {orgSlot ? <div className="max-lg:hidden">{orgSlot}</div> : null}

        <button
          type="button"
          onClick={() => (panels?.onProfile ? panels.onProfile() : handleAction('profile-menu'))}
          aria-label={`Profile menu, ${nav.profileName}`}
          data-profile-chip={isTalent ? '' : undefined}
          aria-haspopup={isTalent || panels?.onProfile ? 'menu' : undefined}
          aria-expanded={
            panels?.onProfile
              ? Boolean(panels.profileOpen)
              : isTalent
                ? ['open', 'language'].includes(streakParams.get('menu'))
                : undefined
          }
          /* Phones: collapse to a 44px avatar-only button (the name + caret
             don't fit beside the logo, search and streak at 320). */
          className="inline-flex shrink-0 items-center gap-[7px] rounded-[10px] border border-brand-green-light-active bg-[#fffefc] px-[16px] py-[8px] max-md:relative max-md:size-[32px] max-md:justify-center max-md:rounded-[16px] max-md:p-0 max-md:after:absolute max-md:after:-inset-2 transition-colors hover:bg-brand-green-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          <span
            aria-hidden="true"
            className={classNames(
              'relative size-[24px] shrink-0 overflow-hidden rounded-[12px]',
              isTalent &&
                (talentFlat
                  ? 'bg-[#387440] playful:bg-[linear-gradient(135deg,#387440_14.637%,#84cc16_85.349%)]'
                  : 'bg-[#387440] playful:bg-[linear-gradient(135deg,#387440_14.637%,#7aa870_85.349%)]')
            )}
            style={
              isTalent
                ? undefined
                : { backgroundImage: 'linear-gradient(135deg, #387440 14.637%, #84cc16 85.349%)' }
            }
          >
            {isTalent && talentHome.persona ? (
              <img
                src={emmaAvatar}
                alt=""
                draggable="false"
                className="absolute inset-0 size-full rounded-full object-cover"
              />
            ) : isTalent ? (
              <TalentNavProfileAvatarIllustration className="absolute -bottom-[3px] left-1/2 h-[28px] w-[27px] max-w-none -translate-x-1/2 select-none" />
            ) : (
              <img
                src={avatarNav}
                alt=""
                draggable="false"
                className="absolute -bottom-[3px] left-1/2 h-[28px] w-[27px] max-w-none -translate-x-1/2 select-none"
              />
            )}
          </span>
          <span className="font-sans text-[14px] font-medium leading-6 tracking-[0.2px] text-black max-md:hidden">
            {nav.profileName}
          </span>
          <CommunityIcon src={icons.navChipCaret} size={14} className="max-md:hidden" />
        </button>
        {/* Recruiter Settings (Figma SR-14): the profile menu node, positioned by its owner against the header. */}
        {panels?.profileMenu}
      </div>

      <DashboardSearchSheet isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      {isTalent && <NotificationPopover home={talentHome} anchorRef={bellRef} />}
      {isTalent && <HelpPopover home={talentHome} anchorRef={helpRef} />}
      {isTalent && (
        <StreakPopover
          home={{ ...talentHome, streak: streakState }}
          anchorRef={streakRef}
          live={liveStreakOn ? liveStreak : null}
        />
      )}
    </header>
  );
};

export default DashboardTopNav;
