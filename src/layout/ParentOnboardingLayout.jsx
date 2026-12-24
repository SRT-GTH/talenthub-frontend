import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ParentLoginRightPanel from '../components/sections/parentLogin/ParentLoginRightPanel.jsx';
import ParentOnboardingBreadcrumb from '../components/shared/ParentOnboardingBreadcrumb.jsx';
import {
  LOGIN_PHOTO_CARDS,
  LoginOverlayCards,
} from '../components/sections/parentLogin/ParentLoginPanelContent.jsx';
import {
  WELCOME_PHOTO_CARDS,
  WelcomeOverlayCards,
  SignupOverlayCards,
} from '../components/sections/parentLogin/ParentWelcomePanelContent.jsx';
import ParentTutorialModal from '../components/sections/parentLogin/ParentTutorialModal.jsx';
import SuccessPanelContent from '../components/sections/parentLogin/ParentSuccessPanelContent.jsx';
import WardInvitePanelContent from '../components/sections/parentLogin/ParentInvitePanelContent.jsx';
import { INVITED_STEPS, INVITED_STEP_PATHS, SELF_SERVE_STEPS } from '../constants/parentFlows.js';
import { useWardDisplay } from '../services/parentInvite.api.js';
import useScopedRoundedFont from '../hooks/useScopedRoundedFont.js';
import { showSample } from '../utils/sampleMode.js';
import { debug } from '../utils/debug.js';

const log = debug('ParentOnboardingLayout');

/*
 * ParentOnboardingLayout — shared shell for all parent onboarding routes
 * (/onboarding/parent-*).
 *
 * Provides:
 *   • Page-level background glow ellipses (z:-1)
 *   • ParentOnboardingBreadcrumb — shown on all sign-up steps (not login/welcome)
 *   • <Outlet /> — the left content column rendered by the matched child route
 *   • ParentLoginRightPanel — single panel component; photo cards and overlay
 *     content swapped per route:
 *       parent-login   → LOGIN_PHOTO_CARDS + LoginOverlayCards
 *       parent-welcome → WELCOME_PHOTO_CARDS + WelcomeOverlayCards
 *       sign-up steps  → WELCOME_PHOTO_CARDS + SignupOverlayCards (adds Active badge)
 *
 * The TalentOnboardingLayout mirrors its structure.
 */

// Ordered path segments for each parent sign-up step — used to compute the
// active breadcrumb step index and completion percentage.
const PARENT_STEP_PATHS = [
  '/onboarding/parent-identity',
  '/onboarding/parent-verification',
  '/onboarding/parent-contact',
  '/onboarding/parent-security',
  '/onboarding/parent-link-ward',
  '/onboarding/parent-review',
  '/onboarding/parent-done',
];

