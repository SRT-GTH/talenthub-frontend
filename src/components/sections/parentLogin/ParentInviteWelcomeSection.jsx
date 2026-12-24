import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApiErrorNote from '../../shared/ApiErrorNote.jsx';
import ParentOptOutModal from './ParentOptOutModal.jsx';
import { getApiErrorMessage } from '../../../services/apiErrors.js';
import { getInvite, loadInvite, useWardDisplay } from '../../../services/parentInvite.api.js';
import ParentWelcomeSection from './ParentWelcomeSection.jsx';
import { PARENT_FLOWS } from '../../../constants/parentFlows.js';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentInviteWelcomeSection');

/*
 * ParentInviteWelcomeSection — welcome screen for parent onboarding FLOW B
 * (ward-invited / pre-filled): the finished welcome (Figma 2865:44066) filled from
 * the notice link. Route: /onboarding/parent-invited.
 *
 * Shown when the child registered first and pre-filled the parent's contact.
 * Flow A (self-serve) keeps the existing /onboarding/parent-welcome. See
 * src/constants/parentFlows.js.
 */

const ParentInviteWelcomeSection = () => {
  log('mount');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const liveWard = useWardDisplay();
  // Design states with no real invite (no frame draws them, so each is a URL): ?state=loading | incomplete | opted-out | linked.
  const seed = searchParams.get('state');
  const seeded = ['loading', 'incomplete', 'opted-out', 'linked', 'opt-out-sent'].includes(seed)
    ? seed
    : null;
  const ward = seeded
    ? {
        ...liveWard,
        ...(seed === 'opted-out' ? { status: 'opted_out' } : {}),
        ...(seed === 'linked' ? { parentAccountExists: true } : {}),
      }
    : liveWard;
  // 'loading' | 'ready' | 'error'
  const [state, setState] = useState(() =>
    seed === 'loading'
      ? 'loading'
      : seed === 'incomplete'
        ? 'error'
        : seeded
          ? 'ready'
          : getInvite()?.invite
            ? 'ready'
            : 'loading'
  );
  const [loadError, setLoadError] = useState(
    seed === 'incomplete'
      ? 'This link is incomplete. Open the link in your notification email again.'
      : ''
  );
  const [optOutOpen, setOptOutOpen] = useState(false);

  // The notice email links here with ?token=<ward token>. Load the invite, then
  // drop the token from the address bar (it stays in this tab's session).
  // The email's "Opt out" button adds &action=opt-out: open the opt-out dialog
  // straight away.
  useEffect(() => {
    const token = searchParams.get('token');
    const wantsOptOut = searchParams.get('action') === 'opt-out';
    if (seeded) {
      log('design state:', seeded);
      return;
    }
    if (!token) {
      if (!getInvite()?.invite) {
        setLoadError('This link is incomplete. Open the link in your notification email again.');
        setState('error');
      }
      return;
    }
    let cancelled = false;
    loadInvite(token)
      .then(() => {
        if (cancelled) return;
        setState('ready');
        setSearchParams({}, { replace: true });
        if (wantsOptOut && getInvite()?.invite?.ward?.status !== 'opted_out') setOptOutOpen(true);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(getApiErrorMessage(err, 'We could not open this link. Please try again.'));
        setState('error');
      });
    return () => {
      cancelled = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = state === 'ready';
  const optedOut = ward.status === 'opted_out';

  const handleCreate = () => {
    if (!ready) return;
    log('create my parent account → flow B first step');
    navigate(PARENT_FLOWS.wardInvited.firstStep);
  };

  const handleOptOut = () => {
    if (!ready || optedOut) return;
    log('opt-out instead clicked');
    setOptOutOpen(true);
  };

  const status = (
    <>
      {state === 'loading' && (
        <p
          role="status"
          data-testid="invite-loading"
          className="rounded-[10px] border border-[#e6e6e6] bg-[#fefefd] px-3 py-2 font-sans text-[13px] leading-5 text-[#70706e]"
        >
          Opening your invite… This takes a few seconds.
        </p>
      )}
      {state === 'error' && <ApiErrorNote message={loadError} className="max-w-none" />}
      {ready && optedOut && (
        <p
          role="status"
          data-testid="invite-opted-out"
          className="rounded-[10px] border border-[#F2C4BE] bg-[#FDF2F1] px-3 py-2 font-sans text-[13px] leading-5 text-[#8f2a20]"
        >
          {ward.firstName === 'your ward' ? "Your ward's" : ward.possessive} access is paused. You
          can still create your account to review their profile.
        </p>
      )}
      {ready && ward.parentAccountExists && (
        <p
          role="status"
          data-testid="invite-account-linked"
          className="rounded-[10px] border border-[#c1d4c4] bg-[#ebf1ec]/60 px-3 py-2 font-sans text-[13px] leading-5 text-[#2a5730]"
        >
          A parent account is already linked to {ward.firstName}. If it&apos;s yours,{' '}
          <button
            type="button"
            onClick={() => {
              log('account already linked: log in');
              navigate('/onboarding/parent-login');
            }}
            className="font-bold underline hover:no-underline"
          >
            log in
          </button>{' '}
          to manage them.
        </p>
      )}
    </>
  );

  return (
    <>
      <ParentWelcomeSection
        invited={{
          toastBody: ready && (
            <>
              <strong style={{ fontWeight: 600, color: '#2a5730' }} data-testid="invite-ward-name">
                {ward.fullName}
              </strong>{' '}
              {ward.school !== '—' ? `(${ward.school}) ` : ''}gave your contact. Create your account
              to review their profile.
            </>
          ),
          status,
          onCreate: handleCreate,
          onOptOut: handleOptOut,
          createDisabled: !ready,
          optOutDisabled: !ready || optedOut,
        }}
      />
      <ParentOptOutModal
        isOpen={optOutOpen || seed === 'opt-out-sent'}
        initialDone={seed === 'opt-out-sent'}
        onClose={() => {
          setOptOutOpen(false);
          if (seed === 'opt-out-sent') setSearchParams({}, { replace: true });
        }}
      />
    </>
  );
};

export default ParentInviteWelcomeSection;
