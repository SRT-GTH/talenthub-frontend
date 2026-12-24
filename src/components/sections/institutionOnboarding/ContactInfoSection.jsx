import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { passwordError } from '../recruiterOnboarding/profile/profileValidation.js';
import Button from '../../ui/Button.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import TextInput from '../../ui/form/TextInput.jsx';
import PhoneInput from '../../ui/form/PhoneInput.jsx';
import PasswordInput from '../../ui/form/PasswordInput.jsx';
import {
  ArrowRightIcon,
  LoadingSpinner,
  UserIcon,
  BriefcaseIcon,
  MailIcon,
  ShareAlertDiamondIcon,
} from '../../shared/assets.jsx';
import ContactVerificationModal from './ContactVerificationModal.jsx';
import { CTA_CLASS, LoginInstead, StepHead } from './onboardingParts.jsx';
import { debug } from '../../../utils/debug.js';
import ApiErrorNote from '../../shared/ApiErrorNote.jsx';
import { getApiErrorMessage } from '../../../services/apiErrors.js';
import {
  getInstitutionDraft,
  saveInstitutionDraft,
  setContactPassword,
  sendContactCode,
} from '../../../services/institution.api.js';
import { splitFullName } from '../../../services/onboardingMappers.js';

const log = debug('ContactInfoSection');

/*
 * ContactInfoSection — Step 2 of the institution bulk-onboarding wizard.
 * Figma frames: 2972:76072 (form), 2972:76088 (modal open).
 *
 * This component renders the LEFT content column only. The outer section,
 * background glow ellipses, breadcrumb, and InstitutionRightPanel are
 * provided by InstitutionOnboardingLayout.
 *
 * Form fields (2-col grid rows):
 *   Row 1 — Full Name  |  Role / Title
 *   Row 2 — Phone Number (PhoneInput)  |  Email Address (TextInput)
 *   Row 3 — Password (PasswordInput)   |  Confirm Password (PasswordInput)
 *
 * On valid submit → 600ms loading state → ContactVerificationModal opens.
 * Success state in the modal navigates to /onboarding/institution/programme.
 *
 * Route: /onboarding/institution/contact
 */

// ── zod schema ────────────────────────────────────────────────────────────

