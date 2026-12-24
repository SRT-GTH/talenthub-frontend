import { Link, useLocation } from 'react-router-dom';
import { twoStepPath } from '../../../services/mfa.api.js';
import { TWO_STEP_AREA } from './useAdminData.js';

/*
 * AdminLoadNotice — inline notice for a loading / failed / restricted (403) admin section; renders children once loaded.
 * Round 2 (staff console, SS-08, AD18-02): status TWO_STEP_AREA (useAdminData) means this staff session didn't sign in
 * with 2-step and the area is one of the sensitive ones: a "Set up 2-step verification to use this" card with Set up now.
 */

/** "Set up 2-step verification to use this" (Set up now returns here afterwards). */
export const TwoStepAreaCard = ({ message }) => {
  const { pathname, search } = useLocation();
  return (
    <div
      role="alert"
      className="flex flex-col gap-[10px] rounded-[20px] border border-solid border-[#eedeb8] bg-[#faf4e8] px-[18px] py-[16px] font-sans text-[#1c2a21]"
    >
      <p className="m-0 text-[16px] leading-[22px] font-semibold">
        Set up 2-step verification to use this
      </p>
      <p className="m-0 text-[14px] leading-[20px] text-[#463409]">
        {message && !/^Set up 2-step verification to use this\.?/.test(message)
          ? message
          : 'This part of the staff console needs a sign-in with 2-step verification. It takes about two minutes.'}
      </p>
      <Link
        to={twoStepPath({ required: true, next: `${pathname}${search}` })}
        className="inline-flex min-h-[44px] w-fit items-center rounded-[10px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[18px] font-sans text-[14px] font-semibold text-white no-underline shadow-[0_4px_0_#2a5730] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
      >
        Set up now
      </Link>
    </div>
  );
};

/** Inline notice for a load error or an empty / restricted section. */
const AdminLoadNotice = ({ loading, error, status, onRetry, children }) => {
  const { pathname, search } = useLocation();
  if (loading) {
    return (
      <p
        role="status"
        className="m-0 rounded-[20px] border border-solid border-[#e1eae2] bg-white px-[18px] py-[16px] font-sans text-[14px] text-[#737373]"
      >
        Loading…
      </p>
    );
  }
  if (error && status === TWO_STEP_AREA) return <TwoStepAreaCard message={error} />;
  if (error) {
    // The backend answers 403 TWO_STEP_REQUIRED_FOR_AREA for staff who haven't set up 2-step yet (Settings, Staff, Audit log): not a role problem.
    const needsTwoStep = status === 403 && /2-step/i.test(String(error));
    const restricted = status === 403 && !needsTwoStep;
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-[12px] rounded-[20px] border border-solid border-[#eedeb8] bg-[#faf4e8] px-[18px] py-[14px] font-sans text-[14px] leading-[20px] text-[#1c2a21]"
      >
        <span className="flex-1">
          {needsTwoStep ? (
            <strong className="font-semibold">2-step verification needed. </strong>
          ) : null}
          {restricted ? 'Your role can’t see this. ' : 'Couldn’t load this. '}
          <span className="text-[#737373]">{error}</span>
        </span>
        {needsTwoStep ? (
          <Link
            to={twoStepPath({ required: true, next: `${pathname}${search}` })}
            className="cursor-pointer rounded-full border border-solid border-[#1c2a21] bg-white px-[14px] py-[6px] font-sans text-[13px] font-semibold text-[#1c2a21] no-underline"
          >
            Set up 2-step
          </Link>
        ) : null}
        {!restricted && !needsTwoStep && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-full border border-solid border-[#1c2a21] bg-white px-[14px] py-[6px] font-sans text-[13px] font-semibold text-[#1c2a21]"
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }
  return children ?? null;
};

export default AdminLoadNotice;
