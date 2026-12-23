import { useEffect, useState } from 'react';
import { Navigate, Routes, useLocation } from 'react-router-dom';
import { STORAGE_KEYS } from '../../constants/storageKeys.js';
import { isLoggedIn, logoHomePath } from '../../services/auth.api.js';
import { SESSION_ENDED_EVENT, markLeavingPage, sessionEnded } from '../../services/sessionEnd.js';
import { isSwitchingSpace } from '../../services/spaces.api.js';
import { debug } from '../../utils/debug.js';
import {
  portalAccountMismatch,
  sessionEndedPathFor,
  signInPathFor,
  talentOnlyRefusal,
} from '../../utils/protectedRoutes.js';
import RecruitersOnlyNotice from './RecruitersOnlyNotice.jsx';
import { allowsSignedOutSample, isSampleMode, syncDemoSession } from '../../utils/sampleMode.js';

const log = debug('SignInGate');

/* The signed-in account's type: the stored profile, else the access token's claim. */
const sessionEntityType = () => {
  try {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.userProfile) || 'null');
    const type = user?.entityType || user?.type;
    if (type) return type;
    const part = (localStorage.getItem(STORAGE_KEYS.authToken) || '').split('.')[1];
    if (!part) return null;
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).entityType || null;
  } catch {
    return null;
  }
};

/*
 * A session ended under the open page (services/sessionEnd.js): the server refused the token renewal, the account was
 * suspended or paused by a parent, or another tab logged out (the `storage` event). The page is replaced, with a full
 * load, by the sign-in page for this page (utils/protectedRoutes.js sessionEndedPathFor: `/login?next=…&state=<reason>`),
 * so nothing from the ended session stays in memory and no screen falls back to its sample. Public pages stay.
 */
const useSessionEndRedirect = () => {
  useEffect(() => {
    const onEnded = (event) => {
      const reason = event?.detail?.reason || 'expired';
      const { pathname, search } = window.location;
      const to = sessionEndedPathFor(pathname, search, reason);
      log('session ended', { reason, pathname, to });
      if (!to) return;
      markLeavingPage();
      try {
        window.sessionStorage.clear();
      } catch {
        // storage unavailable
      }
      window.location.replace(to);
    };
    // Another tab logged out (or its session ended): this tab's session is gone too.
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEYS.authToken || event.newValue || !event.oldValue) return;
      sessionEnded('logged_out_elsewhere', event.oldValue);
    };
    window.addEventListener(SESSION_ENDED_EVENT, onEnded);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SESSION_ENDED_EVENT, onEnded);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
};

/* "That page is for talents" (TD01-17/18): shown once on the account's own home after a talent-only page sent it there. */
const TalentOnlyNotice = () => {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => setOpen(false), 10_000);
    return () => window.clearTimeout(t);
  }, [open]);
  if (!open) return null;
  return (
    <div
      role="status"
      className="fixed top-[16px] left-1/2 z-[1000] flex w-[min(560px,calc(100vw-32px))] -translate-x-1/2 items-start gap-[12px] rounded-[14px] border border-solid border-[#c1d4c4] bg-white px-[16px] py-[12px] font-sans text-[14px] leading-[20px] text-[#1c2a21] shadow-[0_2px_8px_rgba(28,42,33,0.12)]"
    >
      <p className="m-0 min-w-0 flex-1">
        <strong className="font-semibold">This dashboard is for talents only.</strong> We’ve brought
        you to your own dashboard.
      </p>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="shrink-0 cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#387440] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
      >
        Close
      </button>
    </div>
  );
};

/*
 * SignInGate (ADR-15, WP-R2-02) wraps the app's routes. On a protected page (utils/protectedRoutes.js):
 *   - signed out: go to /login?next=<this page>, unless this is a demo or preview (utils/sampleMode.js: ?demo=1, the Demo
 *     navigator's demo session, Site copy preview, dev tooling), which keeps the Figma sample pages;
 *   - signed in to a non-talent account on a talent-only page (a recruiter or parent on /home): go to that account's own
 *     home, with the "This dashboard is for talents only" notice;
 *   - signed in to an account of another type on a portal (a talent on /recruiter/... or /parent/...): go to that
 *     account's own home, because the page could only show its sample organisation or wards.
 * It also listens for the end of the session under an open page (useSessionEndRedirect).
 * Every other page renders as before.
 */
const SignInGate = ({ children }) => {
  const { pathname, search, state } = useLocation();
  syncDemoSession(search);
  useSessionEndRedirect();
  const signIn = signInPathFor(pathname, search);
  if (signIn) {
    if (!isLoggedIn()) {
      if (!allowsSignedOutSample(search)) {
        log('signed out on a protected page -> sign in', pathname);
        return <Navigate to={signIn} replace />;
      }
      log('signed out, demo / preview: sample page kept', pathname);
    } else if (!isSampleMode(search) && !isSwitchingSpace()) {
      // (Not while a space switch runs: the new token and this page briefly disagree; the switch opens the right home itself.)
      const type = sessionEntityType();
      const ownHome = talentOnlyRefusal(pathname, type);
      if (ownHome) {
        log('talent-only page, signed in as', type, '-> own home', ownHome);
        return <Navigate to={ownHome} replace state={{ gateNotice: 'talent-only' }} />;
      }
      if (portalAccountMismatch(pathname, type)) {
        const home = logoHomePath();
        log('signed in to another account type -> own home', { pathname, home });
        // D07: a talent on a recruiter page is told why first (5 second countdown), then moved.
        if (type === 'talent' && pathname.startsWith('/recruiter'))
          return <RecruitersOnlyNotice home={home} />;
        return <Navigate to={home} replace />;
      }
    }
  }
  return (
    <>
      {children}
      {state?.gateNotice === 'talent-only' ? <TalentOnlyNotice key={pathname} /> : null}
    </>
  );
};

/* The app's top-level <Routes>, behind the gate (App.jsx). */
export const GatedRoutes = (props) => (
  <SignInGate>
    <Routes {...props} />
  </SignInGate>
);

export default SignInGate;
