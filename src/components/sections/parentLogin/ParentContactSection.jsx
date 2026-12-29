import { useState, useEffect, useCallback, useRef } from 'react';
import Captions from '../../ui/Captions.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import WavyDivider from '../../shared/WavyDivider.jsx';
import codeSentIcon from '../../../assets/parent/contact-code-sent.svg';
import { debug } from '../../../utils/debug.js';
import { AlertDiamondIcon } from '../talentAuth/talentIcons.jsx';
import PhoneInput from '../../ui/form/PhoneInput.jsx';
import TextInput from '../../ui/form/TextInput.jsx';
import VerificationCode from '../../ui/form/VerificationCode.jsx';
import { LoadingSpinner } from '../../shared/assets.jsx';
import { useParentDialogA11y } from './useParentDialogA11y.js';
import ApiErrorNote from '../../shared/ApiErrorNote.jsx';
import { getApiErrorCode, getApiErrorMessage } from '../../../services/apiErrors.js';
import {
  getSignupDraft,
  saveSignupDraft,
  sendContactCode,
  verifyContactCode,
  contactNeedsSmsCode,
} from '../../../services/parentSignup.api.js';

const log = debug('ParentContactSection');

/*
 * ParentContactSection — Step 3 of 8 in the parent sign-up wizard.
 * Figma main frame: 2938:19867. Left content column only.
 *
 * Flow:
 *   1. User fills phone + email → "Send Verification Code" button activates
 *   2. Button click → OtpModal (6-digit code, expiry timer, resend cooldown)
 *   3. Enter correct code → SuccessModal ("You're Verified")
 *   4. "Continue To Security" → /onboarding/parent-security (Step 4)
 */

// ── Icons ──────────────────────────────────────────────────────────────────

/* Email field left icon — 18×14, inherits currentColor */
const MailIcon = () => (
  <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.56424 2.35337L9 6.63457L16.4358 2.35337C16.27 1.85744 15.8017 1.5 15.25 1.5H2.75C2.19828 1.5 1.73005 1.85744 1.56424 2.35337ZM16.5 4.04725L9.37422 8.14997C9.14257 8.28334 8.85743 8.28334 8.62578 8.14997L1.5 4.04725V11.25C1.5 11.9404 2.05964 12.5 2.75 12.5H15.25C15.9404 12.5 16.5 11.9404 16.5 11.25V4.04725ZM0 2.75C0 1.23122 1.23122 0 2.75 0H15.25C16.7688 0 18 1.23122 18 2.75V11.25C18 12.7688 16.7688 14 15.25 14H2.75C1.23122 14 0 12.7688 0 11.25V2.75Z"
      fill="currentColor"
    />
  </svg>
);

/* Close × — 8×8, inherits currentColor. Figma: 2938:27930. */
const CloseIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0.175736 0.175736C0.410051-0.0585786 0.78995-0.0585786 1.02426 0.175736L4 3.15147L6.97574 0.175736C7.21005-0.0585786 7.58995-0.0585786 7.82426 0.175736C8.05858 0.410051 8.05858 0.78995 7.82426 1.02426L4.84853 4L7.82426 6.97574C8.05858 7.21005 8.05858 7.58995 7.82426 7.82426C7.58995 8.05858 7.21005 8.05858 6.97574 7.82426L4 4.84853L1.02426 7.82426C0.78995 8.05858 0.410051 8.05858 0.175736 7.82426C-0.0585786 7.58995-0.0585786 7.21005 0.175736 6.97574L3.15147 4L0.175736 1.02426C-0.0585786 0.78995-0.0585786 0.410051 0.175736 0.175736Z"
      fill="currentColor"
    />
  </svg>
);

/* Arrow right — 20×20, inherits currentColor */
const ArrowRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.2929 4.29289C10.6834 3.90237 11.3166 3.90237 11.7071 4.29289L16.7071 9.29289C17.0976 9.68342 17.0976 10.3166 16.7071 10.7071L11.7071 15.7071C11.3166 16.0976 10.6834 16.0976 10.2929 15.7071C9.90237 15.3166 9.90237 14.6834 10.2929 14.2929L13.5858 11H4C3.44772 11 3 10.5523 3 10C3 9.44772 3.44772 9 4 9H13.5858L10.2929 5.70711C9.90237 5.31658 9.90237 4.68342 10.2929 4.29289Z"
      fill="currentColor"
    />
  </svg>
);

/*
 * OtpHeaderIcon — document with horizontal lines + checkmark badge at bottom-right.
 * 28×28, amber #b48617. Sits on bg-[#faf4e8] rounded-[10px] at top of OTP modal.
 * Figma: 2938:27933 (container), icon hand-crafted from visual reference.
 */
/*
 * EnvelopeSmIcon — 12×9 envelope, amber #b48617.
 * Used in both SMS pill and Email pill. Figma: 2938:27941, 2938:27948.
 */
