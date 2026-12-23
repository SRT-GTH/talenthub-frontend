import { Outlet, useLocation } from 'react-router-dom';
import { debug } from '../utils/debug.js';
import gridBg from '../assets/getStarted/grid.jpg';
import pageEllipseTl from '../assets/hero/page-ellipse-tl.svg';
import pageEllipseBr from '../assets/hero/page-ellipse-br.svg';

const log = debug('TalentOnboardingLayout');

/*
 * TalentOnboardingLayout — shared shell for the talent auth flow.
 *
 * Wraps /login and /onboarding/talent/* routes. Provides:
 *   • Two fixed page-level background glow ellipses (z:-1, outside the
 *     scrollable content so they persist across every step):
 *       – TL green  (page-ellipse-tl.svg, Figma 2165:22442)
 *       – BR pink   (page-ellipse-br.svg, Figma 2165:22441)
 *   • A flex shell (flex-1 min-h-0) that combines with MainLayout's
 *     h-screen overflow-hidden fixed-shell mode to lock the viewport.
 *
 * Each child route (LoginPage, talent step pages) renders its own
 * two-column layout (left content + OnboardingPanel). The layout
 * does NOT inject a right panel — child routes own that.
 *
 * Mirrors InstitutionOnboardingLayout / ParentOnboardingLayout in structure.
 */
// Talent sign-up and log-in dim the navbar behind their dialogs (Figma), so on these routes the content must not sit
// inside an isolated stacking context: only the backdrop is isolated. The recruiter sign-up dims it too (Figma 7374:*; its own
// shell paints a white page over this backdrop). The other auth pages are unchanged.
const isTalentPath = (pathname) =>
  pathname === '/login' ||
  pathname.startsWith('/onboarding/talent') ||
  pathname.startsWith('/onboarding/recruiter');

const PAGE_BG = 'bg-[linear-gradient(180deg,#fbf6ea_0%,#f4f6ec_100%)]';

// The grid export is opaque white, so on cream it has to multiply or it bleaches the gradient (Figma renders cream).
const Backdrop = ({ multiply = false }) => (
  <>
    <img
      src={gridBg}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none absolute inset-0 size-full object-cover opacity-70 ${multiply ? 'mix-blend-multiply' : ''}`}
      style={{ zIndex: -1 }}
    />
    {/* ── TL green glow (Figma 2165:22442) ── */}
    {/* Soft green ambient ellipse, bleeds off-screen from the top-left corner */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: '-95px',
        top: '-178px',
        width: '571px',
        height: '571px',
        zIndex: -1,
      }}
    >
      <img
        src={pageEllipseTl}
        alt=""
        className="absolute block max-w-none"
        style={{
          inset: '-35.03%',
          width: 'calc(100% + 70.06%)',
          height: 'calc(100% + 70.06%)',
        }}
        draggable={false}
      />
    </div>

    {/* ── BR pink/red glow (Figma 2165:22441) ── */}
    {/* Soft rose ambient ellipse, anchored to the bottom-right area */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: 'calc(83.33% - 16px)',
        top: '610px',
        width: '571px',
        height: '571px',
        zIndex: -1,
      }}
    >
      <img
        src={pageEllipseBr}
        alt=""
        className="absolute block max-w-none"
        style={{
          inset: '-35.03%',
          width: 'calc(100% + 70.06%)',
          height: 'calc(100% + 70.06%)',
        }}
        draggable={false}
      />
    </div>
  </>
);

const TalentOnboardingLayout = () => {
  const talent = isTalentPath(useLocation().pathname);
  log('mount', { talent });

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      {/* Playful auth background (Figma 2968:49708 / 2236:830): cream gradient #fbf6ea → #f4f6ec with the faint grid at 70%.
          `isolate` keeps the z:-1 glows and grid above this background instead of behind it. */}
      {talent ? (
        <section className="relative flex flex-1 min-h-0 overflow-hidden">
          <div aria-hidden="true" className={`absolute inset-0 isolate overflow-hidden ${PAGE_BG}`}>
            <Backdrop multiply />
          </div>
          <div className="relative flex flex-1 min-h-0 min-w-0">
            <Outlet />
          </div>
        </section>
      ) : (
        <section className={`relative isolate flex flex-1 min-h-0 overflow-hidden ${PAGE_BG}`}>
          <Backdrop />
          {/* Child route renders its own two-column layout (form + right panel) */}
          <Outlet />
        </section>
      )}
    </div>
  );
};

export default TalentOnboardingLayout;
