import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../ui/Button.jsx';
import Captions from '../../ui/Captions.jsx';
import VerificationCode from '../../ui/form/VerificationCode.jsx';
import {
  ArrowRightIcon,
  LoadingSpinner,
  ClockIcon,
  ShieldCheckIcon,
  SuccessCheckIcon,
  PhoneIcon,
  MailIcon,
  CloseIcon,
} from '../../shared/assets.jsx';
import codeIcon from '../../../assets/institution/onboarding/bulk-code-icon.svg';
import { CTA_CLASS } from './onboardingParts.jsx';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import useDialogFocus from './useDialogFocus.js';
import { verifyContactCode, sendContactCode } from '../../../services/institution.api.js';
import { getApiErrorCode, getApiErrorMessage } from '../../../services/apiErrors.js';
import { splitFullName } from '../../../services/onboardingMappers.js';

const CODE_SECONDS = 15 * 60;

// SMS codes need an SMS provider; until then only the email is verified.
const SMS_ENABLED = import.meta.env.VITE_SMS_OTP_ENABLED === 'true';

const log = debug('ContactVerificationModal');

/*
 * ContactVerificationModal: the emailed 6-digit code of the institution contact step, then "You're verified".
 * Figma: 2999:27562 (empty), 2999:28440 (wrong code), 2999:29408 (filled), 2999:30375 (verified).
 *
 * Figma verifies phone and email together. The backend emails one code and has no SMS provider yet, so only the
 * email channel shows until VITE_SMS_OTP_ENABLED is on (then an SMS / Email switch appears above the boxes).
 * Codes live 15 minutes, 5 tries each, one resend a minute (backend mixins/auth/contactVerification.mixin.js).
 *
 * Props: data (the contact form values), onClose (X, backdrop, Escape and "Change contact details").
 */

// ── helpers ───────────────────────────────────────────────────────────────

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const maskPhone = (digits) => {
  const clean = (digits || '').replace(/\D/g, '');
  if (clean.length < 2) return `+233 ${clean}`;
  const last2 = clean.slice(-2);
  const first2 = clean.length >= 2 ? clean.slice(0, 2) : clean;
  return `+233 ${first2} ••• ••${last2}`;
};

const maskEmail = (email) => {
  const [local, domain] = (email || '').split('@');
  if (!domain) return email;
  if (local.length <= 2) return `${local[0] ?? ''}•@${domain}`;
  return `${local[0]}${'•'.repeat(Math.min(4, local.length - 2))}${local[local.length - 1]}@${domain}`;
};

// ── sub-components ────────────────────────────────────────────────────────

const DataRow = ({ label, value, icon }) => (
  <div className="flex items-center justify-between py-3 max-sm:py-2 border-b border-[#e6e6e6] last:border-b-0">
    <span className="inline-flex items-center gap-2 font-sans text-[12px] max-sm:text-[13px] leading-5 text-neutral-darker">
      {icon && (
        <span className="inline-flex size-4 text-neutral-darker" aria-hidden="true">
          {icon}
        </span>
      )}
      {label}
    </span>
    <span
      className="font-sans text-[12px] max-sm:text-[13px] font-semibold leading-5 text-brand-green text-right max-w-[56%] truncate"
      title={value}
    >
      {value || <span className="font-normal text-[#babab7] italic">—</span>}
    </span>
  </div>
);

// ── main component ────────────────────────────────────────────────────────

