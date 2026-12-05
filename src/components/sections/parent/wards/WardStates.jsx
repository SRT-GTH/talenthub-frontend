import ParentButton from '../ParentButton.jsx';
import ParentStateCard from '../states/ParentStateCard.jsx';
import { ParentSkeleton as Sk } from '../states/ParentHomeLoading.jsx';

/*
 * WardStates — what the ward page shows while its data loads or when it could not be read (no Figma frame draws these; they reuse the home's PD-05 shimmer and PD-06 error card).
 *   WardPageLoading / WardPageError: the whole ward page (header shape + tab bar + one card) — page-level, before any ward data is there.
 *   WardTabLoading / WardTabError: only the body of a tab (Profile, Flags, Activity …) under the ward header, when the header is known but the tab's data is not.
 * Error props: message (the reason, optional), onRetry (Try again), back (a Back to My wards button, page-level only).
 * Demo URLs: `/parent/wards/abena?state=loading` | `?state=error` (page), `?tab=profile&state=loading` | `error` (tab body).
 */
export const WardPageLoading = () => (
  <div className="mx-auto flex w-full max-w-[1329px] flex-col gap-[24px]">
    <div role="status" aria-label="Loading the ward" className="flex flex-col gap-[24px]">
      <div className="flex items-center gap-[16px]">
        <Sk className="size-[72px] shrink-0 rounded-full" />
        <span className="flex flex-1 flex-col gap-[10px]">
          <Sk className="h-[22px] w-[min(260px,70%)] rounded-[8px]" />
          <Sk className="h-[12px] w-[min(380px,90%)] rounded-[8px]" />
        </span>
      </div>
      <Sk className="h-[44px] w-full rounded-[12px]" />
      <Sk className="h-[240px] w-full rounded-[24px]" />
    </div>
  </div>
);

export const WardPageError = ({ message, onRetry }) => (
  <div className="mx-auto flex w-full max-w-[1329px] flex-col gap-[24px]">
    <ParentStateCard
      role="alert"
      title="We couldn’t load this ward"
      actions={
        <>
          <ParentButton onClick={onRetry}>Try again</ParentButton>
          <ParentButton variant="secondary" to="/parent/wards">
            Back to My wards
          </ParentButton>
        </>
      }
    >
      {message || 'Check your internet and try again.'}
    </ParentStateCard>
  </div>
);

export const WardTabLoading = ({ label = 'Loading' }) => (
  <div
    role="status"
    aria-label={label}
    className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white px-[22px] py-[18px] shadow-[0_5px_8.5px_rgba(28,42,33,0.03)]"
  >
    {[0, 1, 2, 3].map((i) => (
      <div key={i} aria-hidden="true" className="flex items-center gap-[14px] py-[8px]">
        <Sk className="size-[40px] shrink-0 rounded-[12px]" />
        <span className="flex min-w-0 flex-1 flex-col gap-[8px]">
          <Sk className="h-[14px] w-[min(240px,60%)] rounded-[8px]" />
          <Sk className="h-[10px] w-[min(340px,85%)] rounded-[8px]" />
        </span>
        <Sk className="h-[26px] w-[72px] shrink-0 rounded-[99px]" />
      </div>
    ))}
  </div>
);

export const WardTabError = ({ title = 'We couldn’t load this', message, onRetry }) => (
  <ParentStateCard
    size="compact"
    role="alert"
    title={title}
    actions={onRetry ? <ParentButton onClick={onRetry}>Try again</ParentButton> : null}
  >
    {message || 'Check your internet and try again.'}
  </ParentStateCard>
);
