import { useLocation } from 'react-router-dom';
import { icons } from '../community/communityIcons.js';
import { SidebarProfileNotebookPenIcon } from './RecruiterSidebarIcons.jsx';
import { useRecruiterShell } from '../../../hooks/useRecruiterShell.js';

/*
 * dashboardNav.js — the ONE list of dashboard destinations, shared by the
 * desktop / tablet rail (`DashboardSidebar`) and the phone bottom tab bar
 * (`DashboardMobileTabBar` + its More sheet). Adding a destination here adds
 * it everywhere; the surfaces only differ in which subset they surface.
 *
 * Figma only ships the rail (7025:85256 expanded / 7025:86125 collapsed), so
 * the phone tab bar is an engineering pattern from wiki/responsive-plan.md §4
 * (`⚠️ ASSUMPTION` until a designer signs it off).
 */

export const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    icon: icons.navHome,
    collapsedIcon: icons.navHomeCollapsed,
    // Figma V2.0 draws Home / Talent Search / Application Pipeline with an 11px icon-to-label gap and the rest with 8px
    // (label x = 43 vs 40). Kept as drawn.
    labelGap: 11,
    to: '/recruiter/home',
  },
  {
    id: 'talent-search',
    label: 'Talent Search',
    tabLabel: 'Talent',
    icon: icons.navTalentSearch,
    collapsedIcon: icons.navTalentSearchCollapsed,
    labelGap: 11,
    labelColor: '#737373', // Figma V2.0 draws this one label #737373 while the others are #70706e. Kept as drawn.
    to: '/recruiter/talent-search',
  },
  {
    id: 'job-postings',
    label: 'Job Postings',
    tabLabel: 'Postings',
    icon: icons.navJobPostings,
    collapsedIcon: icons.navJobPostingsCollapsed,
    badge: '3', // Figma V2.0 (7249:76140) draws 3; the pre-V2.0 build showed 5.
    to: '/recruiter/job-postings',
  },
  {
    id: 'community',
    label: 'Community',
    icon: icons.navCommunityActive,
    collapsedIcon: icons.navCommunityActiveCollapsed,
    // The recruiter Community (Figma "Recruiter - Community Engagement" 10026:36840): the talent Community pages in the recruiter shell.
    to: '/recruiter/community',
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: icons.navMessages,
    collapsedIcon: icons.navMessages,
    badge: '3',
    to: '/recruiter/messages',
  },
  {
    id: 'application-pipeline',
    label: 'Application Pipeline',
    icon: icons.navApplicationPipeline,
    collapsedIcon: icons.navApplicationPipelineCollapsed,
    labelGap: 11,
    to: '/recruiter/application-pipeline',
  },
];

export const SECONDARY_NAV_ITEMS = [
  {
    id: 'profile',
    label: 'Profile',
    icon: icons.navProfile,
    collapsedIcon: icons.navProfile,
    // Figma V2.0 `notebook-pen` (7249:76151); `icon` stays for older consumers (phone More sheet, workspace rail).
    RecruiterIcon: SidebarProfileNotebookPenIcon,
    // ⚠️ ASSUMPTION: Figma draws no recruiter profile page; Settings > Account ("Personal details: how you appear to candidates", public recruiter profile) is the closest.
    to: '/recruiter/settings?tab=account',
  },
];

/* The four primary phone tabs, in display order. The fifth tab is "More". */
export const TAB_BAR_IDS = ['home', 'talent-search', 'job-postings', 'messages'];

/* `active` is derived from the route (never hardcoded): an item is active on
   its own path and on any nested path beneath it, so nested
   routes light up their parent. Items with no `to` stay inactive and do not navigate (Profile's `to` carries a query, so it never lights up). */
const markActive = (items, pathname) =>
  items.map((item) => ({
    ...item,
    active: Boolean(item.to) && (pathname === item.to || pathname.startsWith(`${item.to}/`)),
  }));

export const useDashboardNav = () => {
  const { pathname } = useLocation();
  // Signed in: the rail badges are the recruiter's own counts. The "3" values above are the Figma sample, so a real account (0 postings) never shows them. The signed-out demo keeps them.
  const shell = useRecruiterShell();
  const liveItems = shell
    ? NAV_ITEMS.map((item) => {
        if (item.id === 'job-postings') {
          const active = shell.jobs?.active;
          return { ...item, badge: active ? String(active) : undefined };
        }
        if (item.id === 'messages') {
          const unread = shell.unreadMessages;
          return { ...item, badge: unread ? String(unread) : undefined };
        }
        return item.badge ? { ...item, badge: undefined } : item;
      })
    : NAV_ITEMS;
  const navItems = markActive(liveItems, pathname);
  const secondaryNavItems = markActive(SECONDARY_NAV_ITEMS, pathname);
  const tabItems = TAB_BAR_IDS.map((id) => navItems.find((item) => item.id === id));
  const moreItems = navItems.filter((item) => !TAB_BAR_IDS.includes(item.id));
  return {
    pathname,
    navItems,
    secondaryNavItems,
    tabItems,
    moreItems,
    // The "More" tab lights up when the current page lives inside its sheet.
    moreActive: [...moreItems, ...secondaryNavItems].some((item) => item.active),
  };
};
