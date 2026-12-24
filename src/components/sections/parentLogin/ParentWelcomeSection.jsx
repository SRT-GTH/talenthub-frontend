import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import WavyDivider from '../../shared/WavyDivider.jsx';
import Toast from '../../ui/Toast.jsx';
import ParentInlineNotice from './ParentInlineNotice.jsx';
import { LoadingSpinner } from '../../shared/assets.jsx';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import ParentOptOutModal from './ParentOptOutModal.jsx';
import ParentOptOutNoLinkModal from './ParentOptOutNoLinkModal.jsx';
import { getInvite } from '../../../services/parentInvite.api.js';
import { clearSignup } from '../../../services/parentSignup.api.js';
import { showSample } from '../../../utils/sampleMode.js';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentWelcomeSection');

/*
 * ParentWelcomeSection — left content column for the parent welcome / sign-up
 * screen (Figma 2865:44066). Rendered inside ParentOnboardingLayout via <Outlet>.
 *
 * Shown when a parent arrives via ward's notification (opt-out model).
 * Displays context about how the platform works + CTAs to create account or opt-out.
 * Auto-shows a success Toast on mount confirming ward registration.
 */

// ── WelcomeBackBadge ─────────────────────────────────────────────────────────
// Figma 2900:76717 / 2865:44066 — white pill, mixed-case "Welcome Back" (the Login
// screen keeps its own amber upper-case variant).
const WelcomeBackBadge = () => (
  <span
    className="inline-flex w-fit items-center gap-2 rounded-[8px] px-3 py-[5px] max-md:py-0.5 max-md:self-start"
    style={{ backgroundColor: '#ffffff', border: '1px solid #eedeb8' }}
  >
    <span
      className="shrink-0 rounded-full"
      style={{
        width: 8,
        height: 8,
        backgroundColor: '#eedeb8',
        border: '1.5px solid #c8951a',
        boxShadow: '0 0 4px #f5c451',
      }}
    />
    <span
      className="font-sans font-normal text-[12px] leading-[18px]"
      style={{ color: '#8a6100', letterSpacing: '0.2px' }}
    >
      Welcome Back
    </span>
  </span>
);

// ── HowThisWorksBadge ────────────────────────────────────────────────────────
// Figma 2865:44250 — amber dot + "How This Works" in #967014 semibold.
const HowThisWorksBadge = () => (
  <span
    className="inline-flex w-fit items-center gap-2 rounded-[8px] px-4 py-[4px] max-md:px-3 max-md:py-0.5 max-md:self-start"
    style={{
      backgroundColor: 'rgba(250,244,232,0.6)',
      border: '1px solid #eedeb8',
    }}
  >
    <span
      className="shrink-0 rounded-full"
      style={{
        width: 8,
        height: 8,
        backgroundColor: '#faf4e8',
        border: '1.5px solid #c8951a',
        boxShadow: '0 0 4px #d6a243',
      }}
    />
    <span
      className="font-sans font-semibold text-[12px] leading-[18px]"
      style={{ color: '#967014', letterSpacing: '0.2px' }}
    >
      How This Works
    </span>
  </span>
);

// ── steps data ────────────────────────────────────────────────────────────────
// Figma 2865:44258 — three-item list with amber number badges
const STEPS = [
  {
    num: '1',
    title: "Your Ward's Account Is Already Active.",
    desc: 'They have access to career guidance, assessments, and resources now.',
  },
  {
    num: '2',
    title: 'No Action Needed Unless You Have Concerns.',
    desc: 'To review their profile or remove access, create your account below.',
  },
  {
    num: '3',
    title: 'You Can Opt-Out At Any Time.',
    desc: "If you opt-out, your ward's access is suspended and they're notified.",
  },
];

// ── ArrowRightIcon ────────────────────────────────────────────────────────────
const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3 8h10M9 5l3 3-3 3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ── primary gradient text style — apply to a <span> inside the button ────────
// backgroundImage applied to the button itself overrides backgroundColor (green).
const PRIMARY_TEXT_GRADIENT = {
  backgroundImage: 'linear-gradient(188.377deg, rgb(254, 241, 231) 0%, rgb(232, 242, 237) 20.192%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  color: 'transparent',
};

// ── main component ────────────────────────────────────────────────────────────

/*
 * `invited` (ParentInviteWelcomeSection) fills the same screen from the parent's own notice link:
 *   { toastBody, status, onCreate, onOptOut, createDisabled, optOutDisabled }
 * Without it, the drawn ward (Kofi) is announced on sample pages only: a real visitor here has no ward we know of.
 */
