import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import DashboardPageBackground from '../sections/dashboard/DashboardPageBackground.jsx';
import { debug } from '../../utils/debug.js';

const log = debug('RecruitersOnlyNotice');

const SECONDS = 5;

/*
 * D07 (Figma 10068:41190): a talent who opens a recruiter page sees why before being moved to their own dashboard: a "403 ·
 * Recruiters only" pill, the heading, one line of copy, "Go to my dashboard" and a 5 second countdown. The wait is real: the
 * redirect happens when it ends or the button is pressed. `home` is the signed-in account's own home.
 */
const RecruitersOnlyNotice = ({ home }) => {
  const [left, setLeft] = useState(SECONDS);
  const [go, setGo] = useState(false);
  useEffect(() => {
    log('mount', { home });
    const id = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(id);
  }, [home]);
  useEffect(() => {
    if (left === 0) setGo(true);
  }, [left]);
  if (go) return <Navigate to={home} replace />;
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-10">
      <DashboardPageBackground variant="recruiter" />
      <section
        aria-labelledby="recruiters-only-title"
        className="relative flex w-full max-w-[520px] flex-col items-center gap-[20px] rounded-[24px] bg-white px-[clamp(20px,5vw,56px)] py-[clamp(28px,5vw,48px)] text-center shadow-[0_24px_64px_rgba(28,42,33,0.12)]"
      >
        <span
          aria-hidden="true"
          className="flex size-[48px] items-center justify-center rounded-[12px] bg-[#fbf1e0] text-[#463409]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="10" width="16" height="11" rx="2.5" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <span className="-mt-[8px] rounded-full bg-[#fdf3d8] px-[12px] py-[3px] text-[12px] font-medium leading-[20px] text-[#463409]">
          403 · Recruiters only
        </span>
        <h1
          id="recruiters-only-title"
          className="m-0 font-display text-[clamp(28px,4.5vw,36px)] font-normal leading-[1.03] text-[#111]"
        >
          This dashboard is for <span className="text-[#387440]">recruiters.</span>
        </h1>
        <p className="m-0 max-w-[420px] text-[14px] leading-[24px] text-[#575755]">
          You’re signed in as a Talent, so we’re taking you to your own dashboard. Recruiting too?
          Switch roles from your profile menu.
        </p>
        <button
          type="button"
          onClick={() => setGo(true)}
          className="inline-flex h-[46px] cursor-pointer items-center gap-[8px] rounded-[10px] border-0 bg-[#387440] px-[28px] text-[14px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        >
          Go to my dashboard <span aria-hidden="true">→</span>
        </button>
        <p role="status" className="m-0 text-[12px] leading-[16px] text-[#8c8c88]">
          Redirecting in {left} {left === 1 ? 'second' : 'seconds'}…
        </p>
      </section>
    </main>
  );
};

export default RecruitersOnlyNotice;
