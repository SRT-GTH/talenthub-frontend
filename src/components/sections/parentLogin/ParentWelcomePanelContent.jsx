import photoStudents from '../../../assets/hero/parent-welcome-panel-photo.webp';
import ellipse5 from '../../../assets/hero/Ellipse 5.svg';
import { FlagCorrectionsOverlay } from './ParentLoginPanelContent.jsx';
import { PersonIcon } from '../../shared/assets.jsx';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentWelcomePanelContent');

/*
 * ParentWelcomePanelContent — exactly 3 foreground elements for the parent
 * welcome screen right panel (Figma group 2894:72732, parent frame 2865:44066).
 *
 *   1. Photo card       — Students using GTH on phone.webp, rotate(7deg)
 *   2. Ward Status card — white card, icon above text, top-right
 *   3. Flag corrections — shared green card, bottom-left
 *
 * Consumed by ParentOnboardingLayout:
 *   <ParentLoginRightPanel
 *     photoCards={WELCOME_PHOTO_CARDS}
 *     overlayContent={<WelcomeOverlayCards />}
 *   />
 */

// ── WardStatusCard ────────────────────────────────────────────────────────
/*
 * Figma 2894:72783 — white card, icon above text.
 * Inset within panel (739×973): top=529px (54.4%), right=56px (7.6%),
 * width=181px (24.5%). Layout: icon (#faf4e8, 26×26, rounded-6) above
 * "WARD STATUS" + "Active : Kofi Mensah" text, all flex-col centered vertically.
 */
export const WardStatusCard = ({ status = 'Active : Kofi Mensah' }) => {
  log('render WardStatusCard');
  return (
    <div
      aria-hidden="true"
      className="absolute top-[54.4%] right-[7.6%] flex items-center rounded-[12px] bg-white"
      style={{
        width: 'clamp(160px, 24.5%, 181px)',
        minHeight: '9%',
        boxShadow: '0px 16px 20px rgba(0,0,0,0.18)',
      }}
    >
      {/* Content: icon + text, flex-col, left-offset 18px, vertically centered */}
      <div className="flex flex-col gap-2 items-start pl-[18px] py-3">
        <span
          className="flex shrink-0 items-center justify-center rounded-[6px]"
          style={{ width: 26, height: 26, backgroundColor: '#faf4e8' }}
        >
          <PersonIcon className="size-[18px] text-[#b48617]" />
        </span>

        <div className="flex flex-col gap-1">
          <p
            className="font-sans font-semibold uppercase"
            style={{
              fontSize: 'var(--fs-9)',
              lineHeight: 'normal',
              letterSpacing: '0.6px',
              color: '#70706e',
            }}
          >
            Ward Status
          </p>
          <p
            className="font-sans font-semibold"
            style={{ fontSize: 12, lineHeight: 'normal', color: '#967014' }}
          >
            {status}
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Photo card configs ────────────────────────────────────────────────────
/*
 * Figma 2894:72733 — "Main photo — slightly tilted, breaks composition".
 * Group container centered at (calc(50% - 13.23px), calc(50% - 40.54px)) of
 * the 739×973 panel. Inner card: 574.323×676.978px, rotate(7deg).
 * Width as % of panel: 574.323/739 = 77.7%.
 * Ellipse 5 corner bleed: top=-103.42px (-15.3% of card h), left=-86.4px (-15% of w).
 */
// eslint-disable-next-line react-refresh/only-export-components
export const WELCOME_PHOTO_CARDS = [
  {
    photo: photoStudents,
    centerX: 'calc(50% - 13.23px)',
    centerY: 'calc(50% - 40.54px)',
    rotate: 'rotate(7deg)',
    width: 'clamp(280px, 77.7%, 574px)',
    aspectRatio: '574 / 677',
    borderColor: '#ddebe4',
    cornerEllipseSrc: ellipse5,
    // The design zooms the photo (about 1.23x the card width) and crops the lamp and the left window edge.
    photoFit: { left: '-18.77%', top: '-18.29%', width: '122.74%', height: '138.29%' },
  },
];

// ── Overlay group ─────────────────────────────────────────────────────────
// Welcome screen: WardStatusCard (top-right) + FlagCorrectionsOverlay (bottom-left).
// Flag corrections position: left=10.7% (79/739), top=80.9% (787/973).

export const WelcomeOverlayCards = () => <SignupOverlayCards />;

// ── SignupActiveBadge ─────────────────────────────────────────────────────
/*
 * Figma 2901:85237 — green "Active" pill shown on the right panel during all
 * parent sign-up steps (Parent Identity → Done). Confirms the ward is active
 * while the parent completes registration.
 * Position: top-[7%] left-[9%] — overlaps the photo card's top-left corner area.
 */
export const SignupActiveBadge = () => {
  log('render SignupActiveBadge');
  return (
    <div
      aria-hidden="true"
      className="absolute z-10 flex items-center gap-[7px] rounded-[10px]"
      style={{
        top: '7%',
        left: '9%',
        backgroundColor: '#387440',
        border: '1px solid #2a5730',
        boxShadow: '0px 4px 0px 0px #2a5730, 0px 8px 28px 0px rgba(56,116,64,0.25)',
        padding: '8px 16px',
      }}
    >
      {/* Status indicator: white filled heart (the frames draw a heart before "Active") */}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path
          d="M7 12.2 2.1 7.4a3.1 3.1 0 0 1 0-4.4 3.1 3.1 0 0 1 4.4 0l.5.5.5-.5a3.1 3.1 0 0 1 4.4 4.4L7 12.2Z"
          fill="white"
        />
      </svg>
      <span
        className="font-sans font-medium text-white"
        style={{ fontSize: 16, lineHeight: '28px', letterSpacing: '0.2px' }}
      >
        Active
      </span>
    </div>
  );
};

// ── SignupOverlayCards ────────────────────────────────────────────────────
// Sign-up steps (Identity → Done): Active badge (top-left) + WardStatusCard
// (top-right) + FlagCorrectionsOverlay (bottom-left).
// Uses the same WELCOME_PHOTO_CARDS single-large-photo config.

// `status` and `active` come from the real ward in the invited flow (no "Active" pill while access is paused).

export const SignupOverlayCards = ({
  wardName = 'Kofi',
  status = `Active : ${wardName} Mensah`,
  active = true,
}) => (
  <>
    {active && <SignupActiveBadge />}
    <WardStatusCard status={status} />
    <FlagCorrectionsOverlay className="top-[80.9%] left-[10.7%]" wardName={wardName} />
  </>
);
