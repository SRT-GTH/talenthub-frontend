import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneInput, TextInput } from '../../../ui/form';
import Checkbox from '../../../ui/form/Checkbox.jsx';
import { debug } from '../../../../utils/debug.js';
import InstitutionSignUpHeading from './InstitutionSignUpHeading.jsx';
import { VERIFY } from './data/institutionOnboardingData.js';
import { ArrowRightIcon, MailIcon, ShieldIcon } from './institutionOnboardingIcons.jsx';
import { LANDING_ROUTES } from '../../../../constants/landingRoutes.js';
import { CONSENT_KEYS, validateContact } from './signUpValidation.js';

const log = debug('InstitutionVerifyForm');

/*
 * InstitutionVerifyForm — step 04 "Confirm your email." (the page under the dialogs of Figma 11.1.1b 8589:932, b2 8744:428424 and d 8589:1937): contact phone (SMS verification),
 * office line (optional, "Leave blank if it’s the same number"), work email (Email verification) and the full-width "Send verification code" button
 * (+ "Already have an account? Log in instead"). Real controlled fields with client-side validation (signUpValidation.js); a valid form calls
 * onSend({phone, office, email}) (the page sends the email code). The email starts as the work email of step 03.
 * Three boxes above the button (not drawn in Figma; Gubli, 2026-12-24): privacy policy, data processing (Act 843), authority to register. None starts
 * ticked, all are required before the code is sent, and each stores the time it was really ticked (CONSENT_KEYS). There is no terms box: no school
 * terms text is approved yet.
 * Props: initial ({phone, office, email}), verified ("Email verified" status next to the step pill), busy, error (from sending the code), onSend, onBack.
 */

const CONSENT_LABELS = {
  privacyAcceptedAt: (
    <>
      I agree to the{' '}
      <Link
        to={LANDING_ROUTES.privacy}
        target="_blank"
        rel="noopener"
        className="font-semibold text-[#387440] underline underline-offset-2"
      >
        Privacy Policy
        <span className="sr-only"> (opens in a new tab)</span>
      </Link>
    </>
  ),
  dataProcessingAcceptedAt:
    'I consent to Ghana Talent Hub processing my data under Ghana DPA (Act 843).',
  authorisationConfirmedAt:
    'I confirm that I am authorised to register this institution and that all information provided is accurate and complete.',
};

const InstitutionVerifyForm = ({
  initial,
  verified = false,
  busy = false,
  error,
  onSend,
  onBack,
}) => {
  const [values, setValues] = useState({ phone: '', office: '', email: '', ...(initial || {}) });
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const set = (key) => (e) => {
    setValues((s) => ({ ...s, [key]: e.target.value }));
    setErrors((s) => ({ ...s, [key]: undefined }));
  };
  const tick = (key) => (e) => {
    const at = e.target.checked ? new Date().toISOString() : '';
    setValues((s) => ({ ...s, [key]: at }));
    setErrors((s) => ({ ...s, [key]: undefined }));
  };
  const submit = (e) => {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length) {
      log('invalid', { keys: Object.keys(found) });
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    if (busy) return;
    log('send code');
    onSend?.(values);
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      aria-label="Verify your email"
      className="flex w-full max-w-[696px] flex-col gap-[24px]"
    >
      <InstitutionSignUpHeading
        step={VERIFY.eyebrow}
        label={VERIFY.eyebrowLabel}
        title={VERIFY.title}
        lead={VERIFY.lead}
        status={verified ? 'Email verified' : undefined}
      />
      <div className="grid grid-cols-1 gap-x-[16px] gap-y-[8px] sm:grid-cols-2">
        <PhoneInput
          label="Contact phone"
          required
          labelTrailing="SMS verification"
          value={values.phone}
          onChange={set('phone')}
          error={errors.phone}
          type="tel"
          autoComplete="tel-national"
        />
        <PhoneInput
          label="Office line"
          labelTrailing="Optional"
          helperText="Leave blank if it’s the same number"
          value={values.office}
          onChange={set('office')}
          error={errors.office}
          type="tel"
        />
        <TextInput
          className="sm:col-span-2"
          label="Work email"
          required
          labelTrailing="Email verification"
          type="email"
          leftIcon={<MailIcon />}
          leftIconClassName="text-[#387440]"
          helperText={VERIFY.helper}
          value={values.email}
          onChange={set('email')}
          error={errors.email}
          autoComplete="email"
        />
      </div>
      <div className="flex flex-col gap-[16px]">
        {CONSENT_KEYS.map((key) => (
          <Checkbox
            key={key}
            name={key}
            required
            label={CONSENT_LABELS[key]}
            checked={Boolean(values[key])}
            onChange={tick(key)}
            error={errors[key]}
          />
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[698px] flex-col items-center gap-[8px]">
        <p
          role="alert"
          className="m-0 font-sans text-[14px] leading-[20px] text-danger empty:hidden"
        >
          {error}
        </p>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[56px] w-full items-center justify-center gap-[8px] rounded-[14px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[40px] py-[16px] font-sans text-[16px] leading-[24px] font-bold tracking-[0.1px] text-white shadow-[0_4px_0_#2a5730] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] disabled:opacity-70"
        >
          <MailIcon className="size-[20px]" />
          {busy ? 'Sending…' : 'Send verification code'}
          <ArrowRightIcon className="size-[20px]" />
        </button>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[24px] font-sans text-[14px] font-semibold text-[#387440]"
          >
            Back to your institution’s details
          </button>
        ) : null}
        <p className="m-0 flex items-center gap-[4px] font-sans text-[10px] max-lg:text-[12px] leading-[16px] tracking-[0.2px] text-[#959592]">
          <ShieldIcon className="size-[12px] text-[#387440]" />
          {VERIFY.domainNote}
        </p>
        <p className="m-0 flex items-center gap-[4px] font-sans text-[14px] leading-[20px] tracking-[0.2px] text-[#737373]">
          Already have an account?
          <Link
            to="/login"
            className="inline-flex min-h-[24px] items-center font-semibold tracking-[0.1px] text-[#387440] no-underline"
          >
            Log in instead
          </Link>
        </p>
      </div>
    </form>
  );
};

export default InstitutionVerifyForm;
