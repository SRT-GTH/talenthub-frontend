import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import {
  COMPACT_PRIMARY_BUTTON,
  COMPACT_SECONDARY_BUTTON,
} from '../components/ui/form/mobileScale.js';
import { TextInput, Checkbox, VerificationCode } from '../components/ui/form';
import ApiErrorNote from '../components/shared/ApiErrorNote.jsx';
import { getApiErrorCode, getApiErrorMessage } from '../services/apiErrors.js';
import {
  LOGIN_MODE,
  requestLoginOtp,
  codeStepProps,
  resolveHomePath,
  signInNeedsReload,
} from '../services/auth.api.js';
import { SESSION_END_NOTES } from '../services/sessionEnd.js';
import { toGhanaE164 } from '../services/onboardingMappers.js';
import WavyDivider from '../components/shared/WavyDivider.jsx';
import {
  ArrowRightIcon,
  LoadingSpinner,
  MailIcon,
  GenzDoodleStar,
} from '../components/shared/assets.jsx';
import { classNames } from '../utils/classNames.js';
import { debug } from '../utils/debug.js';
import flagSvg from '../assets/entry/login-ghana-flag.svg';
import chevronSvg from '../assets/entry/login-chevron-down.svg';
import lockSvg from '../assets/entry/login-lock.svg';
import eyeEmptySvg from '../assets/entry/login-eye-a.svg';
import eyeFilledSvg from '../assets/entry/login-eye-b.svg';
import userSvg from '../assets/entry/login-create-user.svg';
import TalentOnboardingPanel from '../components/sections/talentAuth/TalentOnboardingPanel.jsx';
import {
  LOGIN_PHOTO_CARDS,
  LoginOverlayCards,
} from '../components/sections/talentAuth/TalentLoginPanelContent.jsx';
import LoginTutorialModal from '../components/sections/talentAuth/LoginTutorialModal.jsx';
import {
  AuthErrorToast,
  DangerAlertIcon,
  LoginOtpStep,
} from '../components/sections/talentAuth/LoginSteps.jsx';
import { useUiStyle } from '../hooks/useUiStyle.js';
import TwoStepSignInStep from '../components/sections/twoStep/TwoStepSignInStep.jsx';

const log = debug('LoginPage');

/*
 * LoginPage — public log-in screen.
 * Figma sources:
 *   2849-52564  default ("Gth Log In Default flow")
 *   2849-54692  inline error state (phone + password)
 *   2849-54908  hidden-password / filled state
 *   2849-55124  loading state ("Logging You In")
 *   2849-55855  auth-failure error state (inline errors + toast)
 *
 * Two-column layout — left side hosts the form (phone + password +
 * remember-me + CTA + create-account callout); right side is the
 * brand-green decorative panel with the trust badges. On a failed log-in
 * the right panel anchors a danger toast ("Incorrect Phone Number Or
 * Password"), Figma node 2849:55870.
 */

// ---- local icons ------------------------------------------------------
// Icons below are exports of the Figma nodes (src/assets/entry/*.svg).

// Figma exports (node ids in notes_entry.md): flag 8027:214458;2389:19836 (20x20),
// chevron 2389:19837 (8x8), lock 2278:7334 (16x16), eye 2353:11474/15312 (20x19).
const FigmaIcon = ({ src, w, h }) => (
  <img
    src={src}
    alt=""
    aria-hidden="true"
    width={w}
    height={h}
    className="shrink-0"
    draggable={false}
  />
);
const GhanaFlagIcon = () => <FigmaIcon src={flagSvg} w={20} h={20} />;

// ---- left panel: form -------------------------------------------------

// Wrapper classes for the custom phone-row composition. The default
// border/shadow pair matches TextInput's resting state; the error pair
// mirrors TextInput's `error` STATE_CLASSES so the two controls read as
// one design family. The interactive focus-within rules stay live except
// in the error state (red border wins until the user starts typing again).
const PHONE_WRAPPER_BASE =
  'flex h-[51px] max-md:h-11 w-full items-center gap-2 rounded-md pr-4 max-md:pr-3 max-md:shadow-none! transition-colors';
const PHONE_WRAPPER_DEFAULT =
  'bg-white border border-[#cccccc] shadow-[0_2.5px_0_0_rgba(191,191,191,0.8)] focused:shadow-[0_2px_8px_rgba(28,42,33,0.04),0_1px_2px_rgba(28,42,33,0.04)] ' +
  'focus-within:border-brand-green-light-active focus-within:bg-yellow-light focus-within:shadow-[0_2.5px_0_0_rgba(34,70,38,0.8)]';
