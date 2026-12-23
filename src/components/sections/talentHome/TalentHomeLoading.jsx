import { useEffect } from 'react';
import { debug } from '../../../utils/debug.js';
import { classNames } from '../../../utils/classNames.js';
import {
  CardError,
  CardSkeleton,
  LoadingNote,
  ShimmerStyle,
  Skel,
  SkelCard,
} from './TalentHomeStates.jsx';
import { CtaButton } from './coreUi.jsx';
import { useSpaces } from '../../../services/spaces.api.js';
import { UNAVAILABLE_CLASS, unavailableProps } from '../../../utils/unavailable.js';

// Why "Set up my career profile" cannot work today (checked in the backend, 2026-12-23): one profile per user (unique `user`), and the
// profile endpoint is the same one the sign-up uses; adding a role creates no profile and no screen can create the second one.
export const PROFILE_SETUP_UNAVAILABLE =
  'Setting up a career profile from an existing account is not available yet.';

// The shared Button's own `disabled` look. It is applied as classes because the control stays focusable (aria-disabled, not disabled).
const DISABLED_LOOK =
  '!border-[#cccccc] !bg-[#bfbfbf] !drop-shadow-[0_4px_0_rgba(191,191,191,0.8)] max-lg:!drop-shadow-[0_2px_0_rgba(191,191,191,0.8)]';

// The account holds the talent role but has no talent profile (404 PROFILE_NOT_FOUND). Not an outage: Try again would never work.
const ProfileMissing = () => {
  const spaces = useSpaces({ live: true });
  return (
    <CardError
      title="Your career profile isn’t set up yet"
      body="This account has the career role, but no career profile has been created for it yet, so there is nothing to show here. Your progress and your other space are safe."
    >
      <div className="flex flex-wrap items-center gap-[12px]">
        {spaces.hasParent ? (
          <CtaButton
            size="sm"
            onClick={() => {
              log('back to parent view');
              spaces.switchTo('parent');
            }}
          >
            {spaces.switching ? 'Switching…' : 'Back to Parent view'}
          </CtaButton>
        ) : null}
        <CtaButton
          size="sm"
          variant="secondary"
          className={classNames(UNAVAILABLE_CLASS, DISABLED_LOOK)}
          {...unavailableProps(PROFILE_SETUP_UNAVAILABLE)}
        >
          Set up my career profile
        </CtaButton>
      </div>
      <p className="m-0 text-[13px] leading-[18px] text-[#595959]">{PROFILE_SETUP_UNAVAILABLE}</p>
    </CardError>
  );
};

const log = debug('TalentHomeLoading');

/*
 * HM-04 loading: Playful 7733:731 / Focused 8097:10681 (content column; the shell owns the
 * chrome). Figma draws only the skeleton + "Getting your matches ready…" note and no empty/error
 * frames, so `loading` = 'empty' keeps the skeleton. `loading` = 'error' (a failed live load, or the
 * `?loading=error` frame) shows an error card with "Try again" instead of a skeleton that never
 * ends: live it re-runs the loader (home.retry); the design frame just drops the param.
 * A 401 never gets here (talentHomeState sends the talent to /login). Reusable pieces live in
 * TalentHomeStates.jsx.
 */
const TalentHomeLoading = ({ home }) => {
  const kind = home?.loading;
  useEffect(() => {
    log('mount', { kind });
  }, [kind]);

  if (kind === 'error' && home?.loadError === 'PROFILE_MISSING') return <ProfileMissing />;

  if (kind === 'error') {
    const retry = () => {
      log('retry');
      // Drops a `?loading=error` design param (no-op otherwise), then re-runs the live loader.
      if (new URLSearchParams(window.location.search).has('loading')) {
        home?.update?.({ loading: null });
      }
      home?.retry?.();
    };
    return (
      <CardError
        title="We couldn’t load your home"
        body="Something went wrong on our side or your connection dropped. Your progress is safe."
      >
        <CtaButton size="sm" onClick={retry}>
          Try again
        </CtaButton>
      </CardError>
    );
  }

  return (
    <div className="flex flex-col gap-[16px]" aria-busy="true">
      <ShimmerStyle />
      <LoadingNote />
      <SkelCard className="gap-[14px] rounded-[28px] p-[clamp(16px,2.1vw,36px)]">
        <Skel className="h-[10px] w-[160px] rounded-[8px]" />
        <Skel className="h-[44px] w-[520px] rounded-[10px]" />
        <Skel className="h-[14px] w-[620px] rounded-[8px]" />
        <div className="grid grid-cols-2 gap-[12px] sm:flex">
          {[0, 1, 2, 3].map((i) => (
            <Skel key={i} className="h-[96px] w-full rounded-[18px] sm:w-[150px]" />
          ))}
        </div>
      </SkelCard>
      <div className="grid gap-[16px] lg:grid-cols-[minmax(0,912fr)_minmax(0,448fr)]">
        <div className="flex flex-col gap-[16px]">
          <SkelCard className="gap-[16px] p-[clamp(16px,1.6vw,24px)]">
            <Skel className="h-[20px] w-[220px] rounded-[8px]" />
            <div className="grid gap-[16px] sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skel
                  key={i}
                  className={classNames(
                    'h-[220px] w-full rounded-[20px]',
                    i > 0 && 'max-sm:hidden'
                  )}
                />
              ))}
            </div>
          </SkelCard>
          <SkelCard className="gap-[12px] p-[clamp(16px,1.6vw,24px)]">
            <Skel className="h-[20px] w-[200px] rounded-[8px]" />
            {[0, 1, 2].map((i) => (
              <Skel key={i} className="h-[64px] w-full rounded-[16px]" />
            ))}
          </SkelCard>
        </div>
        <div className="flex flex-col gap-[16px]">
          <CardSkeleton bodyH="h-[180px]" />
          <CardSkeleton bodyH="h-[160px]" />
          <CardSkeleton bodyH="h-[120px]" />
        </div>
      </div>
    </div>
  );
};

export default TalentHomeLoading;
