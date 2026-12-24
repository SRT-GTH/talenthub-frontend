import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../ui/Button.jsx';
import StickyActionBar from '../../ui/form/StickyActionBar.jsx';
import TextInput from '../../ui/form/TextInput.jsx';
import Select from '../../ui/form/Select.jsx';
import {
  ArrowRightIcon,
  LoadingSpinner,
  PersonIcon,
  LocationIcon,
  MapPinIconTwo,
  ShareAlertDiamondIcon,
} from '../../shared/assets.jsx';
import IdentityCapturedModal from './IdentityCapturedModal.jsx';
import { CTA_CLASS, LoginInstead, StepHead } from './onboardingParts.jsx';
import { useAdminAreas } from '../../../hooks/useAdminAreas.js';
import { debug } from '../../../utils/debug.js';
import { getInstitutionDraft, saveInstitutionDraft } from '../../../services/institution.api.js';

const log = debug('YourInstitutionSection');

/*
 * YourInstitutionSection — Step 1 of the institution bulk-onboarding wizard.
 * Figma frames: 2968:24734 (container), 2972:71456 (empty), 2972:72682 (filled),
 *               2972:74318 (save & continue), 2972:75943 (modal open).
 *
 * This component renders the LEFT content column only. The outer <section>,
 * background glow ellipses, breadcrumb, and InstitutionRightPanel are all
 * provided by InstitutionOnboardingLayout.
 *
 * Form fields (Figma 2972:72229–72260):
 *   Row 1 — 2-col: Legal / Official Name  |  Trading / Commercial Name (optional)
 *   Row 2 — full:  Institution Type
 *   Row 3 — 2-col: Region  |  District (disabled until Region selected)
 *
 * The button is grey until the form is valid (Figma 2972:71456), then green. On valid submit → IdentityCapturedModal opens.
 * "Continue To Contact Details" in the modal → /onboarding/institution/contact.
 *
 * Route: /onboarding/institution/your-institution
 */

// ── zod schema ────────────────────────────────────────────────────────────

const schema = z.object({
  legalName: z
    .string()
    .min(3, 'Must be at least 3 characters')
    .max(200, 'Must be 200 characters or fewer'),
  tradingName: z.string().max(200, 'Must be 200 characters or fewer').optional().or(z.literal('')),
  institutionType: z.string().min(1, 'Please select an institution type'),
  region: z.string().min(1, 'Please select a region'),
  district: z.string().min(1, 'Please select a district'),
});

// ── static data ───────────────────────────────────────────────────────────

const INSTITUTION_TYPES = [
  'University',
  'College of Education',
  'Technical / Polytechnic University',
  'Senior High School (SHS)',
  'Junior High School (JHS)',
  'Primary School',
  'Vocational / Technical Institute',
  'International School',
  'Private School',
  'Other',
];

// ── main component ────────────────────────────────────────────────────────