const PHONE_WRAPPER_ERROR =
  'bg-white border-[1.5px] border-danger-light-active shadow-[0_2.5px_0_0_rgba(146,43,33,0.8)]';

const PHONE_ERROR_COPY = 'Enter a valid Ghanaian mobile number (e.g. 020 000 0000)';
const EMAIL_ERROR_COPY = 'Enter a valid email address';
const PASSWORD_ERROR_COPY = 'Please enter your password';
const AUTH_FAILURE_TITLE = {
  phone: 'Incorrect Phone Number Or Password',
  email: 'Incorrect Email Or Password',
};

// Ghana mobile: 9 digits after the +233 prefix (a leading 0 is allowed).
const isPhoneShapeValid = (raw) => /^0?\d{9}$/.test(raw.replace(/\D/g, ''));
const isEmailShapeValid = (raw) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());

// Phone / Email switch, only shown when VITE_LOGIN_IDENTIFIER=both.
const MethodToggle = ({ method, onChange }) => (
  <div
    role="tablist"
    aria-label="Log in with"
    className="grid grid-cols-2 gap-1 rounded-[10px] border border-[#e7e7e7] bg-[#FAFAF8] p-1"
  >
    {[
      { key: 'phone', label: 'Phone Number' },
      { key: 'email', label: 'Email' },
    ].map((opt) => (
      <button
        key={opt.key}
        type="button"
        role="tab"
        aria-selected={method === opt.key}
        onClick={() => onChange(opt.key)}
        className={classNames(
          'h-9 rounded-[8px] text-[14px] max-md:text-[13px] font-semibold tracking-[0.1px] transition-colors',
          method === opt.key
            ? 'bg-white text-brand-green shadow-[0_1px_2px_rgba(0,0,0,0.08)] border border-brand-green-light-active'
            : 'text-[#737373] hover:text-content-primary'
        )}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

/*
 * Why the session ended (`?state=<reason>`, set when the server ended the session under an open page: SignInGate,
 * services/sessionEnd.js). Unknown states show nothing.
 */
const SessionEndNote = () => {
  const [params] = useSearchParams();
  const note = SESSION_END_NOTES[params.get('state')];
  if (!note) return null;
  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-[12px] border border-[#c1d4c4] bg-[#f3f7f3] px-4 py-3 text-left"
    >
      <p className="m-0 text-[14px] leading-5 font-semibold text-content-primary">{note.title}</p>
      <p className="m-0 text-[13px] leading-5 text-[#575755]">{note.body}</p>
      {note.help ? (
        <Link
          to="/faq"
          className="text-[13px] leading-5 font-semibold text-brand-green underline-offset-2 hover:underline"
        >
          Contact support and help
        </Link>
      ) : null}
    </div>
  );
};

const FieldError = ({ id, message }) => (
  <div id={id} role="alert" className="flex items-center gap-2 px-2 text-danger">
    <DangerAlertIcon className="size-4 shrink-0" />
    <p className="font-sans text-[12px] leading-[18px] tracking-[0.2px]">{message}</p>
  </div>
);

const LoginForm = ({ onAuthFailure, onClearAuthFailure }) => {
  const { uiStyle } = useUiStyle();
  const [method, setMethod] = useState(LOGIN_MODE === 'email' ? 'email' : 'phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [identifierError, setIdentifierError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [apiError, setApiError] = useState('');
  const [otpStep, setOtpStep] = useState(null); // { identity, maskedEmail }
  const [mfaStep, setMfaStep] = useState(null); // { identity, challengeId } — 2-step verification is on
  const navigate = useNavigate();

  const identifierValue = method === 'phone' ? phone : email;
  const hasValues = identifierValue.trim().length > 0 && password.length > 0;

  const clearErrors = () => {
    if (identifierError) setIdentifierError(null);
    if (apiError) setApiError('');
    onClearAuthFailure();
  };

  const handleMethodChange = (next) => {
    log('login method:', next);
    setMethod(next);
    setIdentifierError(null);
    setApiError('');
    onClearAuthFailure();
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
    if (passwordError) setPasswordError(null);
    if (apiError) setApiError('');
    onClearAuthFailure();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isLoading) return;

    const nextIdentifierError =
      method === 'phone'
        ? isPhoneShapeValid(phone)
          ? null
          : PHONE_ERROR_COPY
        : isEmailShapeValid(email)
          ? null
          : EMAIL_ERROR_COPY;
    const nextPasswordError = password.length === 0 ? PASSWORD_ERROR_COPY : null;
    setIdentifierError(nextIdentifierError);
    setPasswordError(nextPasswordError);
    if (nextIdentifierError || nextPasswordError) {
      log('submit blocked: field errors', { method });
      return;
    }

    const identity =
      method === 'phone' ? { phoneNumber: toGhanaE164(phone) } : { email: email.trim() };
    log('submit', { method, keepLoggedIn });
    setIsLoading(true);
    setApiError('');
    try {
      const res = await requestLoginOtp({ identity, password });
      const d = res?.requiresMfa ? res : res?.data || res || {};
      if (d.requiresMfa) {
        log('2-step verification on: asking for the app code');
        setMfaStep({ identity, challengeId: d.challengeId });
      } else {
        setOtpStep({ identity, ...codeStepProps(res) });
      }
    } catch (err) {
      const code = getApiErrorCode(err);
      log.error('login failed:', code);
      if (code === 'INVALID_CREDENTIALS') onAuthFailure(method);
      else setApiError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  if (mfaStep) {
    return (
      <TwoStepSignInStep
        identity={mfaStep.identity}
        challengeId={mfaStep.challengeId}
        onSignedIn={async (user, opts) => {
          const home = await resolveHomePath(user);
          const to = opts?.to ? `${opts.to}?next=${encodeURIComponent(home)}` : home;
          log('logged in with 2-step; going to', to);
          // After a logout in this tab: load the app afresh, so nothing the last person loaded stays in memory.
          if (signInNeedsReload()) window.location.replace(to);
          else navigate(to, { replace: true });
        }}
        onRestart={() => {
          setMfaStep(null);
          setPassword('');
        }}
      />
    );
  }

  if (otpStep) {
    return (
      <LoginOtpStep
        identity={otpStep.identity}
        maskedEmail={otpStep.maskedEmail}
        maskedPhone={otpStep.maskedPhone}
        requiresBothCodes={otpStep.requiresBothCodes}
        smsFallback={otpStep.smsFallback}
        onBack={() => {
          setOtpStep(null);
          setPassword('');
        }}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-[700px] flex-col gap-6 max-md:gap-3"
      noValidate
    >
      {/* eyebrow + heading + sub-copy */}
      <header className="flex flex-col items-center gap-3 text-center max-md:gap-1.5">
        {/* Playful: gold sticker tilted 4deg, ink border + hard 2px shadow, three doodle stars around it.
            Focused: flat cream pill, pale green edge, green text, no stars. */}
        <span className="relative inline-flex">
          <span className="inline-flex rotate-[4deg] items-center gap-1.5 rounded-[8px] border-[1.2px] border-[#1c2a21] bg-[#ffd86b] px-4 py-1 shadow-[2px_2px_0_#1c2a21] max-md:px-3 max-md:py-0.5 focused:rotate-0 focused:border focused:border-[#c1d4c4] focused:bg-[#fffefc] focused:shadow-none">
            <span
              aria-hidden="true"
              className="size-2 rounded-full border-[1.5px] border-[#1d7c4d] bg-[#e1eae2] shadow-[0_0_4px_#006b3f]"
            />
            <span className="text-[12px] leading-[18px] tracking-[0.2px] text-[#1c2a21] focused:text-brand-green">
              WELCOME BACK
            </span>
          </span>
          <GenzDoodleStar
            size={16}
            color="#C8951A"
            className="absolute focused:hidden"
            style={{ left: 'calc(50% + 82.6px)', top: 'calc(50% - 25.8px)' }}
          />
          <GenzDoodleStar
            size={10}
            color="#C8951A"
            className="absolute focused:hidden"
            style={{ left: 'calc(50% + 104.6px)', top: 'calc(50% - 7.8px)' }}
          />
          <GenzDoodleStar
            size={9}
            color="#387440"
            className="absolute focused:hidden"
            style={{ left: 'calc(50% - 94.4px)', top: 'calc(50% - 3.8px)' }}
          />
        </span>

        <h1
          className="font-heading font-semibold focused:font-sans tracking-[-0.01em] max-md:text-[24px]! max-md:leading-tight!"
          style={{ fontSize: 'clamp(2rem, 3.75vw, 3.375rem)', lineHeight: 1.1 }}
        >
          <span className="block text-black">Log in to</span>
          <span className="block text-brand-green">Ghana Talent Hub.</span>
        </h1>

        <p className="max-w-[360px] text-[14px] max-md:text-[13px] leading-[20px] tracking-[0.2px] text-[#737373]">
          Enter your {method === 'phone' ? 'phone number' : 'email address'} and password to access
          your talent profile and opportunities.
        </p>

        <WavyDivider />
      </header>

      <SessionEndNote />

      {/* fields */}
      <div className="flex flex-col gap-4 max-md:gap-3">
        {LOGIN_MODE === 'both' && <MethodToggle method={method} onChange={handleMethodChange} />}

        {method === 'phone' ? (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="login-phone"
              className="inline-flex items-baseline gap-px text-[14px] max-md:text-[13px] font-medium leading-6 max-md:leading-5 tracking-[0.2px] text-content-primary"
            >
              Phone Number
              <span aria-hidden="true" className="text-[14px] font-semibold text-brand-green">
                *
              </span>
            </label>
            <div
              className={classNames(
                PHONE_WRAPPER_BASE,
                identifierError ? PHONE_WRAPPER_ERROR : PHONE_WRAPPER_DEFAULT
              )}
            >
              {/* Login only accepts Ghana numbers (toGhanaE164), so the +233 prefix is fixed: drawn as in Figma, but not a
                  control (it was a button that opened nothing). */}
              <span
                className="flex h-full shrink-0 items-center gap-2 whitespace-nowrap border-r border-[#e7e7e7] pl-4 max-md:pl-3 pr-3 text-[14px] tracking-[0.2px] text-content-primary"
                aria-label="Country code +233, Ghana"
                role="img"
              >
                <GhanaFlagIcon />
                <span className="font-medium">+233</span>
                <FigmaIcon src={chevronSvg} w={8} h={8} />
              </span>
              <input
                id="login-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="23 533 45"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearErrors();
                }}
                aria-invalid={Boolean(identifierError) || undefined}
                aria-describedby={identifierError ? 'login-identifier-error' : undefined}
                className="w-0 flex-1 min-w-0 border-none bg-transparent text-[14px] leading-5 tracking-[0.2px] text-content-primary placeholder:text-[#595959] outline-none"
              />
            </div>
            {identifierError && (
              <FieldError id="login-identifier-error" message={identifierError} />
            )}
          </div>
        ) : (
          <TextInput
            id="login-email"
            label="Email Address"
            required
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearErrors();
            }}
            error={identifierError || undefined}
            leftIcon={<MailIcon />}
          />
        )}

        {/* Password with Forget Password link + eye toggle */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="inline-flex items-baseline gap-px text-[14px] max-md:text-[13px] font-medium leading-6 max-md:leading-5 tracking-[0.2px] text-content-primary"
            >
              Password
              <span aria-hidden="true" className="text-[14px] font-semibold text-brand-green">
                *
              </span>
            </label>
            <Link
              to="/forgot-password"
              className="text-[14px] max-md:text-[13px] font-semibold leading-6 tracking-[0.1px] text-brand-green underline-offset-2 hover:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
            >
              Forget Password
            </Link>
          </div>
          <TextInput
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter Your Password"
            autoComplete="current-password"
            value={password}
            onChange={handlePasswordChange}
            error={passwordError || undefined}
            leftIcon={<FigmaIcon src={lockSvg} w={16} h={16} />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="text-content-tertiary"
              >
                {/* Figma draws only the masked state (open eye: grey when empty, dark when typed). Revealed = the same eye
                    crossed out, like PasswordInput's Eye / EyeOff pair, so the icon always shows what a click will do next. */}
                <span className="relative block">
                  <FigmaIcon src={password ? eyeFilledSvg : eyeEmptySvg} w={20} h={19} />
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 19"
                      className="pointer-events-none absolute inset-0 size-full"
                      fill="none"
                    >
                      <path
                        d="M3.5 16.5 16.5 3.5"
                        stroke={password ? '#272E35' : '#BABAB7'}
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : null}
                </span>
              </button>
            }
            rightIconInteractive
          />
        </div>

        <Checkbox
          look={uiStyle === 'focused' ? 'default' : 'sticker'}
          label="Keep me logged in"
          checked={keepLoggedIn}
          onChange={(e) => setKeepLoggedIn(e.target.checked)}
        />
      </div>

      <ApiErrorNote message={apiError} />

      {/* CTA. Loading state mirrors Figma 2849:54106 "Pressed-active". */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={!hasValues || isLoading}
        state={isLoading ? 'active' : undefined}
        leftIcon={isLoading ? <LoadingSpinner stroke="#EBF1EC" /> : undefined}
        rightIcon={<ArrowRightIcon />}
        className={`w-full ${COMPACT_PRIMARY_BUTTON}`}
        aria-busy={isLoading}
      >
        {isLoading ? 'Logging You In' : 'Enter Your Details To Continue'}
      </Button>

      {/* Divider */}
      <div
        role="separator"
        className="flex items-center gap-3 text-[12px] tracking-[0.2px] text-[#959592]"
      >
        <span className="h-px flex-1 bg-[#e7e7e7]" aria-hidden="true" />
        New to Ghana Talent Hub?
        <span className="h-px flex-1 bg-[#e7e7e7]" aria-hidden="true" />
      </div>

      {/* Create-account callout */}
      {/* Figma 2968:49912 "Register CTA": #fefefd card, 1.5px ink @55% border, radius 16, soft drop; button = tertiary
          38px tall, 23px sides, SF Pro Rounded Bold 14, person icon only (no arrow). */}
      <div className="flex flex-col items-center gap-3 max-md:gap-2 rounded-[16px] border-[1.5px] border-[rgba(28,42,33,0.55)] bg-[#fefefd] p-4 max-md:p-3 text-center shadow-[0_10px_12px_rgba(28,42,33,0.06)] focused:border focused:border-[rgba(28,42,33,0.1)] focused:shadow-[0_2px_4px_rgba(28,42,33,0.04),0_1px_1px_rgba(28,42,33,0.04)]">
        <p className="text-[12px] leading-[18px] tracking-[0.2px] text-[#70706e]">
          Create your free talent profile in under 5 minutes.
        </p>
        <Link to={'/get-started'}>
          <Button
            variant="tertiary"
            size="md"
            leftIcon={<FigmaIcon src={userSvg} w={20} h={20} />}
            className={`h-[38px]! min-h-[38px]! gap-0.5! rounded-[14px]! px-[23px]! py-0! text-[14px]! leading-6! ${COMPACT_SECONDARY_BUTTON}`}
          >
            <span className="max-sm:hidden">Create an account — it&apos;s free</span>
            <span className="sm:hidden">Create an account</span>
          </Button>
        </Link>
      </div>
    </form>
  );
};

// ---- page -------------------------------------------------------------

const LoginPage = () => {
  log('mount');
  // null, or the login method that failed ('phone' | 'email') for the toast copy.
  const [authError, setAuthError] = useState(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const toastTitle = AUTH_FAILURE_TITLE[authError] || AUTH_FAILURE_TITLE.phone;

  return (
    // Outer width is pinned to the Figma frame (1728×1117, node 2849-52564)
    // so the design holds its shape on zoom-out and ultrawide displays
    // instead of stretching across the viewport.
    <section className="relative flex w-full flex-1 min-h-0 overflow-hidden">
      {/* Left column scrolls while the right panel stays fixed at screen height. */}
      <div className="relative flex flex-1 items-start justify-center max-lg:z-10 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-6 py-12 md:py-20 max-md:px-4 max-md:py-4">
        <div className="relative z-10 my-auto flex w-full flex-col items-center justify-center gap-3">
          {authError && (
            <div className="w-full max-w-[700px] lg:sr-only">
              <AuthErrorToast inline title={toastTitle} onClose={() => setAuthError(null)} />
            </div>
          )}
          <LoginForm
            onAuthFailure={(method) => setAuthError(method)}
            onClearAuthFailure={() => authError && setAuthError(null)}
          />
        </div>
      </div>
      <TalentOnboardingPanel
        photoCards={LOGIN_PHOTO_CARDS}
        tutorialShowLabel={false}
        overlayContent={
          <>
            <LoginOverlayCards />
            {authError && <AuthErrorToast title={toastTitle} onClose={() => setAuthError(null)} />}
          </>
        }
        onWatchTutorial={() => setTutorialOpen(true)}
      />
      <LoginTutorialModal isOpen={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </section>
  );
};

export default LoginPage;
