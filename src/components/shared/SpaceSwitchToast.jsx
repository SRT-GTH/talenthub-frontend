import { useEffect } from 'react';
import { clearSpaceError, useSpaces } from '../../services/spaces.api.js';

/*
 * SpaceSwitchToast — the message after a "Switch space" that did not work (services/spaces.api.js). One copy, mounted once in App:
 * the person stays on the page they were on, nothing was changed, and this says so in plain words. It closes itself after 10 s.
 * role="alert" so a screen reader reads it when it appears.
 */
const SpaceSwitchToast = () => {
  const { error } = useSpaces({ live: false });
  useEffect(() => {
    if (!error) return undefined;
    const t = window.setTimeout(clearSpaceError, 10_000);
    return () => window.clearTimeout(t);
  }, [error]);
  if (!error) return null;
  return (
    <div
      role="alert"
      className="fixed top-[16px] left-1/2 z-[1000] flex w-[min(560px,calc(100vw-32px))] -translate-x-1/2 items-start gap-[12px] rounded-[14px] border border-solid border-[#e9c3bd] bg-white px-[16px] py-[12px] font-sans text-[14px] leading-[20px] text-[#1c2a21] shadow-[0_2px_8px_rgba(28,42,33,0.12)]"
    >
      <p className="m-0 min-w-0 flex-1">
        <strong className="font-semibold">Could not switch space.</strong> {error}
      </p>
      <button
        type="button"
        onClick={clearSpaceError}
        className="shrink-0 cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#387440] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
      >
        Close
      </button>
    </div>
  );
};

export default SpaceSwitchToast;