const YourInstitutionSection = () => {
  log('mount');

  const [showModal, setShowModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    // Pre-fill from the draft when the user comes back to edit.
    defaultValues: {
      legalName: '',
      tradingName: '',
      institutionType: '',
      region: '',
      district: '',
      ...(getInstitutionDraft().institution || {}),
    },
    mode: 'onTouched' /* validate after first blur, then on every change */,
  });

  const selectedRegion = watch('region');

  // Regions and districts (canonical names) from the location API.
  const { regionOptions: REGION_OPTIONS, districtOptions: areaDistricts } =
    useAdminAreas(selectedRegion);
  const districtOptions = selectedRegion ? areaDistricts : [];

  log('districtOptions count:', districtOptions.length, 'for region:', selectedRegion);

  // Submit: keep the answers in the draft, then open the modal.
  const onSubmit = async (data) => {
    log('form submit — data:', {
      legalName: data.legalName,
      institutionType: data.institutionType,
      region: data.region,
      district: data.district,
    });
    // Kept in the draft until the account is created on the Activate step.
    saveInstitutionDraft({ institution: data });
    log('submit success — opening IdentityCapturedModal');
    setSubmittedData(data);
    setShowModal(true);
  };

  const onError = (errs) => {
    log('form validation failed:', Object.keys(errs));
  };

  return (
    /* flex-1 fills the space beside InstitutionRightPanel in InstitutionOnboardingLayout */
    <div className="flex flex-1 items-start justify-center px-6 py-12 md:py-16 max-md:px-4 max-md:py-4">
      <div className="flex w-full max-w-[698px] flex-col items-center gap-[18px] max-md:gap-3">
        <StepHead
          index="01"
          label="Institution Setup"
          title={
            <>
              Tell us about your <span className="text-brand-green">institution.</span>
            </>
          }
        >
          This builds your trusted identity on GTH seen by schools, companies, and opportunities
          matched to you. All fields marked with * are required.
        </StepHead>

        {/* ── Form ── */}
        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          noValidate
          className="flex w-full flex-col gap-2 max-md:gap-3"
        >
          {/* Row 1: Legal Name + Trading Name — 2-col grid */}
          <div className="grid w-full grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
            <TextInput
              leftIcon={<PersonIcon className="text-brand-green" />}
              label="Legal Institution Name"
              required
              placeholder="Enter the name of your institution"
              error={errors.legalName?.message}
              autoComplete="organization"
              {...register('legalName')}
            />
            <TextInput
              leftIcon={<PersonIcon className="text-brand-green" />}
              label="Trading / Common Name"
              labelTrailing="Optional"
              placeholder="Enter your Institution"
              error={errors.tradingName?.message}
              autoComplete="off"
              {...register('tradingName')}
            />
          </div>

          {/* Row 2: Institution Type — full width */}
          <Controller
            name="institutionType"
            control={control}
            render={({ field }) => {
              log('institutionType field render, value:', field.value);
              return (
                <Select
                  leftIcon={<PersonIcon className="text-brand-green" />}
                  label="Institution Type"
                  required
                  placeholder="Select your institution"
                  options={INSTITUTION_TYPES}
                  value={field.value}
                  onChange={(val) => {
                    log('institutionType changed to:', val);
                    field.onChange(val);
                  }}
                  error={errors.institutionType?.message}
                  searchable
                />
              );
            }}
          />

          {/* Row 3: Region + District — 2-col grid */}
          <div className="grid grid-cols-1 gap-4 max-md:gap-3 sm:grid-cols-2">
            <Controller
              name="region"
              control={control}
              render={({ field }) => {
                log('region field render, value:', field.value);
                return (
                  <Select
                    leftIcon={<LocationIcon />}
                    label="Region"
                    required
                    placeholder="Select Region"
                    options={REGION_OPTIONS}
                    value={field.value}
                    onChange={(val) => {
                      log('region changed to:', val);
                      // A new region empties the district; a saved draft keeps both.
                      if (val !== field.value) {
                        setValue('district', '', { shouldValidate: isValid, shouldDirty: false });
                      }
                      field.onChange(val);
                    }}
                    error={errors.region?.message}
                    searchable
                  />
                );
              }}
            />

            <Controller
              name="district"
              control={control}
              render={({ field }) => {
                const isDisabled = !selectedRegion;
                log(
                  'district field render, disabled:',
                  isDisabled,
                  'options:',
                  districtOptions.length
                );
                return (
                  <Select
                    leftIcon={<MapPinIconTwo className="text-brand-green" />}
                    label="District"
                    required
                    placeholder="Select District"
                    helperText={isDisabled ? 'Select a region first' : undefined}
                    helperIcon={isDisabled ? <ShareAlertDiamondIcon /> : undefined}
                    options={districtOptions}
                    value={field.value}
                    onChange={(val) => {
                      log('district changed to:', val);
                      field.onChange(val);
                    }}
                    disabled={isDisabled}
                    error={errors.district?.message}
                    searchable={districtOptions.length > 8}
                  />
                );
              }}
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
              Fill In Your Institutional Details
            </Button>
          </StickyActionBar>

          <LoginInstead />
        </form>
      </div>

      {/* Identity Captured modal — rendered after successful submit */}
      {showModal && submittedData && (
        <IdentityCapturedModal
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

export default YourInstitutionSection;
