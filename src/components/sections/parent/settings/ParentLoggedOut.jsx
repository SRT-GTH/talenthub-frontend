import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useScopedRoundedFont from '../../../../hooks/useScopedRoundedFont.js';
import { debug } from '../../../../utils/debug.js';
import logo from '../../../../assets/engagement/GTHLogo 1.svg';
import SettingsResult from './SettingsResult.jsx';

const log = debug('ParentLoggedOut');

// The page names of the parent navigation: fixed labels, nothing about the person who was signed in.
const NAV = [
  'Home',
  'My wards',
  'To review',
  'Evaluate',
  'Ward wallets',
  'Notifications',
  'Settings',
];

/*
 * ParentLoggedOut — PS-06b "You’re logged out" (Figma 10056:157278) after a real log out (ADR-08). Like the frame, the card stands
 * inside the parent chrome with the sidebar dimmed, but the chrome here is an empty shell: the session has ended, so no name, ward,
 * count or account detail stays on screen (the card does not name the person either). Only the fixed navigation labels are drawn,
 * inert and dimmed. Props: onLogIn.
 */
const ParentLoggedOut = ({ onLogIn }) => {
  useScopedRoundedFont('data-parent-ui');
  useEffect(() => {
    log('mount');
  }, []);
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[#f8f8f4]">
      <header className="flex h-[88px] shrink-0 items-center gap-[24px] border-b border-solid border-[#e7e7e7] bg-white px-[clamp(16px,3.24vw,56px)] shadow-[0_1px_1px_rgba(27,36,44,0.12)]">
        <Link
          to="/"
          aria-label="Ghana Talent Hub home"
          className="inline-flex shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        >
          <img
            src={logo}
            alt="Ghana Talent Hub"
            className="h-[66px] w-[71px] shrink-0 object-cover"
          />
        </Link>
      </header>
      <div className="flex min-h-0 w-full flex-1">
        <nav
          aria-hidden="true"
          className="pointer-events-none flex w-[291px] shrink-0 flex-col gap-[8px] p-[16px] opacity-35 max-lg:hidden"
        >
          {NAV.map((label) => (
            <span
              key={label}
              className="rounded-[12px] px-[16px] py-[12px] font-sans text-[16px] text-[#1c2a21]"
            >
              {label}
            </span>
          ))}
        </nav>
        <main className="min-w-0 flex-1 px-[clamp(16px,3.24vw,56px)] py-[32px]">
          <SettingsResult kind="logged-out" onLogIn={onLogIn} />
        </main>
      </div>
    </div>
  );
};

export default ParentLoggedOut;
