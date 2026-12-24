import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../ui/Button.jsx';
import Captions from '../../ui/Captions.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import WavyDivider from '../../shared/WavyDivider.jsx';
import TextInput from '../../ui/form/TextInput.jsx';
import Select from '../../ui/form/Select.jsx';
import {
  ArrowRightIcon,
  LoadingSpinner,
  PersonIcon,
  Fi20Users,
  MapIcon,
  CalendarIcon,
} from '../../shared/assets.jsx';
import ParentIdentityCapturedModal from './ParentIdentityCapturedModal.jsx';
import { getSignupDraft, saveSignupDraft } from '../../../services/parentSignup.api.js';
import { shapeDob } from '../../../utils/dobInput.js';
import { debug } from '../../../utils/debug.js';
import { AlertDiamondIcon } from '../talentAuth/talentIcons.jsx';
import { AgArrowDown } from '../agency/onboarding/agencyOnboardingIcons.jsx';

const log = debug('ParentIdentitySection');

/*
 * ParentIdentitySection — Step 1 of the parent sign-up wizard.
 * Figma main frame: 2901:81269. Left content column only.
 * Breadcrumb, background glows, and right panel are provided by ParentOnboardingLayout.
 *
 * Form fields (Figma 2901:81409):
 *   Row 1 — 2-col: First Name (required, PersonIcon) | Middle Name (optional, PersonIcon)
 *   Row 2 — 2-col: Last Name (required, PersonIcon)  | Relationship (required, UsersGroupIcon, Select)
 *   Row 3 — 2-col: Gender (required, PersonIcon, Select) | Nationality (optional, MapIcon, Select)
 *   Row 4 — full:  Date of Birth (required, CalendarIcon, placeholder DD-MM-YYYY)
 *
 * On valid submit → navigate to /onboarding/parent-verification (next step).
 * Route: /onboarding/parent-identity
 */

// ── zod schema ────────────────────────────────────────────────────────────

// "31-02-1980" and dates still to come are not a date of birth.
const isPastDate = (raw) => {
  const [d, m, y] = raw.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCDate() === d && date.getUTCMonth() === m - 1 && date.getTime() < Date.now();
};

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional().or(z.literal('')),
  lastName: z.string().min(1, 'Last name is required'),
  relationship: z.string().min(1, 'Please select a relationship'),
  gender: z.string().min(1, 'Please select a gender'),
  nationality: z.string().optional().or(z.literal('')),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .regex(/^\d{2}-\d{2}-\d{4}$/, 'Format must be DD-MM-YYYY')
    .refine(isPastDate, 'Enter a real date of birth'),
});

// ── static data ───────────────────────────────────────────────────────────

const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Guardian',
  'Grandmother',
  'Grandfather',
  'Uncle',
  'Aunt',
  'Sibling',
  'Other',
];

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

const NATIONALITIES = [
  'Ghanaian',
  'Nigerian',
  'Ivorian',
  'Togolese',
  'Burkinabé',
  'Beninese',
  'Liberian',
  'Sierra Leonean',
  'Senegalese',
  'Gambian',
  'Malian',
  'Guinean',
  'Cameroonian',
  'Kenyan',
  'South African',
  'American',
  'British',
  'Canadian',
  'French',
  'German',
  'Chinese',
  'Indian',
  'Other',
];

// ── main component ────────────────────────────────────────────────────────

/*
 * The invited flow (ParentInviteIdentitySection) draws this same step: it passes its own saved answers, where to save them,
 * its option lists and the next page. Without props this is the self-serve step.
 */