const schema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Must be at least 2 characters')
      .max(100, 'Must be 100 characters or fewer'),
    roleTitle: z
      .string()
      .min(1, 'Please enter your role or title')
      .max(100, 'Must be 100 characters or fewer'),
    phoneNumber: z.string().min(7, 'Enter a valid phone number').max(20, 'Number is too long'),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .superRefine((pw, ctx) => {
        // Rule from docs/wiki/user-stories/GTH_Onboarding_v1.3_POST_REVIEW_1.md: min 8 chars, 1 upper, 1 lower, 1 number.
        const message = passwordError(pw);
        if (message) ctx.addIssue({ code: 'custom', message });
      }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── main component ────────────────────────────────────────────────────────

const ContactInfoSection = () => {
  log('mount');

  const [showModal, setShowModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [apiError, setApiError] = useState('');
  const savedContact = getInstitutionDraft().contact || {};

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    // Pre-fill from the draft (never the password: it is not stored).
    defaultValues: {
      fullName: savedContact.fullName || '',
      roleTitle: savedContact.roleTitle || '',
      phoneNumber: savedContact.phoneNumber || '',
      email: savedContact.email || '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  // Derive passwords-match state for the confirm field success hint.
  const passwordVal = watch('password');
  const confirmVal = watch('confirmPassword');
  const passwordsMatch =
    Boolean(passwordVal) &&
    Boolean(confirmVal) &&
    passwordVal === confirmVal &&
    !errors.confirmPassword;
  log('passwords match:', passwordsMatch);

  const emailError = errors.email?.message;

  // Submit: short delay to show loading state, then open modal.
  const onSubmit = async (data) => {
    log('form submit', { email: data.email, roleTitle: data.roleTitle });
    setApiError('');
    const { password, confirmPassword: _ignored, ...contact } = data;
    saveInstitutionDraft({ contact });
    setContactPassword(password);
    try {
      const res = await sendContactCode({
        email: contact.email.trim(),
        firstName: splitFullName(contact.fullName).first,
      });
      log('code sent — opening ContactVerificationModal');
      setSubmittedData({ ...contact, maskedEmail: res.maskedEmail });
      setShowModal(true);
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    }
  };

  const onError = (errs) => {
    log('form validation failed:', Object.keys(errs));
  };

  return (
    /* flex-1 fills the space beside InstitutionRightPanel */
    <div className="flex flex-1 items-start justify-center px-6 py-12 md:py-16 max-md:px-4 max-md:py-4">
      <div className="flex w-full max-w-[698px] flex-col items-center gap-[18px] max-md:gap-3">
        <StepHead
          index="02"
          label="Contact"
          title={
            <>
              Who&apos;s the primary <span className="text-brand-green">contact?</span>
            </>
          }
        >
          This person manages the account, receives credentials, is GTH&apos;s contact, and uploads
          students.
        </StepHead>

        {/* ── Form ── */}
        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          noValidate
          className="flex w-full flex-col gap-2 max-md:gap-3"
        >
          {/* Row 1: Full Name + Role / Title */}
          <div className="grid grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
            <TextInput
              leftIcon={<UserIcon />}
              label="Full Name"
              required
              placeholder="Enter your full name"
              error={errors.fullName?.message}
              autoComplete="name"
              {...register('fullName')}
            />
            <TextInput
              leftIcon={<BriefcaseIcon />}
              label="Role / Title"
              required
              placeholder="Enter your role title"
              error={errors.roleTitle?.message}
              autoComplete="organization-title"
              {...register('roleTitle')}
            />
          </div>

          {/* Row 2: Phone Number + Email Address */}
          <div className="grid grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
            {/* No "SMS verification" label (Figma has one): the code goes to the email, SMS is off. */}
            <Controller
              name="phoneNumber"
              control={control}
              render={({ field }) => {
                log('phoneNumber render, value:', field.value);
                return (
                  <PhoneInput
                    label="Phone Number"
                    required
                    placeholder="24 000 0000"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={errors.phoneNumber?.message}
                  />
                );
              }}
            />

            <TextInput
              leftIcon={<MailIcon />}
              label="Email Address"
              required
              labelTrailing="Email verification"
              type="email"
              placeholder="you@example.com"
              /* Show the diamond-icon helper text only when no error is present.
                 When error is set, Field's default AlertIcon + danger colour take over. */
              helperText={
                emailError ? undefined : 'Important: your verification code will be sent here'
              }
              helperIcon={emailError ? undefined : <ShareAlertDiamondIcon />}
              helperIconClassName={emailError ? undefined : 'text-brand-green'}
              helperTextClassName={emailError ? undefined : 'text-brand-green'}
              error={emailError}
              autoComplete="email"
              inputMode="email"
              {...register('email')}
            />
          </div>

          {/* Row 3: Password + Confirm Password */}
          <div className="grid grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
            <PasswordInput
              label="Password"
              required
              placeholder="Create a password"
              error={errors.password?.message}
              autoComplete="new-password"
              {...register('password')}
            />
            <PasswordInput
              label="Retype Password"
              required
              placeholder="Re-enter password"
              successText={passwordsMatch ? 'Passwords match' : undefined}
              error={errors.confirmPassword?.message}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
          </div>

          {/* Save & Continue CTA */}
          <StickyActionBar bleed={16}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!isValid || isSubmitting}
              state={isSubmitting ? 'active' : undefined}
              leftIcon={isSubmitting ? <LoadingSpinner stroke="#FEF1E7" /> : undefined}
              rightIcon={<ArrowRightIcon />}
              className={`mt-[clamp(24px,10vh,112px)] max-md:mt-0 ${CTA_CLASS}`}
              aria-busy={isSubmitting}
            >
              Fill In Your Contact Details
            </Button>
          </StickyActionBar>

          <LoginInstead />
        </form>
        <ApiErrorNote message={apiError} />
      </div>

      {/* Contact Verification modal — rendered after successful submit */}
      {showModal && submittedData && (
        <ContactVerificationModal
          data={submittedData}
          onClose={() => {
            log('modal closed without continuing');
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default ContactInfoSection;