const ContactVerificationModal = ({ data, onClose }) => {
  const dialogRef = useDialogFocus();
  log('mount', { email: data?.email, phoneNumber: data?.phoneNumber });

  const navigate = useNavigate();

  // ── stage state ──────────────────────────────────────────────────────
  const [stage, setStage] = useState('otp'); // 'otp' | 'success'
  const [activeTab, setActiveTab] = useState(SMS_ENABLED ? 'sms' : 'email'); // 'sms' | 'email'
  const [verified, setVerified] = useState({ sms: !SMS_ENABLED, email: false });
  const [error, setError] = useState('');
  const [isRejected, setIsRejected] = useState(false); // this exact code was refused
  const [isVerifying, setIsVerifying] = useState(false);
  const [code, setCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(CODE_SECONDS);
  const [attemptsLeft, setAttemptsLeft] = useState(null); // known after a wrong code
  const [resendLeft, setResendLeft] = useState(59); // 59s resend delay

  log('render', { stage, activeTab, verified, codeLength: code.length, timeLeft, resendLeft });

  // ── countdown — main OTP timer ───────────────────────────────────────
  useEffect(() => {
    if (stage !== 'otp') return;
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, stage]);

  // ── countdown — resend delay, resets on tab switch ───────────────────
  useEffect(() => {
    log('tab switched to:', activeTab, '— resetting resend + code');
    setResendLeft(59);
    setCode('');
  }, [activeTab]);

  useEffect(() => {
    if (resendLeft <= 0) return;
    const t = setTimeout(() => setResendLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendLeft]);

  // ── keyboard dismiss ─────────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        log('escape key — closing modal');
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // ── handlers ─────────────────────────────────────────────────────────
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      log('backdrop click — closing modal');
      onClose?.();
    }
  };

  const handleVerify = async () => {
    if (code.length < 6 || isVerifying) {
      log('verify attempted with incomplete code, length:', code.length);
      return;
    }
    log('verifying tab:', activeTab);
    setError('');
    if (activeTab === 'email') {
      setIsVerifying(true);
      try {
        await verifyContactCode(code);
      } catch (err) {
        const apiCode = getApiErrorCode(err);
        log.error('verify failed:', apiCode);
        setError(getApiErrorMessage(err));
        setIsRejected(apiCode === 'OTP_INVALID');
        setAttemptsLeft(err?.response?.data?.data?.attemptsRemaining ?? null);
        setIsVerifying(false);
        return;
      }
      setIsVerifying(false);
    }

    const nextVerified = { ...verified, [activeTab]: true };
    setVerified(nextVerified);
    setCode('');

    if (nextVerified.sms && nextVerified.email) {
      log('both channels verified — switching to success stage');
      setStage('success');
      return;
    }

    // Auto-switch to the still-unverified channel
    const switchTo = activeTab === 'sms' ? 'email' : 'sms';
    log('switching to tab:', switchTo);
    setActiveTab(switchTo);
  };

  const handleResend = async () => {
    if (resendLeft > 0) return;
    log('resending code for tab:', activeTab);
    setResendLeft(59);
    setCode('');
    setError('');
    try {
      await sendContactCode({ email: data?.email, firstName: splitFullName(data?.fullName).first });
      setTimeLeft(CODE_SECONDS);
      setAttemptsLeft(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleContinue = () => {
    log('continuing to activate account');
    navigate('/onboarding/institution/activate');
  };

  // ── derived display values ────────────────────────────────────────────
  const maskedPhone = maskPhone(data?.phoneNumber);
  const maskedEmail = maskEmail(data?.email);
  const currentTarget = activeTab === 'sms' ? maskedPhone : maskedEmail;
  const isCodeComplete = code.length === 6;
  const isExpired = timeLeft <= 0;

  const verifyButtonLabel = activeTab === 'sms' ? 'Verify Phone Number' : 'Verify Email & Continue';

  // ─────────────────────────────────────────────────────────────────────
  // OTP STAGE
  // ─────────────────────────────────────────────────────────────────────
  if (stage === 'otp') {
    return (
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-verify-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2a21]/70 p-4 max-sm:items-end max-sm:p-0"
        onClick={handleBackdropClick}
      >
        <div
          className="relative w-full max-w-[460px] rounded-3xl border-[3px] border-[#c1d4c4] bg-white p-9 shadow-xl max-sm:p-4 max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Close button (✕) — absolutely positioned top-right ── */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              log('close button clicked');
              onClose?.();
            }}
            className="absolute right-5 top-5 inline-flex size-[28px] items-center justify-center rounded-[20px] bg-[#ebf1ec] text-[#387440] transition-colors duration-100 hover:bg-[#d4e4d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 max-sm:right-3 max-sm:top-3 max-sm:before:absolute max-sm:before:-inset-2 max-sm:before:content-['']"
          >
            <CloseIcon />
          </button>

          {/* ── Header ── */}
          <div className="mb-6 flex flex-col items-center gap-3 text-center max-sm:mb-3 max-sm:gap-2">
            <div className="flex size-[64px] shrink-0 items-center justify-center rounded-[10px] bg-brand-green-light max-sm:size-10">
              <img src={codeIcon} alt="" aria-hidden="true" className="size-7 max-sm:size-5" />
            </div>
            {!SMS_ENABLED && (
              <span className="inline-flex h-6 items-center gap-1 rounded-[4px] bg-brand-green-light px-3 font-sans text-[12px] font-medium text-brand-green">
                <span className="inline-flex size-3 [&>svg]:size-full" aria-hidden="true">
                  <MailIcon />
                </span>
                Email
              </span>
            )}
            <div className="flex flex-col gap-1">
              <h2
                id="contact-verify-title"
                className="font-heading font-semibold text-black"
                style={{
                  fontSize: 'clamp(1.375rem, 2.2vw, 1.75rem)',
                  lineHeight: 1.2,
                  letterSpacing: '-0.24px',
                }}
              >
                Check your <span className="text-brand-green">messages.</span>
              </h2>
              <p
                className="font-sans text-[14px] leading-5 text-[#737373] max-sm:text-[13px]"
                style={{ letterSpacing: '0.1px' }}
              >
                We sent a 6-digit code to confirm your contact details.
                <span className="block text-[12px] font-semibold text-[#2a5730]">
                  {currentTarget}
                </span>
              </p>
              <button
                type="button"
                onClick={() => onClose?.()}
                className="relative self-center font-sans text-[12px] font-medium leading-5 text-brand-green underline underline-offset-2 before:absolute before:-inset-x-2 before:-inset-y-1 before:content-['']"
              >
                Change contact details
              </button>
            </div>
          </div>

          {/* ── Tab switcher ── */}
          {SMS_ENABLED && (
            <div className="mb-5 max-sm:mb-3 flex rounded-xl bg-[#f5f5f5] p-1 gap-1">
              {['sms', 'email'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    if (tab !== activeTab) {
                      log('manual tab switch to:', tab);
                      setActiveTab(tab);
                    }
                  }}
                  className={classNames(
                    'flex-1 rounded-lg py-2 text-[13px] font-medium transition-all duration-150',
                    activeTab === tab
                      ? 'bg-white shadow-sm text-content-primary'
                      : 'text-content-helper hover:text-content-primary'
                  )}
                  aria-pressed={activeTab === tab}
                >
                  {tab === 'sms' ? (
                    <span className="inline-flex items-center justify-center gap-1.5">
                      {verified.sms && (
                        <span className="inline-flex size-3.5 items-center justify-center rounded-full bg-brand-green text-white text-[9px] max-lg:text-[12px]">
                          ✓
                        </span>
                      )}
                      SMS
                    </span>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-1.5">
                      {verified.email && (
                        <span className="inline-flex size-3.5 items-center justify-center rounded-full bg-brand-green text-white text-[9px] max-lg:text-[12px]">
                          ✓
                        </span>
                      )}
                      Email
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* ── OTP boxes ── */}
          <div className="mb-5 max-sm:mb-3 flex justify-center">
            <VerificationCode
              length={6}
              boxSize={60}
              cellGap={4}
              emptyPlaceholder="-"
              value={code}
              onChange={(val) => {
                log('code updated, length:', val.length);
                setCode(val);
                setError('');
                setIsRejected(false);
              }}
              onComplete={(val) => {
                log('code complete:', val);
                setCode(val);
              }}
              autoFocus
              disabled={isExpired}
              state={error ? 'error' : undefined}
            />
          </div>

          {/* ── Timer ── */}
          <div className="mb-1 flex items-center justify-center gap-1.5">
            <ClockIcon className={isExpired ? 'text-danger' : 'text-content-helper'} />
            <span
              className={classNames(
                'font-sans text-[12px] leading-5',
                isExpired ? 'text-danger font-medium' : 'text-content-helper'
              )}
            >
              {isExpired ? (
                'Code expired'
              ) : (
                <>
                  Code expires in{' '}
                  <span className="font-semibold text-brand-green">{formatTime(timeLeft)}</span>
                </>
              )}
            </span>
          </div>

          {/* ── Resend ── */}
          <div className="mb-5 max-sm:mb-3 flex items-center justify-center gap-1 text-[12px]">
            <span className="text-content-helper">Didn&apos;t receive it?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendLeft > 0}
              className={classNames(
                "relative font-semibold transition-colors duration-100 max-sm:before:absolute max-sm:before:-inset-x-2 max-sm:before:-inset-y-3 max-sm:before:content-['']",
                resendLeft > 0
                  ? 'text-content-tertiary cursor-not-allowed'
                  : 'text-brand-green hover:underline underline-offset-2'
              )}
            >
              {resendLeft > 0 ? `Resend code (${resendLeft}s)` : 'Resend code'}
            </button>
          </div>

          {/* ── Verify CTA ── */}
          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={!isCodeComplete || isExpired || isVerifying || isRejected}
            state={isVerifying ? 'active' : undefined}
            aria-busy={isVerifying || undefined}
            leftIcon={isVerifying ? <LoadingSpinner stroke="#FEF1E7" /> : undefined}
            rightIcon={<ArrowRightIcon />}
            onClick={handleVerify}
            className={`mb-4 max-sm:mb-3 ${CTA_CLASS}`}
          >
            {isCodeComplete ? verifyButtonLabel : 'Enter all 6 digits to continue'}
          </Button>
          {error && (
            <p
              role="alert"
              data-testid="api-error"
              className="mb-3 text-center text-[13px] text-danger"
            >
              {error}
            </p>
          )}

          {attemptsLeft !== null && (
            <p className="mb-2 text-center font-sans text-[12px] leading-4 text-[#70706e]">
              {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} remaining
            </p>
          )}

          {/* ── Trust badge ── */}
          <div className="flex items-center justify-center gap-1">
            <ShieldCheckIcon className="text-brand-green" />
            <span className="text-[12px] text-[#6b6b6b]">
              Data encrypted at rest · Ghana Data Protection Act compliant
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────
  // SUCCESS STAGE
  // ─────────────────────────────────────────────────────────────────────
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2a21]/70 p-4 max-sm:items-end max-sm:p-0"
      onClick={handleBackdropClick}
    >
      <div
        className="relative w-full max-w-[440px] rounded-3xl border-[3px] border-[#c1d4c4] bg-white p-9 shadow-xl max-sm:p-4 max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Close button (✕) — absolutely positioned top-right ── */}
        <button
          type="button"
          aria-label="Close"
          onClick={() => {
            log('close button clicked');
            onClose?.();
          }}
          className="absolute right-5 top-5 inline-flex size-[28px] items-center justify-center rounded-[20px] bg-[#ebf1ec] text-[#387440] transition-colors duration-100 hover:bg-[#d4e4d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 max-sm:right-3 max-sm:top-3 max-sm:before:absolute max-sm:before:-inset-2 max-sm:before:content-['']"
        >
          <CloseIcon />
        </button>

        {/* ── Header ── */}
        <div className="mb-6 flex flex-col items-center gap-4 text-center max-sm:mb-3 max-sm:gap-2">
          <div className="flex size-[64px] shrink-0 items-center justify-center rounded-[10px] bg-[#e1eae2] max-sm:size-10">
            <SuccessCheckIcon />
          </div>
          <Captions
            variant="step"
            labelClassName=""
            className="w-fit max-sm:px-2.5 max-sm:py-0.5"
            items={[{ label: 'Contact verified' }]}
          />
          <div className="flex flex-col gap-1">
            <h2
              id="contact-success-title"
              className="font-heading font-semibold text-black"
              style={{
                fontSize: 'clamp(1.375rem, 2.2vw, 2rem)',
                lineHeight: 1.2,
                letterSpacing: '-0.28px',
              }}
            >
              You’re <span className="text-brand-green">Verified</span>
            </h2>
            <p
              className="font-sans text-[12px] leading-5 text-[#6b6b6b] max-sm:text-[13px]"
              style={{ letterSpacing: '0.1px' }}
            >
              {/* Docs (GTH_Onboarding_v1.3_POST_REVIEW_1.md, contact verification): OTP goes by SMS and/or email; this build verifies email only while SMS_ENABLED is off. */}
              {SMS_ENABLED
                ? 'Both your phone and email are confirmed. Here’s what we stored.'
                : 'Your email has been confirmed. Here’s what we verified.'}
            </p>
          </div>
        </div>

        {/* ── Summary table ── */}
        <div className="mb-4 rounded-2xl bg-[#EBF1EC]/30 border border-[#c1d4c4] p-4 max-sm:mb-3 max-sm:rounded-xl max-sm:px-3 max-sm:py-1">
          {SMS_ENABLED && <DataRow icon={<PhoneIcon />} label="Phone" value={maskedPhone} />}
          <DataRow icon={<MailIcon />} label="Email" value={maskedEmail} />
        </div>

        {/* Divider */}
        <div className="w-full h-[3px] mb-4 max-sm:mb-3 bg-brand-green-light" />

        {/* ── Continue CTA ── */}
        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={handleContinue}
          rightIcon={<ArrowRightIcon />}
          className="w-full"
        >
          Continue to Activate Account
        </Button>

        <div className="flex items-center justify-center mt-3.5 max-sm:mt-2.5 gap-1">
          <ShieldCheckIcon className="text-brand-green" />
          <span className="text-[12px] text-[#6b6b6b]">
            Data encrypted at rest · Ghana Data Protection Act compliant
          </span>
        </div>
      </div>
    </div>
  );
};

export default ContactVerificationModal;