const ParentWelcomeSection = ({ invited }) => {
  log('mount');

  const navigate = useNavigate();
  const [toastDismissed, setToastDismissed] = useState(false);
  const toastVisible = !toastDismissed && (invited ? Boolean(invited.toastBody) : showSample());
  const [searchParams] = useSearchParams();
  const [optOutOpen, setOptOutOpen] = useState(false);
  // No invite link open in this tab: the dialog that says where the opt-out link is (`?state=opt-out` opens it).
  const [noLinkOpen, setNoLinkOpen] = useState(searchParams.get('state') === 'opt-out');
  // Figma 'Active' CTA state: spinner + darker green, then continue (~700 ms).
  const [creating, setCreating] = useState(false);
  const createTimer = useRef(null);
  useEffect(() => () => clearTimeout(createTimer.current), []);
  // Phones: the shared Toast's full-screen scrim + tall card covers the page, so
  // the same message is shown as a compact inline notice instead.
  const isTabletUp = useMediaQuery('(min-width: 1024px)');

  log('toast visible:', toastVisible, 'branch:', isTabletUp ? 'toast' : 'inline-notice');

  const wardBody = invited?.toastBody ?? (
    <>
      <strong style={{ fontWeight: 600, color: '#2a5730' }}>Kofi Mensah (16)</strong> provided your
      contact. Your details have been pre-filled below. Create your account to review their profile.
    </>
  );

  return (
    <div className="flex flex-1 md:min-h-full items-start justify-center overflow-y-auto max-md:overflow-visible px-6 py-12 md:py-16 lg:py-20 max-md:px-4 max-md:py-4">
      <div className="md:my-auto xl:relative xl:top-[-4px] flex w-full max-w-[698px] flex-col items-center gap-6 max-md:gap-3">
        {/* Phones: compact inline notice replaces the Toast */}
        {!isTabletUp && toastVisible && (
          <ParentInlineNotice
            title="Your ward registered on Ghana Talent Hub"
            onDismiss={() => setToastDismissed(true)}
          >
            {wardBody}
          </ParentInlineNotice>
        )}

        {/* Welcome badge — Figma 2900:76717 */}
        <WelcomeBackBadge />

        {/* Headline — Figma 2865:44246, Bricolage Grotesque 600 64px, upright */}
        {/* "on the platform." gold #c8951a */}
        <h1
          className="font-heading font-semibold text-center text-[#1c2a21] md:my-[-12px] max-md:self-stretch max-md:text-left max-md:text-[24px]! max-md:leading-tight!"
          style={{
            fontSize: 'clamp(2rem, 3.125vw, 3.375rem)',
            lineHeight: 1.1,
            letterSpacing: '-0.01em',
          }}
        >
          Your ward is already
          <br />
          <span style={{ color: '#c8951a' }}>on the platform.</span>
        </h1>

        {/* Subtitle — Figma 2865:44248, SF Pro Rounded 16px #737373 */}
        <p
          className="font-sans font-normal text-center md:mb-[-8px] max-md:self-stretch max-md:text-left max-md:text-[14px]! max-md:leading-5!"
          style={{
            fontSize: 16,
            lineHeight: '24px',
            letterSpacing: '0.2px',
            color: '#737373',
            maxWidth: 482,
          }}
        >
          Ghana Talent Hub uses an opt-out model — your ward has immediate access. Create your
          parent account to review their profile and manage their participation.
        </p>

        {/* WavyDivider — Figma 2865:44249 */}
        <WavyDivider />

        {/* "How This Works" badge — Figma 2865:44250 */}
        <HowThisWorksBadge />

        {/* 3-step list — Figma 2865:44258 */}
        <div className="w-full divide-y max-w-[514px] divide-[#E6E6E6]">
          {STEPS.map(({ num, title, desc }) => {
            log('render step', num);
            return (
              <div
                key={num}
                className="flex items-center gap-4 py-4 max-md:min-h-0! max-md:gap-3 max-md:py-3"
                style={{ minHeight: 84 }}
              >
                {/* Number badge — 32×32 amber */}
                <span
                  className="flex shrink-0 items-center justify-center rounded-[30px] max-md:size-7!"
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: '#ebf1ec',
                    border: '1px solid #eedeb8',
                  }}
                >
                  <span
                    className="font-heading font-semibold"
                    style={{
                      fontSize: 15,
                      lineHeight: 1,
                      color: '#8a6100',
                      letterSpacing: '-0.16px',
                    }}
                  >
                    {num}
                  </span>
                </span>

                {/* Step text */}
                <div className="flex flex-col gap-[2px]">
                  <p
                    className="font-sans font-semibold max-md:text-[15px]! max-md:leading-5!"
                    style={{ fontSize: 16, lineHeight: '22px', color: '#8a6100' }}
                  >
                    {title}
                  </p>
                  <p
                    className="font-sans font-normal max-md:text-[13px]! max-md:leading-[18px]!"
                    style={{ fontSize: 14, lineHeight: '20px', color: '#575755' }}
                  >
                    {desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── CTA block — Figma 2865:44284 ── */}
        <div
          className="flex w-full flex-col gap-4 md:mt-[47px] max-md:gap-2"
          style={{ maxWidth: 542 }}
        >
          {invited?.status}
          {/* Primary CTA — "Create My Parent Account" */}
          {/* Figma 2865:44285 — bg #387440, shelf #224626, full-width */}
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-[14px] px-[40px] py-[16px] font-sans font-bold transition-all
              hover:drop-shadow-[0_5px_0_#224626] active:translate-y-1 active:drop-shadow-none max-md:h-11 max-md:rounded-[10px] max-md:px-4 max-md:py-0 max-md:text-[14px]! max-md:leading-5! max-md:shadow-none! max-md:hover:drop-shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: creating ? '#2d5d33' : '#387440',
              border: '2px solid #2a5730',
              borderTop: '1px solid #2a5730',
              boxShadow: '0 4px 0 #224626',
              fontSize: 16,
              lineHeight: '22px',
              cursor: creating ? 'progress' : undefined,
            }}
            disabled={creating || invited?.createDisabled}
            data-testid="create-parent-account"
            aria-busy={creating || undefined}
            onClick={() => {
              if (creating) return;
              if (invited) {
                invited.onCreate();
                return;
              }
              log('create account CTA clicked — loading, then next Path A step');
              setCreating(true);
              // A new sign-up starts from an empty draft (a finished one may still be in this tab).
              clearSignup();
              createTimer.current = setTimeout(() => {
                navigate('/onboarding/parent-identity');
              }, 700);
            }}
          >
            {creating && <LoadingSpinner stroke="#FEF1E7" />}
            <span style={PRIMARY_TEXT_GRADIENT}>Create My Parent Account</span>
            <span style={{ color: 'rgb(232,242,237)' }}>
              <ArrowRightIcon />
            </span>
          </button>

          {/* Secondary CTA — "I Have Concerns Opt-Out Instead" */}
          {/* Figma 2900:76829 — bg #faf4e8, shelf rgba(0,0,0,0.15), #575755 text */}
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-[14px] px-[40px] py-[16px] font-sans font-bold transition-all
              hover:drop-shadow-[0_5px_0_rgba(17,17,17,0.25)] active:translate-y-1 active:drop-shadow-none max-md:h-9 max-md:rounded-[10px] max-md:px-4 max-md:py-0 max-md:text-[14px]! max-md:leading-5! max-md:shadow-none! max-md:hover:drop-shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: '#faf4e8',
              border: '1px solid rgba(17,17,17,0.3)',
              borderBottom: '2px solid rgba(17,17,17,0.3)',
              boxShadow: '0 4px 0 rgba(17,17,17,0.15)',
              fontSize: 16,
              lineHeight: '22px',
              color: '#575755',
            }}
            disabled={invited?.optOutDisabled}
            data-testid="open-opt-out"
            onClick={() => {
              if (invited) {
                invited.onOptOut();
                return;
              }
              // ⚠️ ASSUMPTION (no Figma link): opting a ward out without an account needs the
              // ward token from the notification email. With that invite already open in this tab,
              // use its opt-out dialog; otherwise a dialog says where the email link is.
              const hasInvite = Boolean(getInvite()?.token);
              log('opt-out CTA clicked', { hasInvite });
              if (hasInvite) setOptOutOpen(true);
              else setNoLinkOpen(true);
            }}
          >
            I Have Concerns — Opt-Out Instead
          </button>

          {/* Footer link — Figma 2865:44286 */}
          <p
            className="font-sans font-normal text-center max-md:text-[13px]!"
            style={{ fontSize: 14, lineHeight: '20px', color: '#737373' }}
          >
            Already have an account?{' '}
            <button
              type="button"
              className="font-semibold hover:underline focus-visible:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
              style={{ color: '#387440' }}
              onClick={() => {
                log('log in link clicked');
                navigate('/onboarding/parent-login');
              }}
            >
              Log in Instead
            </button>
          </p>
        </div>
      </div>

      {/* Ward registration toast — Figma 2900:76816 */}
      {/* Auto-shows on mount; persists 8 s then fades out */}
      {isTabletUp && toastVisible && (
        <Toast
          variant="success"
          position="top-center"
          offsetClassName="top-[26px]!"
          nonBlocking
          scrim={false}
          compact
          stacked
          className="max-w-[650px]"
          title="Your ward registered on Ghana Talent Hub"
          body={wardBody}
          duration={invited ? 0 : 8000}
          onDismiss={() => {
            log('toast dismissed');
            setToastDismissed(true);
          }}
        />
      )}
      <ParentOptOutModal isOpen={optOutOpen} onClose={() => setOptOutOpen(false)} />
      <ParentOptOutNoLinkModal isOpen={noLinkOpen} onClose={() => setNoLinkOpen(false)} />
    </div>
  );
};

export default ParentWelcomeSection;
