import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ParentNoAccountDone from './ParentNoAccountDone.jsx';
import ParentOptOutModal from './ParentOptOutModal.jsx';
import { getInvite, useWardDisplay } from '../../../services/parentInvite.api.js';
import { ArrowRightIcon } from '../../shared/assets.jsx';
import ClampText from '../../ui/ClampText.jsx';
import TagRow from '../../ui/TagRow.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import { showSample } from '../../../utils/sampleMode.js';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentSuccessSection');

/*
 * ParentSuccessSection — final step ("Done") of the parent sign-up wizard.
 * Figma main frame: 2952:96777 (left content 2952:96779). FULL registration
 * complete screen: success badge, "Your parent account is activated", audit-
 * event chips, confirmed ward card, "what you can do now" next-steps, opt-out
 * escape hatch, and the amber "Go to Parent Dashboard" CTA.
 *
 * The simple gold right panel (trophy + stat cards) is provided by
 * ParentOnboardingLayout via ParentLoginRightPanel variant="simple".
 *
 * Route: /onboarding/parent-done
 */

// ── hand-crafted glyphs (bounding box + stroke colour only) ─────────────────
const Check = ({ size = 16, color = '#ffffff', stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M5 12.5l4.5 4.5L19 7"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PersonMini = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
    <circle cx="5" cy="3.2" r="1.8" stroke="currentColor" strokeWidth="1" />
    <path
      d="M1.8 8.6c0-1.8 1.4-3 3.2-3s3.2 1.2 3.2 3"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

const EyeGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M1 7s2.2-3.6 6-3.6S13 7 13 7s-2.2 3.6-6 3.6S1 7 1 7Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <circle cx="7" cy="7" r="1.8" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

const FlagGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M3 1v12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <path
      d="M3 2h7l-1.5 2.5L10 7H3V2Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

const PinGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M7 13s4.5-4 4.5-7.5A4.5 4.5 0 0 0 7 1a4.5 4.5 0 0 0-4.5 4.5C2.5 9 7 13 7 13Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <circle cx="7" cy="5.5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

const UndoGlyph = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M2.5 4.5H7a3 3 0 1 1 0 6H4.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 2 2 4.5 4.5 6.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ── audit-event chip — Figma 2952:96790 / 96794 ─────────────────────────────
const AuditChip = ({ label }) => (
  <span
    className="flex items-center gap-[8px] rounded-full border px-[12px] py-[6px]"
    style={{ backgroundColor: '#ebf1ec', borderColor: '#c1d4c4' }}
  >
    <span style={{ color: '#2a5730' }}>
      <Check size={11} color="#2a5730" stroke={2.4} />
    </span>
    <span
      className="font-sans font-bold"
      style={{ fontSize: 'var(--fs-11)', color: '#2a5730', lineHeight: 'normal' }}
    >
      {label}
    </span>
  </span>
);

// ── next-step card — Figma 2952:96815 / 96822 / 96828 ───────────────────────
const NextStepCard = ({ icon, iconBg, iconShadow, iconColor, title, desc, dimmed = false }) => (
  <div
    className="flex w-full items-start gap-[12px] rounded-[10px] px-[16px] py-[13px] max-md:gap-2.5 max-md:px-3 max-md:py-2.5"
    style={{ backgroundColor: '#f8f8f4', opacity: dimmed ? 0.6 : 1 }}
  >
    <span
      className="flex size-[32px] shrink-0 items-center justify-center rounded-[6px] max-md:size-7 [&>svg]:size-[14px]"
      style={{ backgroundColor: iconBg, boxShadow: `0px 2px 0px ${iconShadow}`, color: iconColor }}
    >
      {icon}
    </span>
    <div className="flex min-w-0 flex-col gap-[3px]">
      <p
        className="font-sans font-bold"
        style={{ fontSize: 13, color: '#111', lineHeight: 'normal' }}
      >
        {title}
      </p>
      <ClampText
        lines={2}
        className="font-sans text-[length:var(--fs-11)] leading-[15.95px] text-[#70706e]"
        buttonClassName="text-[12px] font-semibold text-[#b48617]"
      >
        {desc}
      </ClampText>
    </div>
  </div>
);

const SAMPLE_WARD = {
  firstName: 'Kofi',
  possessive: "Kofi's",
  fullName: 'Kofi Mensah',
  facts: ['Age 16', '🇬🇭 Ghanaian', 'Achimota'],
};

// ── Main component ──────────────────────────────────────────────────────────

const ParentSuccessSection = () => {
  log('mount');
  const navigate = useNavigate();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const live = useWardDisplay();
  const [optOutOpen, setOptOutOpen] = useState(false);
  // Invited flow: the real ward, with only what the notice link tells us. Self-serve: no ward is linked yet, so none is
  // named; the Figma sample shows on sample pages only (ADR-15).
  const invited = Boolean(state?.invited || getInvite()?.invite);
  const ward = invited
    ? { ...live, facts: live.school === '—' ? [] : [live.school] }
    : showSample()
      ? SAMPLE_WARD
      : null;
  const first = ward?.firstName ?? 'your ward';
  const whose = ward?.possessive ?? "your ward's";
  // Invited flow: signed in only when the parent used the email the notice went to.
  // Self-serve flow: /auth/register returns no session, so the parent always logs in next.
  const needsLogin = state?.loggedIn === false;
  // The parent log-in, with the new email filled in; `next` carries on to where the button pointed.
  const parentLogin = (next) =>
    `/onboarding/parent-login?${new URLSearchParams({
      ...(state?.email ? { email: state.email } : {}),
      ...(next ? { next } : {}),
    })}`;

  const handleDashboard = () => {
    log('primary CTA clicked', { needsLogin });
    // A parent account's home is the parent dashboard (services/auth.api.js sends parents to /parent).
    navigate(needsLogin ? parentLogin() : '/parent');
  };

  // No account was created (the parent opted out with the link and stopped there; `?state=no-account` for the design).
  const noAccount = Boolean(state?.noAccount) || searchParams.get('state') === 'no-account';

  const handleOptOut = (e) => {
    e.preventDefault();
    log('opt-out instead clicked', { invited });
    if (invited) setOptOutOpen(true);
    // Self-serve flow: the account now exists, so opting a ward out happens from My wards
    // (each ward page has Opt out). ⚠️ ASSUMPTION: no screen is drawn for this hand-off.
    else navigate(needsLogin ? parentLogin('/parent/wards') : '/parent/wards');
  };

  if (noAccount) return <ParentNoAccountDone optedOut={Boolean(state?.optedOut)} />;

  return (
    <div className="flex flex-1 items-start justify-center overflow-y-auto max-md:overflow-visible px-6 py-12 md:py-16 max-md:px-4 max-md:py-4">
      <div className="flex w-full max-w-[720px] flex-col gap-5 max-md:gap-3">
        {/* ── Header block (centered) ── */}
        <div className="flex flex-col items-center gap-[14px] text-center max-md:gap-2">
          {/* Success icon — Figma 2952:96782 */}
          <span
            className="flex size-[80px] items-center justify-center rounded-full max-md:my-1.5 max-md:size-12 max-md:shadow-[0_0_0_5px_#faf4e8,0_0_0_6px_#eedeb8,0_2px_0_0_#967014]! [&>svg]:max-md:size-6"
            style={{
              backgroundColor: '#c8951a',
              boxShadow: '0 0 0 12px #faf4e8, 0 0 0 16px #eedeb8, 0 3px 0 0 #967014',
            }}
          >
            <Check size={36} color="#ffffff" stroke={2.4} />
          </span>

          {/* Caption — Figma 2952:96786 */}
          <span
            className="mt-[6px] font-sans font-bold uppercase max-md:mt-0"
            style={{ fontSize: 'var(--fs-10)', color: '#c8951a', letterSpacing: '1.3px' }}
          >
            Registration complete
          </span>

          {/* Headline — Figma 2952:96787 */}
          <h1
            className="font-heading font-semibold max-md:text-[24px]! max-md:leading-tight! max-md:tracking-[-0.5px]!"
            style={{
              fontSize: 'clamp(2rem, 3.4vw, 2.75rem)',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              color: '#111',
            }}
          >
            Your parent account
            <br />
            is <span style={{ color: '#967014' }}>activated.</span>
          </h1>

          {/* Subtitle — Figma 2952:96788 */}
          <p
            className="max-w-[420px] font-sans max-md:text-[14px]!"
            style={{ fontSize: 13, color: '#70706e', lineHeight: '22.1px' }}
          >
            {ward
              ? `You're now connected to ${ward.possessive} journey on Ghana Talent Hub. You can review their profile, flag anything that needs correcting, and opt-out at any time.`
              : 'Log in and link your ward to review their profile, flag anything that needs correcting, and opt-out at any time.'}
          </p>

          {/* Audit chips — Figma 2952:96789 */}
          <div className="w-full min-w-0">
            <TagRow
              className="items-center justify-center"
              items={['PARENT_ACCOUNT_CREATED', ...(ward ? ['WARD_AUTO_LINKED'] : [])]}
              renderItem={(label) => <AuditChip key={label} label={label} />}
            />
          </div>
        </div>

        {/* ── Ward confirmed card — Figma 2952:96798 ── */}
        {ward && (
          <div
            className="flex w-full items-center justify-between rounded-[16px] border-2 bg-white px-[20px] py-[20px] max-md:gap-3 max-md:rounded-none max-md:border-x-0 max-md:border-y max-md:bg-transparent max-md:px-0 max-md:py-2.5 max-md:shadow-none!"
            style={{
              borderColor: '#c1d4c4',
              boxShadow: '0px 3px 0px 0px #c1d4c4, 0px 8px 24px 0px rgba(56,116,64,0.07)',
            }}
          >
            <div className="flex min-w-0 items-center gap-[14px] max-md:gap-3">
              {/* Green avatar badge */}
              <span
                className="flex size-[52px] shrink-0 items-center justify-center rounded-[26px] max-md:size-10 max-md:shadow-none!"
                style={{ backgroundColor: '#387440', boxShadow: '0px 3px 0px #2a5730' }}
              >
                <Check size={24} color="#ffffff" stroke={2.4} />
              </span>
              <div className="flex flex-col gap-[3px]">
                <p
                  className="font-sans font-bold"
                  style={{ fontSize: 16, color: '#111', lineHeight: 'normal' }}
                >
                  <span data-testid="done-ward-name">{ward.fullName}</span>
                </p>
                <div
                  className="flex flex-wrap items-center gap-x-[6px] gap-y-0.5"
                  style={{ color: '#70706e' }}
                >
                  {ward.facts.length > 0 && <PersonMini />}
                  {ward.facts.map((fact) => (
                    <span
                      key={fact}
                      className="font-sans font-semibold"
                      style={{ fontSize: 'var(--fs-11)', lineHeight: 'normal' }}
                    >
                      {fact}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            {/* Linked badge */}
            <span
              className="flex shrink-0 items-center gap-[6px] rounded-full px-[12px] py-[6px] max-md:px-2.5 max-md:py-1 max-md:shadow-none!"
              style={{ backgroundColor: '#387440', boxShadow: '0px 3px 0px #2a5730' }}
            >
              <Check size={11} color="#ffffff" stroke={2.6} />
              <span
                className="font-sans font-bold text-white"
                style={{ fontSize: 'var(--fs-11)', lineHeight: 'normal' }}
              >
                Linked
              </span>
            </span>
          </div>
        )}

        {/* ── Next steps — Figma 2952:96814 ── */}
        <span
          className="font-sans font-bold uppercase"
          style={{ fontSize: 'var(--fs-11)', color: '#babab7', letterSpacing: '0.7px' }}
        >
          What you can do now
        </span>

        <div className="flex flex-col gap-[8px] max-md:gap-2">
          <NextStepCard
            icon={<EyeGlyph />}
            iconBg="#faf4e8"
            iconShadow="#eedeb8"
            iconColor="#c8951a"
            title={`Review ${whose} profile`}
            desc={`See everything ${first} has shared on the platform — assessments, profile info, and activity.`}
          />
          <NextStepCard
            icon={<FlagGlyph />}
            iconBg="#ebf1ec"
            iconShadow="#c1d4c4"
            iconColor="#387440"
            title="Flag something for correction"
            desc={`If anything on ${whose} profile looks wrong, you can flag it. ${ward ? first : 'They'} will be notified to review and correct it.`}
          />
          <NextStepCard
            icon={<PinGlyph />}
            iconBg="#c6c6c3"
            iconShadow="#babab7"
            iconColor="#ffffff"
            title="Opt-out location"
            desc={`If you ever want to remove ${whose} access, go to Dashboard → Settings → Opt-out Ward.`}
            dimmed
          />
        </div>

        {/* ── Opt-out escape hatch — Figma 2952:96835 ── */}
        <div className="flex flex-wrap items-center justify-center gap-[8px]">
          <span style={{ color: '#70706e' }}>
            <UndoGlyph />
          </span>
          <span
            className="font-sans"
            style={{ fontSize: 12, color: '#70706e', lineHeight: 'normal' }}
          >
            Changed your mind?
          </span>
          <a
            href="#"
            onClick={handleOptOut}
            className="relative font-sans font-bold max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-3 max-md:before:content-['']"
            style={{
              fontSize: 12,
              color: '#c0392b',
              borderBottom: '1px solid rgba(192,57,43,0.25)',
            }}
          >
            Opt-out {first} instead
          </a>
        </div>

        {/* ── Primary CTA — Figma 2952:96842 (amber) ── */}
        <StickyActionBar bleed={16}>
          <button
            type="button"
            onClick={handleDashboard}
            className="flex w-full items-center justify-center gap-[8px] rounded-[10px] border-2 px-[40px] py-[16px] text-white transition-transform active:translate-y-[2px]"
            style={{
              backgroundColor: '#c8951a',
              borderColor: '#967014',
              boxShadow: '0px 3px 0px #967014',
            }}
          >
            <span
              className="font-sans font-bold max-md:text-[14px]!"
              style={{ fontSize: 15, lineHeight: 'normal' }}
            >
              {needsLogin ? 'Log in to your account' : 'Go to Parent Dashboard'}
            </span>
            <ArrowRightIcon />
          </button>
        </StickyActionBar>
        {needsLogin && (
          <p
            className="text-center font-sans text-[12px] leading-5 text-[#70706e]"
            data-testid="done-login-note"
          >
            We&apos;ll send a code to {state?.email} to confirm it&apos;s yours.
          </p>
        )}
      </div>
      <ParentOptOutModal isOpen={optOutOpen} onClose={() => setOptOutOpen(false)} />
    </div>
  );
};

export default ParentSuccessSection;
