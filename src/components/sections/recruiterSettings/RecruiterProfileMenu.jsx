import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import { showSample } from '../../../utils/sampleMode.js';
import { useRecruiterShell } from '../../../hooks/useRecruiterShell.js';
import {
  ProfileMenuAccessibilityIcon,
  ProfileMenuBookmarkIcon,
  ProfileMenuEyeIcon,
  ProfileMenuFeedbackIcon,
  ProfileMenuGlobeIcon,
  ProfileMenuHelpIcon,
  ProfileMenuInviteIcon,
  ProfileMenuSettingsIcon,
  ProfileMenuSuitcaseIcon,
  ProfileMenuUserIcon,
} from '../../shared/assets.jsx';
import { Divider, MenuItem } from '../talentSettings/ProfileMenu.jsx';
import avatarPortrait from '../../../assets/talent-settings/menu/kofi-avatar-portrait.svg';
import { LogoutIcon, VerifyBadgeIcon } from './security/SettingsIcons.jsx';
import { MENU_ACCOUNT } from './security/securityData.js';
import PrivacyPolicyModal from '../../shared/PrivacyPolicyModal.jsx';
import TermsModal from '../../shared/TermsModal.jsx';

const log = debug('RecruiterProfileMenu');

/*
 * RecruiterProfileMenu - SR-14 "Profile menu · open (recruiter, no mode switch)" (Figma 10161:82623, menu 10161:82917 "GTH · Profile menu", 340 wide): the top-bar profile chip's menu, `?menu=open` on any Settings tab,
 * rendered into `DashboardTopNav` through `panels.profileMenu` (absolute under the chip, right edge on the nav's gutter). It reuses the talent `ProfileMenu` rows (`MenuItem`, `Divider`: 44px rows, r12, green hover) with the recruiter copy:
 * header (avatar, "Kwame Asante" + Verified, email, "Profile 100%" bar + "Top Recruiter"), View my recruiter profile, Preview as talent, View applicants 4, Saved talents 3 | Settings, Accessibility, Language English (GH) | Help and support,
 * Send feedback, Invite a friend | Log out | Privacy, Terms, "Keyboard: ↑ ↓ to move, Esc to close". There is no mode switch.
 * Round 2 (WP-R2-08): the drawn "Top Recruiter" tier and "+50pts" invite reward are gone (recruiters have no gamification).
 * Rows: Settings / Accessibility / Language switch the Settings tab; Help and support = ?help=page, Send feedback = ?modal=feedback, Invite a friend = ?modal=invite (built by the help / dialogs builder); Log out = ?modal=logout.
 * ⚠️ ASSUMPTIONS (no destination is drawn): View my recruiter profile -> Settings > Account; Privacy / Terms open the shared PrivacyPolicyModal / TermsModal (as the landing footer); Preview as talent only closes the menu (no recruiter profile page exists); View applicants -> /recruiter/application-pipeline; Saved talents -> /recruiter/talent-search.
 * Esc and an outside click close it; ArrowUp / ArrowDown / Home / End move between the rows. Props: settings (useRecruiterSettingsState()).
 * Signed in (ADR-15, GM06-02): the recruiter's own name, email, company-profile progress and applicants (the recruiter shell);
 * "Verified" only when the organisation's KYB is verified; no rank badge and no points (recruiters have no gamification,
 * PO 24 Oct). The drawn "Kwame Asante · Top Recruiter · +50pts" account is for demo and preview pages only.
 */
const kybVerified = (kyb) => Boolean(kyb && (kyb.state === 'verified' || kyb.verified));
const liveMenuAccount = (shell) => ({
  name: shell?.fullName || '',
  email: shell?.email || '',
  initials: shell?.initials || '',
  verified: kybVerified(shell?.kyb),
  strength: typeof shell?.companyCompletion === 'number' ? shell.companyCompletion : null,
  tier: null,
  applicants: typeof shell?.applicants === 'number' ? shell.applicants : null,
  savedTalents: null,
  language: null,
  inviteReward: null,
});