const ParentIdentitySection = ({
  step = '03',
  getDraft = getSignupDraft,
  saveDraft = saveSignupDraft,
  relationships = RELATIONSHIPS,
  genders = GENDERS,
  nextPath,
  nextLabel,
}) => {
  log('mount');

  const [showModal, setShowModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    // Coming back to this step keeps what was typed (draft in this tab).
    defaultValues: (() => {
      const d = getDraft();
      return {
        firstName: d.firstName || '',
        middleName: d.middleName || '',
        lastName: d.lastName || '',
        relationship: d.relationship || '',
        gender: d.gender || '',
        nationality: d.nationality || '',
        dateOfBirth: d.dateOfBirth || '',
      };
    })(),
    mode: 'onTouched',
  });

  const onSubmit = async (data) => {
    log('form submit — data:', {
      firstName: data.firstName,
      lastName: data.lastName,
      relationship: data.relationship,
      gender: data.gender,
      nationality: data.nationality,
      dateOfBirth: data.dateOfBirth,
    });
    // Nothing is sent yet: /auth/register takes these details with the account on the review
    // step (services/parentSignup.api.js). Kept in this tab until then.
    saveDraft({
      firstName: data.firstName.trim(),
      middleName: data.middleName?.trim() || '',
      lastName: data.lastName.trim(),
      relationship: data.relationship,
      gender: data.gender,
      nationality: data.nationality || '',
      dateOfBirth: data.dateOfBirth,
    });
    log('identity saved to the draft — opening IdentityCapturedModal');
    setSubmittedData(data);
    setShowModal(true);
  };

  const onError = (errs) => {
    log('form validation failed:', Object.keys(errs));
  };

  return (
    <>
      <div className="flex flex-1 md:min-h-full items-start justify-center overflow-y-auto max-md:overflow-visible px-6 py-12 md:py-20 max-md:px-4 max-md:py-4">
        <div className="md:my-auto xl:relative xl:top-[-3px] flex w-full max-w-[762px] flex-col items-center gap-6 max-md:gap-3">
          {/* Step badge — "03 · Parent Identity" (Figma 2901:85292) */}
          <Captions
            variant="amber"
            items={[{ index: step, label: 'Parent Identity' }]}
            currentIndex={0}
            className="max-md:self-start max-md:px-3 max-md:py-0.5"
          />

          {/* Headline (Figma 2901:81409) */}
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
            className="max-w-[482px] text-center md:mb-[-8px] font-sans text-neutral-darker max-md:self-stretch max-md:text-left max-md:text-[14px]! max-md:leading-5!"
            style={{
              fontSize: 'clamp(0.875rem, 1.2vw, 1rem)',
              lineHeight: 1.5,
              letterSpacing: '0.2px',
            }}
          >
            This information is used to personalise your parent account and communicate with you
            appropriately.
          </p>

          <div className="flex w-full justify-center md:mb-[-8px]">
            <WavyDivider />
          </div>

          {/* ── Form ── */}
          <form
            onSubmit={handleSubmit(onSubmit, onError)}
            noValidate
            className="flex w-full max-w-[698px] flex-col gap-4 max-md:gap-3 md:gap-[7px]"
          >
            {/* Row 1: First Name + Middle Name */}
            <div className="grid w-full grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
              <TextInput
                leftIcon={<PersonIcon />}
                leftIconClassName="text-brand-green"
                label="First Name"
                required
                placeholder="Enter your first name"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <TextInput
                leftIcon={<PersonIcon />}
                leftIconClassName="text-brand-green"
                label="Middle Name"
                labelTrailing="Optional"
                labelTrailingClassName="text-brand-green font-medium"
                placeholder="Enter your middle name"
                error={errors.middleName?.message}
                {...register('middleName')}
              />
            </div>

            {/* Row 2: Last Name + Relationship */}
            <div className="grid w-full grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
              <TextInput
                leftIcon={<PersonIcon />}
                leftIconClassName="text-brand-green"
                label="Last Name"
                required
                placeholder="Enter your last name"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
              <Controller
                name="relationship"
                control={control}
                render={({ field }) => {
                  log('relationship field render, value:', field.value);
                  return (
                    <Select
                      chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                      leftIcon={<Fi20Users />}
                      leftIconClassName="text-brand-green"
                      label="Relationship"
                      required
                      placeholder="Select your relationship"
                      options={relationships}
                      value={field.value}
                      onChange={(val) => {
                        log('relationship changed to:', val);
                        field.onChange(val);
                      }}
                      error={errors.relationship?.message}
                    />
                  );
                }}
              />
            </div>

            {/* Row 3: Gender + Nationality */}
            <div className="grid w-full grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
              <Controller
                name="gender"
                control={control}
                render={({ field }) => {
                  log('gender field render, value:', field.value);
                  return (
                    <Select
                      chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                      leftIcon={<PersonIcon />}
                      leftIconClassName="text-brand-green"
                      label="Gender"
                      required
                      placeholder="Select your Gender"
                      options={genders}
                      value={field.value}
                      onChange={(val) => {
                        log('gender changed to:', val);
                        field.onChange(val);
                      }}
                      error={errors.gender?.message}
                    />
                  );
                }}
              />
              <Controller
                name="nationality"
                control={control}
                render={({ field }) => {
                  log('nationality field render, value:', field.value);
                  return (
                    <Select
                      chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                      leftIcon={<MapIcon />}
                      leftIconClassName="text-brand-green"
                      label="Nationality"
                      placeholder="Select your Nationality"
                      options={NATIONALITIES}
                      value={field.value}
                      onChange={(val) => {
                        log('nationality changed to:', val);
                        field.onChange(val);
                      }}
                      error={errors.nationality?.message}
                      searchable
                    />
                  );
                }}
              />
            </div>

            {/* Row 4: Date of Birth — full width */}
            <TextInput
              leftIcon={<CalendarIcon />}
              leftIconClassName="text-brand-green"
              label="Date of Birth"
              required
              placeholder="DD-MM-YYYY"
              helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
              helperText="Enter your day, month, then year — we'll route you to the right experience."
              error={errors.dateOfBirth?.message}
              inputMode="numeric"
              {...register('dateOfBirth', {
                // The dashes are added while typing, so "04041980" works too.
                onChange: (e) =>
                  setValue('dateOfBirth', shapeDob(e.target.value), {
                    shouldValidate: true,
                  }),
              })}
            />

            {/* CTA */}
            <StickyActionBar bleed={16}>
              {/* Figma: grey + disabled until the form is valid, then green. While saving
                  the label stays "Fill In Your Details" with a spinner (Figma 'Active'). */}
              <Button
                type="submit"
                size="lg"
                disabled={!isValid || isSubmitting}
                state={isSubmitting ? 'active' : undefined}
                aria-busy={isSubmitting || undefined}
                leftIcon={isSubmitting ? <LoadingSpinner stroke="#FEF1E7" /> : undefined}
                rightIcon={<ArrowRightIcon />}
                className="mt-2 w-full justify-center not-aria-busy:disabled:!text-[#4a4a4a] md:mt-[50px]"
              >
                Fill In Your Details
              </Button>
            </StickyActionBar>
          </form>

          {/* Footer */}
          <p className="font-sans text-sm text-neutral-darker md:mt-[-7px] max-md:text-[13px]">
            Already have an account?{' '}
            <Link
              to="/onboarding/parent-login"
              className="font-semibold underline-offset-2 hover:underline focus-visible:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
              style={{ color: '#387440' }}
            >
              Log in Instead
            </Link>
          </p>
        </div>
      </div>

      {/* Success modal — shown after valid form submission */}
      {showModal && submittedData && (
        <ParentIdentityCapturedModal
          data={submittedData}
          nextPath={nextPath}
          nextLabel={nextLabel}
          onClose={() => {
            log('modal closed');
            setShowModal(false);
          }}
        />
      )}
    </>
  );
};

export default ParentIdentitySection;
