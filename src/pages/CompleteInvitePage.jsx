import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import NoticeScreen, { NoticeLink } from '../components/shared/NoticeScreen.jsx';
import PublicPageFrame from '../components/shared/PublicPageFrame.jsx';
import { apiMessage, completeInvite, inviteInfo } from '../services/institutionPortal.api.js';
import { debug } from '../utils/debug.js';

const log = debug('CompleteInvitePage');

/*
 * /auth/complete-invite/:token — the link in an organisation's invite email (a school adding a student or a staff member, or any organisation adding a
 * member). GET /api/institution-signup/invite/:token says who invited them and whether the link still works; the person chooses a password (8+ characters
 * with a number or symbol) and, when the invite has no phone number (or, for a school's SMS invite, no email), adds it. POST /api/users/complete-invite/:token
 * creates the account; they then sign in at /login, where school staff land in the school portal and students on their own home. If the email or phone they
 * add already has a GTH account (409 USER_EXISTS / PHONE_TAKEN / CONTACT_TAKEN), they are offered "Sign in to that account" instead (ADR-12): the school's
 * request to link then waits on that account.
 * An invite that cannot be used (not valid, already used, cancelled, paused by a parent or guardian, expired) or that could not be looked up shows a
 * NoticeScreen with the way out.
 * Preview any of those without an invite: /auth/complete-invite/demo?state=not-found | used | cancelled | paused | expired | error.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TAKEN = ['USER_EXISTS', 'PHONE_TAKEN', 'CONTACT_TAKEN'];

const RULE = /[^A-Za-z]/;
const REASON = {
  'not-found': {
    kind: 'warning',
    title: 'This invite link isn’t valid',
    text: 'Check that you opened the whole link from the email. If the link was split over two lines, copy and paste all of it.',
  },
  used: {
    kind: 'done',
    title: 'This invite was already used',
    text: 'Your account is set up. Sign in with the email address the invite was sent to.',
  },
  cancelled: {
    kind: 'warning',
    title: 'This invite was cancelled',
    text: 'Whoever invited you withdrew it. Ask them to send a new one.',
  },
  // Round 2 (ADR-13): a parent or guardian opted the student out before the account was set up
  paused: {
    kind: 'warning',
    title: 'This account is paused',
    text: 'Your parent or guardian paused this account. Ask them, or your school, if you have questions.',
  },
  expired: {
    kind: 'expired',
    title: 'This invite has expired',
    text: 'Invite links stop working after a while. Ask whoever invited you to send it again.',
  },
};

const Field = ({ id, label, type = 'text', value, onChange, autoComplete, hint, placeholder }) => (
  <label htmlFor={id} className="flex flex-col gap-[6px]">
    <span className="text-[14px] font-semibold text-[#1c2a21]">{label}</span>
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={autoComplete}
      className="h-[44px] rounded-[10px] border border-[#d4d4d4] bg-white px-[12px] text-[15px] outline-none focus:border-[#387440] focus:ring-2 focus:ring-[#387440]/20"
      aria-describedby={hint ? `${id}-hint` : undefined}
    />
    {hint ? (
      <span id={`${id}-hint`} className="text-[13px] text-[#6b7280]">
        {hint}
      </span>
    ) : null}
  </label>
);

const CompleteInvitePage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demoState = token === 'demo' ? params.get('state') : null;
  const [info, setInfo] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [taken, setTaken] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const load = useCallback(async () => {
    if (demoState) {
      log('demo state', demoState);
      if (demoState === 'error') setLoadError('The service did not answer.');
      else setInfo({ valid: false, reason: demoState });
      return;
    }
    try {
      setInfo(await inviteInfo(token));
    } catch (err) {
      const status = err?.response?.status;
      // A malformed or unknown token comes back as a 4xx without a readable message ("Request failed with status code 422"):
      // show the same "not valid" screen as an unknown invite, with its way out to sign in.
      if (status >= 400 && status < 500 && !err?.response?.data?.message) {
        log('invite lookup rejected the token:', status);
        setInfo({ valid: false, reason: 'not-found' });
        return;
      }
      log.error('invite lookup failed:', status, err?.message);
      setLoadError(apiMessage(err));
    }
  }, [token, demoState]);

  useEffect(() => {
    load();
  }, [load]);

  const phoneDigits = phone.replace(/\D/g, '');
  const problem =
    info?.needsEmail && email && !EMAIL.test(email.trim())
      ? 'Enter a valid email address.'
      : info?.needsPhone && phone && phoneDigits.length < 9
        ? 'Enter your full phone number.'
        : password && password.length < 8
          ? 'Use at least 8 characters.'
          : password && !RULE.test(password)
            ? 'Add a number or symbol.'
            : confirm && confirm !== password
              ? 'The two passwords are not the same.'
              : '';
  const ready =
    password &&
    confirm &&
    (!info?.needsPhone || phoneDigits.length >= 9) &&
    (!info?.needsEmail || EMAIL.test(email.trim())) &&
    !problem;

  const submit = async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    setTaken(false);
    try {
      await completeInvite(token, {
        password,
        phoneNumber: info.needsPhone ? phone : undefined,
        email: info.needsEmail ? email : undefined,
      });
      setDone(true);
    } catch (err) {
      setError(apiMessage(err));
      setTaken(TAKEN.includes(err?.response?.data?.type));
      setBusy(false);
    }
  };

  const what =
    info?.kind === 'staff'
      ? `join ${info.organisation} on Ghana Talent Hub as ${info.role ? info.role.toLowerCase() : 'staff'}`
      : info?.kind === 'student'
        ? `join Ghana Talent Hub as a student of ${info.organisation}`
        : `join ${info?.organisation} on Ghana Talent Hub`;

  if (loadError) {
    return (
      <NoticeScreen
        kind="expired"
        title="We couldn’t open this invite"
        message={`${loadError} Check your connection and try again.`}
        actions={
          <div className="flex flex-wrap justify-center gap-[10px]">
            <button
              type="button"
              onClick={() => {
                log('retry invite lookup');
                setLoadError('');
                load();
              }}
              className="h-[44px] cursor-pointer rounded-[10px] border-0 bg-[#387440] px-[18px] font-sans text-[15px] font-semibold text-white"
            >
              Try again
            </button>
            <NoticeLink to="/login">Go to sign in</NoticeLink>
          </div>
        }
      />
    );
  }
  if (info && !info.valid) {
    const r = REASON[info.reason] || REASON['not-found'];
    log('invite cannot be used:', info.reason);
    return (
      <NoticeScreen
        kind={r.kind}
        title={r.title}
        message={r.text}
        actions={<NoticeLink to="/login">Go to sign in</NoticeLink>}
      />
    );
  }

  return (
    <PublicPageFrame width="sm">
      {!info ? (
        <p role="status" className="m-0 text-[14px] text-[#595959]">
          Opening your invite…
        </p>
      ) : done ? (
        <>
          <h1 className="m-0 text-[24px] leading-[30px] font-semibold text-[#1c2a21]">
            Your account is ready
          </h1>
          <p className="m-0 text-[15px] leading-[24px] text-[#4b5563]">
            Sign in with {info.needsEmail ? email.trim() : info.email} and the password you just
            chose.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="h-[46px] cursor-pointer rounded-[10px] bg-[#387440] px-[16px] text-[15px] font-semibold text-white"
          >
            Sign in
          </button>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-[8px]">
            <h1 className="m-0 text-[26px] leading-[32px] font-semibold text-[#1c2a21]">
              {info.firstName ? `Welcome, ${info.firstName}` : 'Welcome'}
            </h1>
            <p className="m-0 text-[15px] leading-[24px] text-[#4b5563]">
              You’ve been invited to {what}.{' '}
              {info.needsEmail
                ? `Add your email and choose a password to set up your account${info.phone ? ` for ${info.phone}` : ''}.`
                : `Choose a password to set up your account for ${info.email}.`}
            </p>
          </div>
          <form onSubmit={submit} className="flex flex-col gap-[16px]" noValidate>
            {info.needsEmail ? (
              <Field
                id="invite-email"
                label="Your email address"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                placeholder="you@example.com"
                hint="Your own email. You sign in with it."
              />
            ) : null}
            {info.needsPhone ? (
              <Field
                id="invite-phone"
                label="Your phone number"
                type="tel"
                value={phone}
                onChange={setPhone}
                autoComplete="tel"
                placeholder="024 123 4567"
                hint="Your own number. We use it to keep your account safe."
              />
            ) : null}
            <Field
              id="invite-password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              hint="At least 8 characters, with a number or symbol."
            />
            <Field
              id="invite-confirm"
              label="Confirm password"
              type="password"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
            />
            {problem || error ? (
              <p role="alert" className="m-0 text-[14px] text-[#b42318]">
                {error || problem}{' '}
                {taken ? (
                  <Link to="/login" className="font-semibold text-[#387440] underline">
                    Sign in to that account
                  </Link>
                ) : null}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={!ready || busy}
              className="h-[46px] cursor-pointer rounded-[10px] bg-[#387440] px-[16px] text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Setting up your account…' : 'Set up my account'}
            </button>
          </form>
        </>
      )}
    </PublicPageFrame>
  );
};

export default CompleteInvitePage;
