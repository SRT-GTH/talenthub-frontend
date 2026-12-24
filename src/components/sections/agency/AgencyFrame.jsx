import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import DashboardPageBackground from '../dashboard/DashboardPageBackground.jsx';
import { fetchNotifications } from '../../../services/notifications.api.js';
import AgencyBuddyFab from './AgencyBuddyFab.jsx';
import AgencyChromePanels from './AgencyChromePanels.jsx';
import AgencySidebar from './AgencySidebar.jsx';
import AgencyTopBar from './AgencyTopBar.jsx';
import { activeNavId } from './agencyNav.js';
import { useAgencySession } from './useAgencySession.js';

const AgencyProfileMenu = lazy(() => import('./settings/AgencyProfileMenu.jsx'));

const log = debug('AgencyFrame');

/*
 * AgencyFrame — the page chrome of every signed-in Theme 11 agency screen (Figma canvas 8605:395409, frame 11.4.0a 8597:398287; Focused style only).
 *   >= xl (1280) : top bar · rail 303 (or the 80 icon rail with ?rail=collapsed) · main column · Ask Buddy pill
 *   lg..xl       : the 80 icon rail (always)
 *   < lg (1024)  : phone / tablet top bar (11.4.0d, 11.4.5o, 11.4.5p: menu · GTH · bell · avatar); the menu opens the drawer (?drawer=1)
 *                  ⚠️ ASSUMPTION: the drawer (303 + scrim) is not drawn; it is the expanded rail
 * Props: data (useAgencyState()), title (accessible name of the main landmark; every page renders its own single <h1>), active (nav id,
 * defaults from the pathname), children, noFooter (kept for parity with PublicDataFrame: the agency chrome has no footer), className.
 * Children are laid out as a column with a 30px gap (16px on phones) under a 16px top padding; wrap content in ONE element for another layout.
 * The page behind is the shared dashboard background (grid + 3 blurred ellipses). Modals are mounted by the pages that draw them, keyed on data.modal;
 * ?modal=profile (package E's AgencyProfileMenu) and the top-bar panels ?modal=notifications|help|language|a11y (AgencyChromePanels) are mounted here.
 */

/* The frames Figma draws on the flat #f8f8f4 page: Data requests list and form (11.4.3a/b), Saved queries (11.5.1e), Settings (11.6.1). */
const PLAIN_PAGES = /^\/agency\/(data-requests(\/new)?|queries\/saved|settings(\/.*)?)\/?$/;

const PANELS = ['notifications', 'help', 'language', 'a11y'];

const AgencyFrame = ({ data, title = 'Agency', active, children, className }) => {
  const { pathname } = useLocation();
  const baseSession = useAgencySession();
  const [unread, setUnread] = useState(0);
  // the bell badge: unread in-app notifications of the signed-in user (GET /notifications)
  useEffect(() => {
    fetchNotifications({ limit: 1, isRead: false })
      .then((r) => setUnread(r.unreadCount || 0))
      .catch(() => setUnread(0));
  }, [pathname]);
  const session = useMemo(
    () => ({ ...baseSession, badges: { ...baseSession.badges, notifications: unread } }),
    [baseSession, unread]
  );
  const closePanel = useCallback(() => data.update({ modal: null }, { replace: true }), [data]);
  const activeId = active ?? activeNavId(pathname);
  const { rail, drawer, update } = data;
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    log('mount', { pathname, rail, drawer, activeId, mou: session.mou.status });
  }, [pathname, rail, drawer, activeId, session.mou.status]);

  // The drawer locks the page scroll, closes with Esc and gives the focus back to the menu button.
  useEffect(() => {
    if (!drawer) {
      if (wasOpen.current) menuButtonRef.current?.focus();
      wasOpen.current = false;
      return undefined;
    }
    wasOpen.current = true;
    drawerRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') update({ drawer: null });
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawer, update]);

  const closeDrawer = () => update({ drawer: null });

  return (
    <div
      data-agency=""
      className={classNames('relative min-h-dvh bg-white font-sans text-[#1c2a21]', className)}
    >
      <DashboardPageBackground
        variant={PLAIN_PAGES.test(pathname) ? 'plain' : 'default'}
        className="z-0"
      />
      <a
        href="#agency-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[8px] focus:bg-white focus:px-[12px] focus:py-[8px]"
      >
        Skip to content
      </a>
      <div className="relative z-10 flex min-h-dvh flex-col">
        <AgencyTopBar
          session={session}
          data={data}
          modalOpen={data.modal === 'profile'}
          menuButtonRef={menuButtonRef}
        />
        <div className="flex min-h-0 flex-1">
          <aside className="sticky top-[88px] hidden h-[calc(100dvh-88px)] shrink-0 self-start lg:block">
            <div className={classNames('h-full', rail ? 'block' : 'xl:hidden')}>
              <AgencySidebar
                variant="rail"
                activeId={activeId}
                session={session}
                onToggle={rail ? () => update({ rail: null }) : undefined}
              />
            </div>
            {rail ? null : (
              <div className="hidden h-full xl:block">
                <AgencySidebar
                  variant="expanded"
                  activeId={activeId}
                  session={session}
                  onToggle={() => update({ rail: 'collapsed' })}
                />
              </div>
            )}
          </aside>
          <main
            id="agency-main"
            tabIndex={-1}
            aria-label={title}
            className="flex min-w-0 flex-1 flex-col gap-[16px] px-[16px] pt-[16px] pb-[112px] outline-none lg:gap-[30px] lg:pr-[clamp(24px,3.24vw,56px)] lg:pl-[clamp(24px,2.3vw,40px)]"
          >
            {children}
          </main>
        </div>
      </div>
      <AgencyBuddyFab />
      {drawer ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close menu"
            onClick={closeDrawer}
            className="absolute inset-0 cursor-default bg-[#121712]/50"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            tabIndex={-1}
            className="absolute inset-y-0 left-0 w-[303px] max-w-[88vw] bg-white shadow-[8px_0_32px_rgba(0,0,0,0.16)] outline-none"
          >
            <AgencySidebar
              variant="expanded"
              activeId={activeId}
              session={session}
              onToggle={closeDrawer}
              toggleLabel="Close menu"
              onNavigate={closeDrawer}
              className="!w-full"
            />
          </div>
        </div>
      ) : null}
      {PANELS.includes(data.modal) ? (
        <AgencyChromePanels modal={data.modal} onClose={closePanel} onUnread={setUnread} />
      ) : null}
      {data.modal === 'profile' ? (
        <Suspense fallback={null}>
          <AgencyProfileMenu data={data} session={session} />
        </Suspense>
      ) : null}
    </div>
  );
};

export default AgencyFrame;