const ParentOnboardingLayout = () => {
  useScopedRoundedFont('data-parent-ui'); // Figma draws the parent sign-up and login in SF Pro Rounded
  const { pathname, key: locationKey, state: navState, search } = useLocation();
  // Watch Tutorial overlay (video + stepper), opened from the photo panel.
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const isLogin = pathname.includes('parent-login');
  const isWelcome = pathname.includes('parent-welcome');
  // Flow B (ward-invited): same screens as A, with the ward from the notice link; its welcome has no breadcrumb.
  const isInvited = pathname.includes('parent-invited');
  const isInvitedWelcome = pathname.endsWith('parent-invited');
  const isInvitedStep = isInvited && !isInvitedWelcome;
  const isSignupStep = !isLogin && !isWelcome && !isInvited;
  const isDone = pathname.includes('parent-done');
  // Done with no account created (the opt-out hand-off, `?state=no-account`): no "7 steps done" breadcrumb or trophy panel, the plain ward-invite panel instead.
  const noAccount =
    isDone &&
    (Boolean(navState?.noAccount) || new URLSearchParams(search).get('state') === 'no-account');
  // Full-width steps that render no right panel (mirrors institution layout).
  const showRightPanel = !/parent-review|parent-invited-consent/.test(pathname);

  // Both flows end on the same Done page; the invited one has its own steps.
  const invitedDone = isDone && Boolean(navState?.invited);
  const stepPaths = isInvited ? INVITED_STEP_PATHS : PARENT_STEP_PATHS;
  const stepNames = isInvited || invitedDone ? INVITED_STEPS : SELF_SERVE_STEPS;
  const currentStep = isDone
    ? stepNames.length - 1
    : Math.max(
        0,
        stepPaths.findIndex((p) => pathname.startsWith(p))
      );
  // Terminal "done" step reads as fully complete (100%); others scale by index.
  const completionPercent = isDone ? 100 : Math.round((currentStep / stepNames.length) * 100);

  log('mount', { pathname, isLogin, isWelcome, isSignupStep, currentStep, completionPercent });

  const photoCards = isLogin ? LOGIN_PHOTO_CARDS : WELCOME_PHOTO_CARDS;
  // Figma uses the ward 'Abena' throughout the Link Ward step (Kofi elsewhere).
  const wardName = pathname.includes('parent-link-ward') ? 'Abena' : 'Kofi';
  const invitedWard = useWardDisplay();
  const overlayContent = isLogin ? (
    <LoginOverlayCards />
  ) : isInvited ? (
    <SignupOverlayCards
      wardName={invitedWard.firstName}
      status={
        invitedWard.status
          ? `${invitedWard.statusLabel} : ${invitedWard.fullName}`
          : invitedWard.fullName
      }
      active={invitedWard.status === 'active'}
    />
  ) : isSignupStep ? (
    <SignupOverlayCards wardName={wardName} />
  ) : (
    <WelcomeOverlayCards />
  );

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      {/* Breadcrumb — on Flow A sign-up steps and Flow B step screens (not the
          login / welcome / invited-welcome entries; fixed height). */}
      {(isSignupStep || isInvitedStep) && !noAccount && (
        <ParentOnboardingBreadcrumb
          currentStep={currentStep}
          completionPercent={completionPercent}
          steps={stepNames}
          large
        />
      )}

      <section className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* ── TL gold gradient glow (2884:64763) ── */}
        {/* GRADIENT_LINEAR #f5c451→#d6a243→#f5bd4f, 571×571px, op=0.6 */}
        {/* CSS radial-gradient approximation — no SVG asset for this node */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed"
          style={{
            left: '-110px',
            top: '-178px',
            width: '571px',
            height: '571px',
            background:
              'radial-gradient(circle at 40% 40%, rgba(245,196,81,0.85) 0%, rgba(214,162,67,0.65) 38%, transparent 70%)',
            opacity: 0.6,
            zIndex: -1,
          }}
        />

        {/* ── BR red glow (2884:64762) ── */}
        {/* page-ellipse-br.svg — opacity 0.15 baked in the SVG */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed blur-lg"
          style={{
            left: 'calc(83.33% - 16px)',
            top: '610px',
            width: '571px',
            height: '571px',
            background:
              'radial-gradient(circle at 40% 40%, rgba(245,196,81,0.85) 0%, rgba(214,162,67,0.65) 38%, transparent 70%)',
            opacity: 0.4,
            zIndex: -1,
          }}
        />

        {/* ── Left content — rendered by the child route via Outlet.
            Wrapped in a viewport-bounded scroll container so only the form
            column scrolls (navbar + right panel stay fixed); scrollbar hidden
            via no-scrollbar so no bar shows between the columns. ── */}
        <div
          key={locationKey}
          className="page-fade-in flex-1 min-h-0 overflow-y-auto no-scrollbar max-md:scroll-pb-28 max-lg:[animation-fill-mode:backwards]! max-lg:relative max-lg:z-10"
        >
          <Outlet />
        </div>

        {/* ── Right decorative panel — single component, props per route.
            Hidden on the full-width review steps; simple variant on the
            success/done step (trophy + stat cards) and when no account was made;
            photo panel everywhere else. ── */}
        {showRightPanel &&
          (isDone && !noAccount ? (
            <ParentLoginRightPanel
              variant="simple"
              centerContent={
                <SuccessPanelContent
                  steps={stepNames.length}
                  linked={invitedDone || showSample()}
                />
              }
            />
          ) : noAccount ? (
            <ParentLoginRightPanel variant="simple" centerContent={<WardInvitePanelContent />} />
          ) : (
            <ParentLoginRightPanel
              photoCards={photoCards}
              overlayContent={overlayContent}
              tutorialShowLabel={false}
              onWatchTutorial={() => setTutorialOpen(true)}
            />
          ))}
      </section>

      {tutorialOpen && <ParentTutorialModal onClose={() => setTutorialOpen(false)} />}
    </div>
  );
};

export default ParentOnboardingLayout;