const RecruiterProfileMenu = ({ settings }) => {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [hot, setHot] = useState('settings');
  // Privacy / Terms open the shared legal summaries, as the landing footer does (no legal pages exist yet).
  const [legal, setLegal] = useState(null);
  const { pathname } = useLocation();
  const onSettingsPage = pathname === '/recruiter/settings';
  const shell = useRecruiterShell();
  const sample = showSample();
  const open = settings.get('menu') === 'open';
  const { update } = settings;

  useEffect(() => {
    if (open) log('mount', { tab: settings.tab });
  }, [open, settings.tab]);

  // Esc / outside click close it (the chip toggles itself, so it is excluded from the outside test); arrow keys move through the rows.
  useEffect(() => {
    if (!open) return undefined;
    const close = () => update({ menu: null }, { replace: true });
    const onKey = (event) => {
      if (event.key === 'Escape') {
        log('branch: Escape closes');
        event.preventDefault();
        close();
        return;
      }
      const items = Array.from(rootRef.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (!items.length) return;
      const index = items.indexOf(document.activeElement);
      const focusAt = (i) => items[(i + items.length) % items.length]?.focus();
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusAt(index + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusAt(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusAt(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusAt(items.length - 1);
      }
    };
    const onDown = (event) => {
      if (rootRef.current?.contains(event.target)) return;
      if (event.target.closest?.('button[aria-label^="Profile menu"]')) return;
      log('branch: outside click closes');
      close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, update]);

  const closeLegal = () => setLegal(null);
  const legalModal =
    legal === 'privacy' ? (
      <PrivacyPolicyModal ctaLabel="Got it" onAccept={closeLegal} onClose={closeLegal} />
    ) : legal === 'terms' ? (
      <TermsModal ctaLabel="Got it" onAccept={closeLegal} onClose={closeLegal} />
    ) : null;

  if (!open) return legalModal;

  const me = sample ? MENU_ACCOUNT : liveMenuAccount(shell);
  const act = (id, patch) => {
    log('action', { id, patch });
    // Off the Settings page (the menu is on every recruiter page's top bar) a Settings tab or the logout dialog opens /recruiter/settings.
    if (!onSettingsPage && (patch.tab || patch.modal === 'logout')) {
      const to = `/recruiter/settings?${new URLSearchParams(patch).toString()}`;
      log('branch: not on Settings ->', to);
      navigate(to);
      return;
    }
    update({ menu: null, ...patch });
  };
  const go = (id, to) => {
    log('navigate', { id, to });
    navigate(to);
  };
  const noDestination = (id) => {
    log('menu row without a drawn destination:', id);
    update({ menu: null });
  };
  const item = (id, props) => <MenuItem id={id} hot={hot === id} onHot={setHot} {...props} />;

  return (
    <div
      ref={rootRef}
      className="absolute top-[72px] right-[clamp(16px,3.24vw,56px)] z-[60] w-[340px] max-w-[calc(100vw-32px)] max-md:top-[52px]"
    >
      <div
        role="menu"
        aria-label="Profile menu"
        className="flex max-h-[calc(100dvh-96px)] w-full flex-col items-start gap-[4px] overflow-y-auto rounded-[20px] border border-solid border-[rgba(28,42,33,0.1)] bg-white p-[12px] leading-[1.19] shadow-[0_1px_2px_rgba(28,42,33,0.04),0_2px_8px_rgba(28,42,33,0.04)] outline-none"
      >
        <div className="flex w-full shrink-0 flex-col items-start gap-[12px] rounded-[16px] bg-[#f8f8f4] p-[12px]">
          <div className="flex w-full items-center gap-[12px]">
            <span
              aria-hidden="true"
              className="relative size-[48px] shrink-0 overflow-hidden rounded-[24px] bg-[#387440]"
            >
              {sample ? (
                <img
                  src={avatarPortrait}
                  alt=""
                  draggable="false"
                  className="absolute -bottom-[6px] left-1/2 h-[56px] w-[54px] max-w-none -translate-x-1/2 select-none"
                />
              ) : (
                <span className="flex size-full items-center justify-center font-sans text-[17px] font-semibold text-white">
                  {me.initials}
                </span>
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
              <div className="flex max-w-full items-center gap-[6px]">
                <p className="m-0 truncate font-sans text-[16px] font-semibold text-[#1c2a21]">
                  {me.name}
                </p>
                {me.verified ? (
                  <span className="flex shrink-0 items-center gap-[4px] rounded-[999px] bg-[#ebf1ec] px-[7px] py-[4px]">
                    <VerifyBadgeIcon className="size-[14px] shrink-0 text-[#2a5730]" />
                    <span className="font-sans text-[11px] font-semibold whitespace-nowrap text-[#2a5730] max-lg:text-[12px]">
                      Verified
                    </span>
                  </span>
                ) : null}
              </div>
              <p className="m-0 max-w-full truncate font-sans text-[13px] font-normal text-[#595959]">
                {me.email}
              </p>
            </div>
          </div>
          {me.strength === null ? null : (
            <div className="flex w-full items-center gap-[10px]">
              <div className="relative flex h-[8px] min-w-px flex-1 items-start overflow-clip rounded-[999px] bg-[#e7e7e7]">
                <span
                  className="absolute top-0 left-0 h-[8px] rounded-[999px] bg-[#387440]"
                  style={{ width: `${Math.min(100, me.strength)}%` }}
                />
              </div>
              <p className="m-0 shrink-0 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#387440]">
                {sample ? `Profile ${me.strength}%` : `Company profile ${me.strength}%`}
              </p>
              {me.tier ? (
                <span className="flex shrink-0 items-center rounded-[999px] border border-solid border-[rgba(28,42,33,0.12)] bg-[#387440] px-[8px] py-[3px] font-sans text-[11px] font-medium whitespace-nowrap text-[#ebf1ec] max-lg:text-[12px]">
                  {me.tier}
                </span>
              ) : null}
            </div>
          )}
        </div>

        <div className="flex w-full shrink-0 flex-col items-start gap-[6px]">
          {item('profile', {
            icon: <ProfileMenuUserIcon className="size-[20px]" />,
            label: 'View my recruiter profile',
            // ⚠️ ASSUMPTION: no recruiter profile page is drawn; Settings > Account ("Personal details: how you appear to candidates", public recruiter profile) is the closest.
            onActivate: () => act('profile', { tab: 'account' }),
          })}
          {item('preview', {
            icon: <ProfileMenuEyeIcon className="h-[19px] w-[20px]" />,
            label: 'Preview as talent',
            onActivate: () => noDestination('preview'),
          })}
          {item('applicants', {
            icon: <ProfileMenuSuitcaseIcon className="size-[20px]" />,
            label: 'View applicants',
            value: me.applicants === null ? undefined : String(me.applicants),
            onActivate: () => go('applicants', '/recruiter/application-pipeline'),
          })}
          {item('saved', {
            icon: <ProfileMenuBookmarkIcon className="size-[20px]" />,
            label: 'Saved talents',
            value: me.savedTalents === null ? undefined : String(me.savedTalents),
            onActivate: () => go('saved', '/recruiter/talent-search'),
          })}
        </div>

        <Divider />

        <div className="flex w-full shrink-0 flex-col items-start gap-[6px]">
          {item('settings', {
            icon: <ProfileMenuSettingsIcon className="size-[20px]" />,
            label: 'Settings',
            chevron: true,
            onActivate: () => act('settings', { tab: 'account' }),
          })}
          {item('accessibility', {
            icon: <ProfileMenuAccessibilityIcon className="size-[20px]" />,
            label: 'Accessibility',
            chevron: true,
            onActivate: () => act('accessibility', { tab: 'accessibility' }),
          })}
          {item('language', {
            icon: <ProfileMenuGlobeIcon className="size-[20px]" />,
            label: 'Language',
            value: me.language || undefined,
            chevron: true,
            onActivate: () => act('language', { tab: 'language' }),
          })}
        </div>

        <Divider />

        <div className="relative flex w-full shrink-0 flex-col items-start gap-[6px]">
          {item('help', {
            icon: <ProfileMenuHelpIcon className="size-[20px]" />,
            label: 'Help and support',
            onActivate: () => act('help', { help: 'page' }),
          })}
          {item('feedback', {
            icon: <ProfileMenuFeedbackIcon className="size-[20px]" />,
            label: 'Send feedback',
            onActivate: () => act('feedback', { modal: 'feedback' }),
          })}
          {item('invite', {
            icon: <ProfileMenuInviteIcon className="size-[20px]" />,
            label: 'Invite a friend',
            onActivate: () => act('invite', { modal: 'invite-friend' }),
          })}
          {me.inviteReward ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[103.5px] right-[13px] flex items-center rounded-[999px] border border-solid border-[rgba(28,42,33,0.12)] bg-[#387440] px-[8px] py-[3px] font-sans text-[11px] font-medium whitespace-nowrap text-[#ebf1ec] max-lg:text-[12px]"
            >
              {me.inviteReward}
            </span>
          ) : null}
        </div>

        <Divider />

        <div className="flex w-full shrink-0 flex-col items-start">
          {item('logout', {
            icon: <LogoutIcon className="size-[20px] text-[#c0392b]" />,
            label: 'Log out',
            danger: true,
            onActivate: () => act('logout', { modal: 'logout' }),
          })}
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center gap-x-[12px] gap-y-[4px] px-[12px] pt-[6px] pb-[4px] font-sans text-[12px] text-[#595959]">
          <button
            type="button"
            onClick={() => {
              log('open legal summary:', 'privacy');
              setLegal('privacy');
              update({ menu: null });
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-medium max-lg:min-h-[24px] text-[#595959] underline decoration-solid underline-offset-[from-font] outline-none focus-visible:outline-2 focus-visible:outline-[#1c2a21]"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => {
              log('open legal summary:', 'terms');
              setLegal('terms');
              update({ menu: null });
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-medium max-lg:min-h-[24px] text-[#595959] underline decoration-solid underline-offset-[from-font] outline-none focus-visible:outline-2 focus-visible:outline-[#1c2a21]"
          >
            Terms
          </button>
          <span className="ml-auto font-normal whitespace-nowrap">
            Keyboard: ↑ ↓ to move, Esc to close
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecruiterProfileMenu;