const EnvelopeSmIcon = () => (
  <svg width="12" height="9" viewBox="0 0 14 11" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.3 1.65 7 4.75l5.7-3.1A1.25 1.25 0 0 0 11.75.75H2.25C1.79.75 1.38 1.14 1.3 1.65Zm12.2 1.32L7.3 6.07a.68.68 0 0 1-.6 0L.5 2.97V9c0 .69.56 1.25 1.25 1.25h10.5C12.94 10.25 13.5 9.69 13.5 9V2.97Z"
      fill="#b48617"
    />
  </svg>
);

/*
 * ClockSmIcon — 12×12 clock, grey #70706e.
 * Used in timer row. Figma: 2938:27975 area.
 */
const ClockSmIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <circle cx="6" cy="6" r="5" stroke="#70706e" strokeWidth="1.2" />
    <path
      d="M6 3.5V6l1.8 1.8"
      stroke="#70706e"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/*
 * PhoneRowIcon — 12×12 phone handset, amber #b48617.
 * Used in success modal Phone row. Figma: 2938:31784.
 */
const PhoneRowIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.2 1.83c.07-.43.43-.63.75-.63H3.6c.26 0 .49.14.61.37l.55 1.04c.14.25.08.56-.13.73l-.63.52c-.08.07-.1.17-.06.26.59 1.02 1.67 2.1 2.7 2.7.1.05.19.03.26-.06l.52-.52c.2-.2.5-.27.73-.14l1.8.96c.24.13.38.37.38.63v1.57c0 .36-.24.67-.63.74-1.16.2-3.82.42-5.58-.3-1.77-.7-3.3-2.04-4.18-3.2C-.88 5.32-.6 3.63.15 1.93L1.2 1.83Z"
      fill="#b48617"
    />
  </svg>
);

/*
 * MailRowIcon — 12×10 envelope, amber #b48617.
 * Used in success modal Email row. Figma: 2938:31789.
 */
const MailRowIcon = () => (
  <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M.94 1.57 6 4.42l5.06-2.85C10.88.23 10.37 0 9.83 0H2.17C1.63 0 1.12.23.94 1.57Zm11.06 1.4L6.25 5.43a.5.5 0 0 1-.5 0L0 2.97v5.13C0 8.65.52 9 1.17 9h9.66c.65 0 1.17-.35 1.17-.9V2.97Z"
      fill="#b48617"
    />
  </svg>
);

/*
 * ShieldSmIcon — 10×12 shield, parameterised fill.
 * OTP modal footer: #b48617. Success modal footer: #387440.
 * Figma: 2938:27924 (amber), 2938:31797 (green).
 */
const ShieldSmIcon = ({ fill = '#b48617' }) => (
  <svg width="10" height="12" viewBox="0 0 16 18" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8.247 1.526A.9.9 0 007.754 1.526C7.597 1.559 7.432 1.642 6.825 1.987L1.947 4.756c-.158.09-.248.141-.313.183-.05.032-.062.045-.062.044L1.575 4.983a1.01 1.01 0 00-.06.103A.9.9 0 001.5 5.444V8.688C1.5 10.997 2.66 13.133 4.552 14.34l3.008 1.921c.161.103.253.16.324.2.042.023.061.031.067.033a.9.9 0 00.098 0c.006-.002.025-.01.067-.033.071-.04.163-.097.324-.2l3.008-1.921C13.34 13.133 14.5 10.997 14.5 8.688V5.444c0-.304-.008-.34-.014-.358a1.01 1.01 0 00-.06-.103l-.002.002c-.004.004-.018.015-.06.04-.065.042-.155.094-.313.183L9.175 1.987c-.607-.345-.772-.428-.928-.461zM7.445.058A2.4 2.4 0 018.555.058c.416.087.796.303 1.276.576l.079.046 4.877 2.768.079.046c.24.135.495.279.689.495.168.187.295.408.372.647.088.274.087.567.087.849V8.688C16 11.496 14.59 14.114 12.255 15.605L9.248 17.525l-.079.05c-.241.155-.501.322-.796.39a2.4 2.4 0 01-.746 0c-.295-.068-.555-.235-.796-.39l-.079-.05-3.007-1.92C1.41 14.114 0 11.496 0 8.688V5.444c0-.282-.001-.575.087-.849A2 2 0 01.459 3.98c.194-.216.449-.36.689-.495L1.227 3.44 6.104.672l.08-.046C6.648.361 7.029.145 7.445.058z"
      fill={fill}
    />
  </svg>
);

// ── OTP input length ───────────────────────────────────────────────────────
const OTP_LENGTH = 6;

// ── Countdown timer hook ───────────────────────────────────────────────────
const useCountdown = (initialSeconds, active) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (!active) {
      setSeconds(initialSeconds);
      return;
    }
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [active, seconds, initialSeconds]);

  const reset = useCallback(() => setSeconds(initialSeconds), [initialSeconds]);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return { display: `${mm}:${ss}`, expired: seconds <= 0, reset, seconds };
};

