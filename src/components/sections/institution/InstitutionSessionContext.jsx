import NoticeScreen, { NoticeLink } from '../../shared/NoticeScreen.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import PageLoader from '../../ui/gthLoader/PageLoader.jsx';
import {
  institutionMe,
  prefetchInstitutionHome,
  rememberPortalOpen,
  wasPortalOpen,
} from '../../../services/institutionPortal.api.js';
import { getApiErrorCode, getApiErrorMessage } from '../../../services/apiErrors.js';
import { isLoggedIn } from '../../../services/auth.api.js';
import {
  InstitutionSessionContext,
  portalOpenOf,
  useInstitutionSessionState,
} from './institutionSessionStore.js';

/*
 * InstitutionSessionContext: the signed-in institution, read from GET /api/institution/me (backend services/institution.service.js).
 * <InstitutionGate> wraps the signed-in portal routes:
 *   not signed in                 -> /login (comes back here after)
 *   not an institution's staff    -> an explanation, no portal
 *   paused / removed              -> an explanation
 *   not accredited yet            -> only the accreditation pages, settings and the profile menu (requireApproved pages redirect, carrying
 *                                    `gatedFrom` so the accreditation pages explain why: InstitutionGateNotice),
 *                                    unless staff turned accreditation off (verify.required false, ADR-05): then the portal is open
 *                                    (verify.portalOpen; a school staff marked "not approved" stays closed)
 * useInstitutionSession() (./useInstitutionSession.js) turns the response into the shape the pages already use.
 */

export const InstitutionSessionProvider = ({ children }) => {
  const [state, setState] = useState({ loading: true, me: null, error: null, code: null });
  const firstLoad = useRef(true);
  const load = useCallback(async () => {
    if (!isLoggedIn()) {
      setState({ loading: false, me: null, error: null, code: 'UNAUTHORIZED' });
      return null;
    }
    // A full load of the home page: start its data now instead of after /me (the gate waits for /me). Only when /me
    // already said in this browser session that the portal is open: a closed portal answers home with 403 NOT_ACCREDITED.
    if (
      firstLoad.current &&
      wasPortalOpen() &&
      window.location.pathname.replace(/\/+$/, '') === '/institution'
    ) {
      prefetchInstitutionHome();
    }
    firstLoad.current = false;
    setState((s) => ({ ...s, loading: true }));
    try {
      const me = await institutionMe();
      rememberPortalOpen(portalOpenOf(me?.verify));
      setState({ loading: false, me, error: null, code: null });
      return me;
    } catch (err) {
      const status = err?.response?.status;
      setState({
        loading: false,
        me: null,
        error: getApiErrorMessage(err),
        code: status === 401 ? 'UNAUTHORIZED' : getApiErrorCode(err) || 'ERROR',
      });
      return null;
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const value = useMemo(() => ({ ...state, reload: load }), [state, load]);
  return (
    <InstitutionSessionContext.Provider value={value}>
      {children}
    </InstitutionSessionContext.Provider>
  );
};

const Explain = ({ title, body }) => (
  <NoticeScreen
    kind="warning"
    title={title}
    message={body}
    actions={
      <div className="flex flex-wrap justify-center gap-[10px]">
        <NoticeLink to="/login">Sign in with another account</NoticeLink>
        <NoticeLink to="/institution/sign-up">Register your institution</NoticeLink>
      </div>
    }
  />
);

/* Pages that stay open before the institution is accredited. */
const OPEN_BEFORE_APPROVAL = /^\/institution\/(accreditation(\/status)?|settings(\/.*)?)\/?$/;

export const InstitutionGate = ({ children, requireApproved = true }) => {
  const ctx = useInstitutionSessionState();
  const { pathname, search } = useLocation();
  // a background reload (after a save) keeps the portal mounted
  if (!ctx || (ctx.loading && !ctx.me)) return <PageLoader look="focused" />;
  if (ctx.code === 'UNAUTHORIZED')
    return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  if (ctx.code === 'NOT_INSTITUTION') {
    return (
      <Explain
        title="This portal is for schools and colleges"
        body="You are signed in with an account that is not on an institution’s staff. Register your institution, or ask your institution’s admin to invite you."
      />
    );
  }
  if (ctx.code === 'STAFF_REMOVED' || ctx.code === 'INSTITUTION_PAUSED') {
    return <Explain title="You can’t open this institution" body={ctx.error} />;
  }
  if (!ctx.me) {
    return (
      <Explain
        title="We couldn’t open the institution portal"
        body={ctx.error || 'Please try again in a moment.'}
      />
    );
  }
  const status = ctx.me.verify?.status;
  const open = portalOpenOf(ctx.me.verify);
  if (requireApproved && !open && !OPEN_BEFORE_APPROVAL.test(pathname)) {
    return (
      <Navigate
        to={status === 'none' ? '/institution/accreditation' : '/institution/accreditation/status'}
        replace
        state={{ gatedFrom: pathname + search }}
      />
    );
  }
  return children;
};
