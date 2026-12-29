import useScopedRoundedFont from '../../../hooks/useScopedRoundedFont.js';
import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import { closeOtherNavPopups } from '../../../utils/navPopups.js';
import { homePathFor } from '../../../services/auth.api.js';
import { isSwitchingSpace } from '../../../services/spaces.api.js';
import { STORAGE_KEYS } from '../../../constants/storageKeys.js';
import { useParentMe } from './live/parentLive.js';
import useParentChrome from './live/useParentChrome.js';
import { CAREER_DIALOG, LIVE_SWITCH } from './switch/switchData.js';
import AskBuddyFabButton from '../../ui/AskBuddyFabButton.jsx';
import ParentRailCollapsed from './ParentRailCollapsed.jsx';
import ParentSidebar from './ParentSidebar.jsx';
import ParentTopBar from './ParentTopBar.jsx';
import ParentMobileNav from './chrome/ParentMobileNav.jsx';
import CareerProfileDialog from './switch/CareerProfileDialog.jsx';
import SwitchSpaceMenu from './switch/SwitchSpaceMenu.jsx';
import { useParentCareer } from './switch/useParentCareer.js';
import ParentBuddyPanel from './buddy/ParentBuddyPanel.jsx';
import { PHASE_IDS } from './buddy/buddyData.js';
import NotificationsPanel from './notifications/NotificationsPanel.jsx';
import { useNotificationsState } from './notifications/notificationsState.js';
import bgGrid from '../../../assets/community/bg-grid.webp';

const log = debug('ParentFrame');