// ── Mask helpers ───────────────────────────────────────────────────────────
const maskPhone = (phone) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return `+233 ${phone}`;
  const last2 = digits.slice(-2);
  const dots = '•'.repeat(Math.max(0, digits.length - 4));
  return `+233 ${digits.slice(0, 2)} ${dots} ••${last2}`;
};

const maskEmail = (email) => {
  const [local, domain] = email.split('@');
  if (!domain || local.length < 3) return email;
  // At most 6 dots so a long address stays on one line.
  return `${local[0]}${'•'.repeat(Math.min(6, local.length - 2))}${local.slice(-1)}@${domain}`;
};

// ── OTP Verification Modal ─────────────────────────────────────────────────
/*
 * Figma: code-input state 2938:27930 → 2938:27992.
 * Two separate countdown timers:
 *   expiry   — 600 s (10 min) overall OTP expiry, shown as MM:SS
 *   resend   — 60 s cooldown before "Resend code" becomes active
 */
// The backend allows 5 tries per code (it answers attemptsRemaining after a wrong one).
const OTP_ATTEMPTS = 5;

const OtpModal = ({ phone, email, expiresInSeconds = 600, onClose, onVerified }) => {
  const [otp, setOtp] = useState('');
  // The phone's own code (24 Dec 2026), when the platform setting asks for both codes.
  const [smsOtp, setSmsOtp] = useState('');
  const [needSms, setNeedSms] = useState(() => contactNeedsSmsCode());
  const [hasError, setHasError] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(OTP_ATTEMPTS);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  // Errors that are not "wrong code" (expired, locked, network): one line under the CTA.
  const [apiError, setApiError] = useState('');
  const dialogRef = useRef(null);
  const boxesRef = useRef(null);
  // Focus in, Tab trapped, Esc closes, focus returns to "Send Verification Code".
  useParentDialogA11y({
    dialogRef,
    onClose,
    initialFocusSelector: 'input[aria-label="Digit 1 of 6"]',
  });

  const expiry = useCountdown(expiresInSeconds, true);
  const resend = useCountdown(60, true);
  // Phones get slightly smaller OTP boxes so the sheet stays compact.
  const isPhone = useMediaQuery('(max-width: 639px)');

  log('OtpModal mount:', { phone, email });

  const handleVerify = async () => {
    if (verifying) return;
    log('OtpModal verify attempt');
    setVerifying(true);
    setApiError('');
    try {
      await verifyContactCode(otp, needSms ? smsOtp : undefined);
      log('OtpModal: correct — verified');
      onVerified();
    } catch (err) {
      const code = getApiErrorCode(err);
      setVerifying(false);
      if (code === 'SMS_OTP_REQUIRED') {
        setNeedSms(true);
        return;
      }
      if (code !== 'OTP_INVALID') {
        log.error('OtpModal: verify failed:', code);
        if (code === 'OTP_LOCKED') setAttemptsLeft(0);
        setApiError(getApiErrorMessage(err));
        return;
      }
      const remaining = err?.response?.data?.data?.attemptsRemaining;
      const left = typeof remaining === 'number' ? remaining : attemptsLeft - 1;
      log('OtpModal: wrong code — attempts left:', left);
      setHasError(true);
      setAttemptsLeft(left);
      // Figma error frame: the typed digits stay visible (red) and focus stays in
      // the boxes so the parent can correct them straight away.
      requestAnimationFrame(() =>
        boxesRef.current?.querySelector('input[aria-label="Digit 6 of 6"]')?.focus()
      );
    }
  };

  const handleResend = async () => {
    if (!resend.expired || resending) return;
    log('OtpModal: resend requested');
    setResending(true);
    setApiError('');
    try {
      await sendContactCode({ email, phone });
      expiry.reset();
      resend.reset();
      setOtp('');
      setSmsOtp('');
      setNeedSms(contactNeedsSmsCode());
      setHasError(false);
      setAttemptsLeft(OTP_ATTEMPTS);
    } catch (err) {
      log.error('OtpModal: resend failed:', getApiErrorCode(err));
      setApiError(getApiErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const filled = otp.length === OTP_LENGTH && (!needSms || smsOtp.length === OTP_LENGTH);
  const canSubmit = filled && !hasError && attemptsLeft > 0 && !verifying && !expiry.expired;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 max-sm:items-end max-sm:p-0"
      style={{ backgroundColor: 'rgba(28,42,33,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="parent-contact-otp-title"
        className="relative w-full max-w-[460px] rounded-3xl xl:top-[24px] border border-[#eedeb8] bg-white max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:p-4! max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]!"
        style={{
          boxShadow:
            '0px 24px 64px 0px rgba(0,0,0,0.12), 0px 4px 0px 0px rgba(0,0,0,0.07), 0px 0px 0px 1px rgba(0,0,0,0.04)',
          padding: '69px 38px 26px',
        }}
      >
        {/* ── Close — Figma 2938:27930 */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-[38px] top-[32px] flex size-7 items-center justify-center rounded-full bg-[#ebf1ec] text-[#575755] transition-colors hover:bg-[#d4e4d6] max-sm:right-2 max-sm:top-2 max-sm:before:absolute max-sm:before:-inset-1.5 max-sm:before:content-['']"
        >
          <CloseIcon />
        </button>

        {/* ── Top icon: document + checkmark badge — Figma 2938:27933 */}
        <div className="mb-3 flex justify-center max-sm:mb-2">
          <div
            className="size-[64px] max-sm:size-[44px]"
            style={{
              backgroundColor: '#faf4e8',
              borderRadius: 10,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={codeSentIcon} alt="" className="block size-[28px]" />
          </div>
        </div>

        {/* ── Channel pills: SMS · Email — Figma 2938:27941 + 2938:27948 */}
        <div className="mb-3 flex items-center justify-center gap-2 max-sm:mb-2">
          <span
            className="inline-flex items-center gap-1 font-sans"
            style={{
              fontSize: 12,
              color: '#8a6100',
              backgroundColor: '#faf4e8',
              border: '1px solid #f7efdd',
              borderRadius: 4,
              padding: '4px 11px',
              lineHeight: '16px',
              letterSpacing: '0.2px',
            }}
          >
            <EnvelopeSmIcon />
            SMS
          </span>
          <span style={{ fontSize: 12, color: '#6b6b6b', lineHeight: '16px' }}>+</span>
          <span
            className="inline-flex items-center gap-1 font-sans"
            style={{
              fontSize: 12,
              color: '#8a6100',
              backgroundColor: '#faf4e8',
              border: '1px solid #f7efdd',
              borderRadius: 4,
              padding: '4px 11px',
              lineHeight: '16px',
              letterSpacing: '0.2px',
            }}
          >
            <EnvelopeSmIcon />
            Email
          </span>
        </div>

        {/* ── Headline — Figma 2938:27955 */}
        <h2
          id="parent-contact-otp-title"
          className="mb-2 text-center font-heading font-semibold max-sm:mb-1 max-sm:text-[22px]! max-sm:leading-7!"
          style={{ fontSize: 25, color: '#1c2a21', letterSpacing: '-0.02em', lineHeight: '30px' }}
        >
          Check your <span style={{ color: '#b48617' }}>messages.</span>
        </h2>

        {/* ── Subtitle — Figma 2938:27957 */}
        <p
          className="text-center font-sans max-sm:mb-2"
          style={{ fontSize: 14, color: '#70706e', lineHeight: '20px', letterSpacing: '0.2px' }}
        >
          We sent a 6-digit code to confirm your contact details.
        </p>

        {/* ── Masked contact — Figma 2938:27958 */}
        <p
          className="text-center font-sans font-semibold"
          style={{ fontSize: 12, color: '#2a5730', lineHeight: '20px', letterSpacing: '0.2px' }}
        >
          {maskPhone(phone)}&nbsp;&nbsp;·&nbsp;&nbsp;{maskEmail(email)}
        </p>

        {/* ── Change contact details — Figma 2938:27959 */}
        <div className="mb-5 flex justify-center max-sm:mb-3">
          <button
            type="button"
            onClick={() => {
              log('change contact details clicked');
              onClose();
            }}
            className="relative font-sans font-medium hover:underline focus-visible:underline max-sm:before:absolute max-sm:before:-inset-x-1 max-sm:before:-inset-y-3 max-sm:before:content-['']"
            style={{
              fontSize: 12,
              color: '#8a6100',
              lineHeight: '20px',
              letterSpacing: '0.2px',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            Change contact details
          </button>
        </div>

        {/* ── OTP boxes — Figma 2938:27964–27969 (62px native, 52px in modal) */}
        <div
          ref={boxesRef}
          className={`mb-5 flex justify-center max-sm:mb-3 ${hasError ? '[&_input]:text-[#922b21]!' : ''}`}
        >
          <VerificationCode
            emptyPlaceholder="-"
            length={OTP_LENGTH}
            value={otp}
            onChange={(code) => {
              log('OtpModal otp changed:', code.length, 'digits');
              setOtp(code);
              // any edit after a wrong code clears the red state
              if (hasError) setHasError(false);
            }}
            state={hasError ? 'error' : undefined}
            autoFocus
            boxSize={isPhone ? 44 : 60}
            cellGap={isPhone ? undefined : 4}
            label={needSms ? 'Code from your email' : undefined}
          />
        </div>
        {needSms ? (
          <div
            className={`mb-5 flex justify-center max-sm:mb-3 ${hasError ? '[&_input]:text-[#922b21]!' : ''}`}
            data-testid="parent-otp-sms"
          >
            <VerificationCode
              emptyPlaceholder="-"
              length={OTP_LENGTH}
              value={smsOtp}
              onChange={(code) => {
                setSmsOtp(code);
                if (hasError) setHasError(false);
              }}
              state={hasError ? 'error' : undefined}
              boxSize={isPhone ? 44 : 60}
              cellGap={isPhone ? undefined : 4}
              label="Code from your phone (text message)"
            />
          </div>
        ) : null}

        {/* ── Timer row — Figma 2938:27975 clock + 2938:27978 label + 2938:27979 countdown */}
        <div className="flex items-center justify-center gap-1.5 max-sm:mb-1">
          <ClockSmIcon />
          <span
            className="font-sans"
            style={{ fontSize: 12, color: '#70706e', lineHeight: '20px' }}
          >
            Code expires in
          </span>
          <span
            className="font-sans font-semibold"
            style={{ fontSize: 12, color: '#8a6100', letterSpacing: '0.2px', lineHeight: '20px' }}
          >
            {expiry.display}
          </span>
        </div>

        {/* ── Resend row — Figma 2938:27982 + 2938:27984 */}
        <div className="mb-5 flex items-center justify-center gap-1 max-sm:mb-3">
          <span
            className="font-sans"
            style={{ fontSize: 12, color: '#70706e', lineHeight: '20px' }}
          >
            Didn&apos;t receive it?
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={!resend.expired}
            className="relative font-sans font-semibold max-sm:before:absolute max-sm:before:-inset-x-1 max-sm:before:-inset-y-3 max-sm:before:content-['']"
            style={{
              fontSize: 12,
              color: resend.expired ? '#387440' : '#6b6b6b',
              letterSpacing: '0.2px',
              lineHeight: '20px',
              cursor: resend.expired ? 'pointer' : 'default',
              background: 'none',
              border: 'none',
              padding: 0,
            }}
          >
            {resending
              ? 'Sending…'
              : resend.expired
                ? 'Resend code'
                : `Resend code (${resend.seconds}s)`}
          </button>
        </div>

        {/* ── CTA — Figma 2938:27987/28025/29280: grey until 6 digits ("Enter all 6
            digits to continue"), then green "Verify & Continue"; grey again while
            a wrong code is showing. */}
        <button
          type="button"
          onClick={canSubmit ? handleVerify : undefined}
          disabled={!canSubmit}
          className="flex w-full items-center justify-center gap-2 font-sans font-bold transition-colors max-sm:h-11! max-sm:rounded-[10px]! max-sm:text-[14px]! max-sm:border-b-2! max-sm:shadow-none!"
          style={{
            height: 56,
            borderRadius: 14,
            fontSize: 16,
            letterSpacing: '0.1px',
            lineHeight: '24px',
            color: canSubmit || verifying || hasError ? '#fff' : '#4a4a4a',
            backgroundColor: canSubmit ? '#387440' : '#bfbfbf',
            borderTop: `1px solid ${canSubmit ? '#2a5730' : '#ccc'}`,
            borderLeft: `2px solid ${canSubmit ? '#2a5730' : '#ccc'}`,
            borderRight: `2px solid ${canSubmit ? '#2a5730' : '#ccc'}`,
            borderBottom: `2px solid ${canSubmit ? '#2a5730' : '#ccc'}`,
            boxShadow: `0px 4px 0px ${canSubmit ? '#224626' : 'rgba(191,191,191,0.8)'}`,
            cursor: canSubmit ? 'pointer' : 'not-allowed',
          }}
        >
          {verifying && <LoadingSpinner stroke="#FEF1E7" />}
          {verifying
            ? 'Verifying'
            : filled
              ? 'Verify & Continue'
              : 'Enter all 6 digits to continue'}
          <ArrowRightIcon />
        </button>
        <ApiErrorNote message={apiError} className="mx-auto mt-2" />

        {/* ── Attempts remaining — Figma 2938:27992, always visible */}
        <p
          className="mt-3 text-center font-sans"
          style={{
            fontSize: 12,
            color: '#70706e',
            lineHeight: '16px',
            letterSpacing: '0.2px',
          }}
        >
          {attemptsLeft > 0
            ? `${attemptsLeft} attempt${attemptsLeft !== 1 ? 's' : ''} remaining`
            : 'No attempts remaining — request a new code'}
        </p>

        {/* ── Footer: shield + compliance — Figma 2938:27924 (#b48617) + 2938:27925 */}
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <ShieldSmIcon fill="#b48617" />
          <p
            className="text-center font-sans"
            style={{
              fontSize: 12,
              color: '#6b6b6b',
              lineHeight: '16px',
              letterSpacing: '0.2px',
            }}
          >
            Data encrypted at rest · Ghana Data Protection Act compliant
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Success / "You're Verified" modal ─────────────────────────────────────
/*
 * Figma: success state 2938:31765 → 2938:31797.
 * Amber check icon at top, Phone-first summary card, progress bar, green CTA,
 * green shield footer.
 */
const SuccessModal = ({ phone, email, onClose, onContinue }) => {
  log('SuccessModal mount');
  const dialogRef = useRef(null);
  // Focus in, Tab trapped, Esc closes (same as the × button), focus returns on unmount.
  useParentDialogA11y({ dialogRef, onClose });
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 max-sm:items-end max-sm:p-0"
      style={{ backgroundColor: 'rgba(28,42,33,0.7)', backdropFilter: 'blur(4px)' }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="parent-contact-success-title"
        className="relative w-full max-w-[420px] rounded-3xl border border-[#eedeb8] bg-white max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:p-4! max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]!"
        style={{
          boxShadow:
            '0px 24px 64px 0px rgba(0,0,0,0.12), 0px 4px 0px 0px rgba(0,0,0,0.07), 0px 0px 0px 1px rgba(0,0,0,0.04)',
          padding: '32px 28px 28px',
        }}
      >
        {/* ── Close */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-full bg-[#ebf1ec] text-[#575755] transition-colors hover:bg-[#d4e4d6] max-sm:right-2 max-sm:top-2 max-sm:before:absolute max-sm:before:-inset-1.5 max-sm:before:content-['']"
        >
          <CloseIcon />
        </button>

        {/* ── Amber check icon — Figma 2938:31772 */}
        <div className="mb-4 flex justify-center max-sm:mb-2">
          <div
            className="max-sm:size-10!"
            style={{
              width: 48,
              height: 48,
              backgroundColor: '#faf4e8',
              borderRadius: 10,
              boxShadow: '0px 1px 2px rgba(27,36,44,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12.5l4.5 4.5L19 7"
                stroke="#b48617"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* ── "Contact verified" Captions badge — Figma 2938:31775 */}
        <div className="mb-3 flex justify-center max-sm:mb-2">
          <span
            className="inline-flex items-center gap-[6px] font-sans max-sm:px-3! max-sm:py-1!"
            style={{
              fontSize: 12,
              color: '#999',
              backgroundColor: '#fefdfa',
              border: '1px solid #eeeeea',
              padding: '4px 12px',
              borderRadius: 6,
              lineHeight: '18px',
              letterSpacing: '0.2px',
            }}
          >
            <span
              className="shrink-0 rounded-full"
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                backgroundColor: '#faf4e8',
                border: '1.5px solid #c8951a',
                boxShadow: '0px 0px 4px 0px #f5c451',
              }}
            />
            Contact verified
          </span>
        </div>

        {/* ── Headline — Figma 2938:31778 */}
        <h2
          id="parent-contact-success-title"
          className="mb-2 text-center font-heading font-semibold max-sm:mb-1 max-sm:text-[22px]! max-sm:leading-7!"
          style={{ fontSize: 32, color: '#111', letterSpacing: '-0.02em', lineHeight: '32px' }}
        >
          You&apos;re <span style={{ color: '#b48617' }}>Verified</span>
        </h2>

        {/* ── Subtitle — Figma 2938:31779 */}
        <p
          className="mb-4 text-center font-sans max-sm:mb-3"
          style={{ fontSize: 12, color: '#959592', lineHeight: '18px', letterSpacing: '0.2px' }}
        >
          Your phone and email have been confirmed. Here&apos;s what we verified.
        </p>

        {/* ── Summary card — Figma 2938:31780 */}
        {/* Phone first, Email second — amber tint bg, amber border */}
        <div
          className="mb-4 rounded-[16px] border px-4 py-1 max-sm:mb-3 max-sm:rounded-[12px] max-sm:px-3"
          style={{ backgroundColor: 'rgba(250,244,232,0.3)', borderColor: '#f7efdd' }}
        >
          {/* Phone row */}
          <div
            className="flex items-center justify-between border-b py-2"
            style={{ borderColor: '#f7efdd' }}
          >
            <div className="flex items-center gap-3">
              <PhoneRowIcon />
              <span
                className="font-sans"
                style={{
                  fontSize: 12,
                  color: '#575755',
                  letterSpacing: '0.2px',
                  lineHeight: '18px',
                }}
              >
                Phone
              </span>
            </div>
            <span
              className="font-sans font-semibold"
              style={{ fontSize: 12, color: '#b48617', letterSpacing: '0.2px', lineHeight: '20px' }}
            >
              {maskPhone(phone)}
            </span>
          </div>
          {/* Email row */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <MailRowIcon />
              <span
                className="font-sans"
                style={{
                  fontSize: 12,
                  color: '#575755',
                  letterSpacing: '0.2px',
                  lineHeight: '18px',
                }}
              >
                Email
              </span>
            </div>
            <span
              className="font-sans font-semibold"
              style={{ fontSize: 12, color: '#b48617', letterSpacing: '0.2px', lineHeight: '20px' }}
            >
              {maskEmail(email)}
            </span>
          </div>
        </div>

        {/* ── Plain divider — Figma 2938:30508 (replaces the green progress bar) */}
        <div className="mb-4 h-px w-full bg-[#e6e6e6] max-sm:mb-3" aria-hidden="true" />

        {/* ── CTA — Figma 2938:31796 (green bg, gradient text) */}
        <button
          type="button"
          onClick={() => {
            log('SuccessModal continue clicked');
            onContinue();
          }}
          className="flex w-full items-center justify-center gap-2 font-sans font-bold max-sm:h-11! max-sm:rounded-[10px]! max-sm:text-[14px]! max-sm:border-b-2! max-sm:shadow-none!"
          style={{
            height: 56,
            borderRadius: 14,
            fontSize: 16,
            letterSpacing: '0.1px',
            lineHeight: '24px',
            backgroundColor: '#387440',
            borderTop: '1px solid #2a5730',
            borderLeft: '2px solid #2a5730',
            borderRight: '2px solid #2a5730',
            borderBottom: '2px solid #2a5730',
            boxShadow: '0px 4px 0px #224626',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              background: 'linear-gradient(188.377deg, #fef1e7 0%, #e8f2ed 20.192%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Continue To Security
          </span>
          <span style={{ color: '#e8f2ed', display: 'flex', alignItems: 'center' }}>
            <ArrowRightIcon />
          </span>
        </button>

        {/* ── Footer: shield + compliance — Figma 2938:31797 (green shield #387440) */}
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <ShieldSmIcon fill="#387440" />
          <p
            className="text-center font-sans"
            style={{
              fontSize: 'var(--fs-10)',
              color: '#959592',
              lineHeight: '16px',
              letterSpacing: '0.2px',
            }}
          >
            Data encrypted at rest · Ghana Data Protection Act compliant
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Main component ─────────────────────────────────────────────────────────
/*
 * `invited` (ParentInviteContactSection) draws the same fields without the code step: the notice link already proves the
 * address, and another address is confirmed at first login, so no code is sent and the copy does not promise one.
 *   invited = { draft, emailHelp, onSubmit({ phone, whatsapp, email }) }
 */
const ParentContactSection = ({ step = '03', invited }) => {
  log('mount');
  const navigate = useNavigate();

  // Coming back to this step keeps what was typed (sign-up draft in this tab).
  const [phone, setPhone] = useState(() => (invited?.draft ?? getSignupDraft()).phone || '');
  const [whatsapp, setWhatsapp] = useState(
    () => (invited?.draft ?? getSignupDraft()).whatsapp || ''
  );
  const [email, setEmail] = useState(() => (invited?.draft ?? getSignupDraft()).email || '');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [verified, setVerified] = useState(false);
  // "Send Verification Code" emails a real code (POST /auth/contact-verification/send).
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  // An email or phone that already has an account is said on its own field, before any code is sent.
  const [taken, setTaken] = useState({});
  const [codeExpiry, setCodeExpiry] = useState(600);

  const isFormReady = phone.trim().length >= 7 && /^\S+@\S+\.\S+$/.test(email.trim());

  const handleSend = async () => {
    if (!isFormReady || sending) return;
    if (invited) {
      invited.onSubmit({ phone: phone.trim(), whatsapp: whatsapp.trim(), email: email.trim() });
      return;
    }
    log('send verification code clicked — phone:', maskPhone(phone), 'email:', maskEmail(email));
    setSending(true);
    setSendError('');
    setTaken({});
    saveSignupDraft({
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      contactVerified: false,
    });
    try {
      const { expiresInSeconds } = await sendContactCode({ email, phone });
      if (expiresInSeconds) setCodeExpiry(expiresInSeconds);
      setShowOtpModal(true);
    } catch (err) {
      const code = getApiErrorCode(err);
      log.error('send code failed:', code);
      const message = getApiErrorMessage(err, 'We could not send the code. Please try again.');
      if (code === 'EMAIL_EXISTS') setTaken({ email: message });
      else if (code === 'PHONE_EXISTS') setTaken({ phone: message });
      else setSendError(message);
    } finally {
      setSending(false);
    }
  };

  const handleVerified = () => {
    log('contact verified — showing success card');
    setShowOtpModal(false);
    setVerified(true);
  };

  const handleContinue = () => {
    log('continue to security — navigating to /onboarding/parent-security');
    navigate('/onboarding/parent-security');
  };

  return (
    <div className="flex flex-1 md:min-h-full items-start justify-center overflow-y-auto max-md:overflow-visible px-6 py-12 md:py-20 max-md:px-4 max-md:py-4">
      <div className="md:my-auto xl:relative xl:top-[12px] flex w-full max-w-[762px] flex-col items-center gap-6 max-md:gap-3">
        {/* Step badge */}
        <Captions
          variant="amber"
          items={[{ index: step, label: 'Contact Information' }]}
          currentIndex={0}
          className="max-md:self-start max-md:px-3 max-md:py-0.5"
        />

        {/* Headline */}
        <h1
          className="max-w-[600px] text-center md:mb-[-12px] md:mt-[-12px] font-heading font-semibold text-[#1c2a21] max-md:self-stretch max-md:text-left max-md:text-[24px]! max-md:leading-tight!"
          style={{
            fontSize: 'clamp(2rem, 3.125vw, 3.375rem)',
            lineHeight: 1.1,
            letterSpacing: '-0.01em',
          }}
        >
          Tell us about <span style={{ color: '#c8951a' }}>yourself.</span>
        </h1>

        {/* Subtitle */}
        <p
          className="max-w-[482px] text-center md:mb-[-8px] font-sans max-md:self-stretch max-md:text-left max-md:text-[14px]! max-md:leading-5!"
          style={{
            fontSize: 'clamp(0.875rem, 1.2vw, 1rem)',
            color: '#737373',
            lineHeight: '24px',
            letterSpacing: '0.2px',
          }}
        >
          {invited
            ? 'Tell us how to reach you about your ward. Your contact details are encrypted and protected.'
            : "We'll send a quick code to confirm it's really you — keeping your account secure and your ward's profile protected."}
        </p>

        <div className="flex w-full justify-center md:mb-[-8px]">
          <WavyDivider />
        </div>

        {/* Form fields */}
        <div
          className="flex w-full flex-wrap justify-center gap-x-4 gap-y-4 max-md:gap-y-3"
          style={{ maxWidth: 720 }}
        >
          {/* Phone Number */}
          <div className="max-w-full" style={{ width: 340 }}>
            <PhoneInput
              label="Phone Number"
              required
              labelTrailing={invited ? undefined : 'SMS verification'}
              value={phone}
              onChange={(e) => {
                log('phone changed:', e.target.value);
                setPhone(e.target.value);
                setTaken({});
              }}
              error={taken.phone}
              placeholder="23 533 4567"
            />
          </div>

          {/* WhatsApp Number */}
          <div className="max-w-full" style={{ width: 340 }}>
            <PhoneInput
              label="WhatsApp Number"
              labelTrailing="Optional"
              labelTrailingClassName="text-brand-green"
              helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
              helperText="Leave blank if same as your phone number above"
              value={whatsapp}
              onChange={(e) => {
                log('whatsapp changed:', e.target.value);
                setWhatsapp(e.target.value);
              }}
              placeholder="23 533 4567"
            />
          </div>

          {/* Email Address */}
          <div style={{ width: '100%', maxWidth: 700 }}>
            <TextInput
              label="Email Address"
              required
              labelTrailing={invited ? undefined : 'Email verification'}
              labelTrailingClassName="text-[#595959]"
              leftIcon={<MailIcon />}
              leftIconClassName="text-brand-green"
              type="email"
              placeholder="you@example.com"
              helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
              helperText={
                invited?.emailHelp ??
                'Important updates, job matches, and your verification code will be sent here'
              }
              data-testid="parent-email"
              value={email}
              onChange={(e) => {
                log('email changed:', e.target.value);
                setEmail(e.target.value);
                setTaken({});
              }}
              error={taken.email}
            />
          </div>
        </div>

        {/* CTA */}
        <div className="flex w-full max-w-[698px] flex-col items-center gap-2 md:mt-[71px] md:gap-[18px] max-md:contents">
          <ApiErrorNote message={sendError} />
          <StickyActionBar bleed={16}>
            <button
              type="button"
              onClick={handleSend}
              disabled={!isFormReady || sending}
              aria-busy={sending || undefined}
              className="flex w-full items-center justify-center gap-2 font-sans font-bold transition-all max-md:h-11! max-md:rounded-[10px]! max-md:text-[14px]! max-md:border-b-2!"
              style={{
                height: 56,
                borderRadius: 14,
                fontSize: 16,
                letterSpacing: '0.1px',
                lineHeight: '24px',
                color: isFormReady ? '#fff' : '#4a4a4a',
                backgroundColor: !isFormReady ? '#bfbfbf' : sending ? '#2d5d33' : '#387440',
                border: `2px solid ${isFormReady ? '#2a5730' : '#ccc'}`,
                borderBottom: `4px solid ${isFormReady ? '#224626' : 'rgba(191,191,191,0.8)'}`,
                cursor: !isFormReady ? 'not-allowed' : sending ? 'progress' : 'pointer',
              }}
            >
              {sending && <LoadingSpinner stroke="#FEF1E7" />}
              {invited ? 'Continue' : 'Send Verification Code'}
              <ArrowRightIcon />
            </button>
          </StickyActionBar>

          <div className="flex items-center gap-1 max-md:text-[13px]">
            <span
              className="font-sans max-md:text-[13px]!"
              style={{ fontSize: 14, color: '#737373', letterSpacing: '0.2px', lineHeight: '20px' }}
            >
              Already Have an account?
            </span>
            <Link
              to="/onboarding/parent-login"
              className="font-sans font-semibold relative max-md:text-[13px]! max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
              style={{ fontSize: 14, color: '#387440', letterSpacing: '0.1px', lineHeight: '24px' }}
            >
              Log in Instead
            </Link>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showOtpModal && (
        <OtpModal
          phone={phone}
          email={email}
          expiresInSeconds={codeExpiry}
          onClose={() => {
            log('OTP modal closed');
            setShowOtpModal(false);
          }}
          onVerified={handleVerified}
        />
      )}
      {verified && (
        <SuccessModal
          phone={phone}
          email={email}
          onClose={handleContinue}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
};

export default ParentContactSection;