const ParentFrame = ({
  sidebar = 'linked',
  sidebarSlot,
  active = 'home',
  bell,
  messages,
  mainClassName,
  dimSidebar = false,
  pageBg = '#f8f8f4',
  children,
}) => {
  const [params, setParams] = useSearchParams();
  const collapsed = params.get('rail') === 'collapsed';
  const navigate = useNavigate();
  // "Parent who is also a talent" (Figma canvas 12): `?menu=switch` opens the switch-space menu (PD-02), `?career=none` is a parent with no career profile yet (the sidebar card reads "Your own career",
  // PD-04) and `?modal=career-profile` is its "Build your own career profile" dialog.
  const cardRef = useRef(null);
  // Live (signed in, not a frame URL): the parent's own data. Someone signed in who is not a parent goes to their own home.
  const me = useParentMe();
  const chrome = useParentChrome();
  useEffect(() => {
    // Not while a space switch is running: the new token and this page briefly disagree, and the switch opens the right home itself.
    if (me.live && me.code === 'NOT_A_PARENT' && !isSwitchingSpace()) {
      let user = null;
      try {
        user = JSON.parse(localStorage.getItem(STORAGE_KEYS.userProfile) || 'null');
      } catch {
        user = null;
      }
      log('not a parent: leaving /parent');
      navigate(homePathFor(user), { replace: true });
    }
  }, [me.live, me.code, navigate]);
  const space = useParentCareer();
  const career = space.career;
  const menuOpen = params.get('menu') === 'switch' && career === 'talent';
  const careerDialog = params.get('modal') === 'career-profile';
  // Ask Buddy (Figma canvas 13): `?buddy=open` or a reply-in-progress state (thinking | working | writing | slow | stopped) opens the panel on any parent page.
  const buddyParam = params.get('buddy');
  const buddy = buddyParam === 'open' || PHASE_IDS.includes(buddyParam) ? buddyParam : '';
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  // The bell opens the notifications panel (PN-01) on any parent page: `?notif=open`.
  const { panelOpen, update: updateNotif } = useNotificationsState();
  const toggleNotif = () => {
    log('bell', panelOpen ? 'close' : 'open');
    // Opening closes the top bar's other pop-ups and the switch-space menu (utils/navPopups.js).
    updateNotif(
      panelOpen ? { notif: null } : { ...closeOtherNavPopups('parent', 'notif'), notif: 'open' }
    );
  };

  // Scoped font stack (styles/parent.css): the bundled SF Pro Rounded while a parent screen is mounted.
  useScopedRoundedFont('data-parent-ui');

  // Messages: the parent portal has no inbox of its own (the Parents file draws the icon only). ⚠️ ASSUMPTION: a parent who is also
  // a talent opens their career inbox (/messages, the same account's conversations); without a career profile, the parent's notifications.
  const openMessages = () => {
    const to = career === 'talent' ? '/messages' : '/parent/notifications';
    log('messages ->', to);
    navigate(to);
  };
  const openCareerDialog = () => setParam('modal', 'career-profile');
  const openSearch = () => setParam('panel', 'search');
  // PN-01: while the bell panel is open the sidebar lights Notifications, as the frame does.
  const navActive = panelOpen ? 'notifications' : active;
  const dimClass = dimSidebar ? 'pointer-events-none opacity-35' : '';

  const setRail = (value) => {
    log('rail', value);
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === 'collapsed') next.set('rail', 'collapsed');
        else next.delete('rail');
        return next;
      },
      { replace: true }
    );
  };

  return (
    <div
      className="relative flex h-screen w-full flex-col overflow-hidden max-lg:h-dvh"
      style={{ backgroundColor: pageBg }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: `url(${bgGrid})`,
            backgroundAttachment: 'fixed',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />
      </div>
      <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
        <ParentTopBar
          // Live: no counts until the notifications and messages are wired (no invented numbers).
          bell={me.live ? bell || '' : bell}
          messages={me.live ? messages || '' : messages}
          onBell={toggleNotif}
          bellOpen={panelOpen}
          onSwitchSpace={
            career === 'talent' ? () => setParam('menu', menuOpen ? '' : 'switch') : undefined
          }
          onMessages={openMessages}
          career={career}
          onBuildCareer={openCareerDialog}
        />
        {panelOpen ? (
          <NotificationsPanel
            onClose={() => updateNotif({ notif: null })}
            both={params.get('spaces') === 'both'}
          />
        ) : null}
        <div className="flex min-h-0 w-full flex-1">
          {/* >= lg: the sidebar, or the PR-01c rail with `?rail=collapsed`. md–lg: the rail (no room for the sidebar, so no
              expand toggle). < md: the bottom tab bar below (ParentMobileNav). */}
          {sidebarSlot ||
            (collapsed ? (
              <ParentRailCollapsed
                state={sidebar}
                active={navActive}
                onExpand={() => setRail('expanded')}
                toggleClassName="max-lg:hidden"
                className={`${dimClass} max-md:hidden`}
              />
            ) : (
              <>
                <ParentSidebar
                  state={sidebar}
                  active={navActive}
                  onCollapse={() => setRail('collapsed')}
                  career={career}
                  cardRef={cardRef}
                  onSwitch={() => setParam('menu', menuOpen ? '' : 'switch')}
                  onBuildCareer={openCareerDialog}
                  className={`${dimClass} max-lg:hidden`}
                />
                <ParentRailCollapsed
                  state={sidebar}
                  active={navActive}
                  className={`${dimClass} hidden md:flex lg:hidden`}
                />
              </>
            ))}
          <main
            id="main"
            tabIndex={-1}
            className={
              mainClassName ||
              // Bottom room for the fixed Ask Buddy button (72px + its offset; 56px on phones), so the last row of a page
              // (Settings "Save changes") scrolls clear of it.
              'min-w-0 flex-1 overflow-y-auto pt-[32px] pr-[clamp(16px,3.24vw,56px)] pb-[120px] pl-[clamp(16px,2.31vw,40px)] outline-none max-md:pb-[96px]'
            }
          >
            {children}
          </main>
        </div>
        {sidebarSlot ? null : (
          <ParentMobileNav
            active={navActive}
            sidebar={sidebar}
            career={career}
            onSearch={openSearch}
            onBuildCareer={openCareerDialog}
          />
        )}
      </div>
      {menuOpen && !collapsed ? (
        <SwitchSpaceMenu
          anchorRef={cardRef}
          current="parent"
          onClose={() => setParam('menu', '')}
          onSelect={() => space.goCareer()}
          live={
            me.live
              ? {
                  parentLine: LIVE_SWITCH.parentLine(chrome.sidebar.role),
                  careerLine: space.switching ? LIVE_SWITCH.busy : LIVE_SWITCH.careerLine,
                  photo: chrome.parent.photo,
                  busy: space.switching,
                }
              : null
          }
        />
      ) : null}
      {careerDialog ? (
        <CareerProfileDialog
          unavailable={me.live ? CAREER_DIALOG.unavailable : ''}
          onClose={() => setParam('modal', '')}
          onStart={() => navigate('/home?as=emma&new=welcome')}
        />
      ) : null}
      {buddy ? (
        <ParentBuddyPanel
          phase={buddy}
          onPhase={(next) => setParam('buddy', next)}
          onClose={() => setParam('buddy', '')}
        />
      ) : null}
      <AskBuddyFabButton
        look="focused"
        onClick={() => setParam('buddy', 'open')}
        className="fixed right-[clamp(12px,2.31vw,40px)] bottom-[clamp(16px,1.85vw,32px)] z-40 max-md:bottom-[calc(72px+env(safe-area-inset-bottom))]"
      />
    </div>
  );
};

export default ParentFrame;
