import addrCheck from '../../assets/talent-onboarding/addr-check-circle.svg';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiErrorNote from '../../components/shared/ApiErrorNote.jsx';
import { getApiErrorMessage } from '../../services/apiErrors.js';
import { captureStep } from '../../services/onboarding.api.js';
import { getDistricts, getRegions, getTowns } from '../../services/location.api.js';
import Button from '../../components/ui/Button.jsx';
import { TextInput, Select, StickyActionBar } from '../../components/ui/form';
import WavyDivider from '../../components/shared/WavyDivider.jsx';
import OnboardingHeader from '../../components/shared/OnboardingHeader.jsx';
import TalentOnboardingPanel from '../../components/sections/talentAuth/TalentOnboardingPanel.jsx';
import {
  TALENT_CONTACT_PHOTO_CARDS,
  TalentContactOverlay,
} from '../../components/sections/talentAuth/TalentContactPanelContent.jsx';
import { ArrowRightIcon, LoadingSpinner } from '../../components/shared/assets.jsx';
import {
  CloseIcon,
  MapIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SuccessCheckIcon,
  TALENT_ASTERISK,
  AlertDiamondIcon,
} from '../../components/sections/talentAuth/talentIcons.jsx';
import { debug } from '../../utils/debug.js';
import { AgArrowDown } from '../../components/sections/agency/onboarding/agencyOnboardingIcons.jsx';
import StepEyebrow from '../../components/sections/talentAuth/StepEyebrow.jsx';

const log = debug('OnboardingAddressPage');

/*
 * OnboardingAddressPage — Step 04 of the talent onboarding flow.
 * Maps to user story US-1.1.1-04 ("Capture Talent Address"). Route:
 * /onboarding/address.
 *
 * Figma sources:
 *   2403:27731 — default empty state (4 fields in v1)
 *   2418:41754 — error state (6 fields in v2)
 *   2424:42470 — filled state (6 fields)
 *   2426:43114 — loader A (button-inline submit spinner)
 *   2426:43585 — loader B (post-success modal)
 *
 * Frame discrepancy: the default (v1) frame shows 4 fields in 2x2;
 * the error/filled/loader frames (v2) show 6 fields in 2x3. We build
 * the v2 shape (6 fields) since it matches the success-modal summary
 * rows and is the more recent design.
 *
 * Layout:
 *   ┌────────────────────────────────────────────┐
 *   │ Region*           │ District*              │ (disabled until Region)
 *   │ Town/City*        │ Digital Address* (GH-) │
 *   │ Community / Area  │ Nearby Landmark        │ (both optional)
 *   └────────────────────────────────────────────┘
 *
 * On submit, the page briefly shows the button-inline LoadingSpinner,
 * then mounts the "Address confirmed" modal. Dismissing the modal
 * navigates to the next onboarding step (/education, scaffolded but
 * not yet built — falls back to /welcome until that ships).
 */

// ---- option data ------------------------------------------------------

// Regions, districts and town suggestions come from GET /api/location/hierarchy (services/location.api.js):
// 16 regions, 261 districts (MMDAs). Values are the canonical names saved on the profile, so reports and
// stakeholder dashboards group the same place together. Towns are free text with suggestions.

// GhanaPost GPS format: 2 letters, 3 digits, 4 digits. Case-insensitive
// at entry but we upper-case on input change for display consistency.
const DIGITAL_ADDRESS_PATTERN = /^[A-Z]{2}-\d{3}-\d{4}$/;

// Mask a GhanaPost code (e.g. "GA-123-4567") to "GHA-•••••••••• ".
// Used in the success-modal summary row for Digital Address.
const maskDigitalAddress = (raw) => {
  if (!raw) return '—';
  // Keep the person's own region letters ("GA-•••-••••"), not a fixed prefix.
  const [prefix, ...rest] = String(raw).split('-');
  return [prefix, ...rest.map((part) => '•'.repeat(part.length))].join('-');
};

// ---- success modal ----------------------------------------------------

// Mirrors the IdentityCapturedModal pattern from OnboardingPersonalInfoPage
// but renders 4 saved-address rows + a "Continue To Education" CTA.
import {
  DialogHero,
  DialogPortal,
  DialogSticker,
  LookLabel,
  PLAYFUL_STEP_DIALOG,
} from '../../components/sections/talentAuth/StepDialogParts.jsx';
import spotLearning from '../../assets/talent-onboarding/step-dialog-spot-learning.svg';

const AddressConfirmedModal = ({ summary, onClose, onContinue }) => {
  log('AddressConfirmedModal mount; rows=', summary.length);
  return (
    <DialogPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-confirmed-title"
        className="fixed inset-0 z-50 flex items-center justify-center px-4 max-sm:items-end max-sm:px-0"
        style={{ background: 'rgba(28, 42, 33, 0.7)' }}
      >
        <div
          className={`relative w-full max-w-[440px] rounded-[24px] bg-white px-10 py-10 ${PLAYFUL_STEP_DIALOG} max-sm:px-4 max-sm:pt-4 shadow-[0_24px_64px_rgba(0,0,0,0.12),0_4px_0_rgba(0,0,0,0.07),0_0_0_1px_rgba(0,0,0,0.04)] max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:[&_button.w-full]:h-11 max-sm:[&_button.w-full]:min-h-11 max-sm:[&_button.w-full]:py-0 max-sm:[&_button.w-full]:rounded-[10px] max-sm:[&_button.w-full]:text-[14px]! max-sm:[&_button.w-full]:whitespace-nowrap max-sm:[&_button.w-full]:drop-shadow-none! max-sm:[&_button.w-full]:shadow-none! max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]`}
          style={{ border: '3px solid #C1D4C4' }}
        >
          <DialogSticker>Saved!</DialogSticker>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 inline-flex size-7 items-center justify-center rounded-full bg-brand-green-light text-[#575755] transition-colors hover:bg-brand-green-light-active"
          >
            <CloseIcon />
          </button>

          <div className="flex flex-col items-center gap-3 text-center">
            <DialogHero spot={spotLearning} spotTop={67} padTop={40}>
              <span
                className="flex size-16 items-center justify-center rounded-[10px] bg-brand-green-light-active"
                style={{ boxShadow: '0px 1px 1px rgba(27,36,44,0.12)' }}
              >
                <SuccessCheckIcon />
              </span>
            </DialogHero>
            <span
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-brand-green-light-active px-3 py-1.5"
              style={{ background: 'rgba(235, 241, 236, 0.5)' }}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-brand-green-light-active"
                style={{
                  border: '1.5px solid #1D7C4D',
                  boxShadow: '0 0 4px #387440',
                }}
              />
              <span
                className="text-[12px] leading-[18px] text-[#999999]"
                style={{ letterSpacing: '0.2px' }}
              >
                Address section complete
              </span>
            </span>
            <h2
              id="address-confirmed-title"
              className="font-heading font-semibold text-[#1C2A21] max-sm:text-[22px]! max-sm:leading-7! max-sm:tracking-normal!"
              style={{ fontSize: 29, lineHeight: '34.8px', letterSpacing: '-0.64px' }}
            >
              Address <span className="text-brand-green">confirmed</span>
            </h2>
            <p
              className="text-[12px] leading-[18px] text-[#959592]"
              style={{ letterSpacing: '0.2px' }}
            >
              Your location is saved. Here&apos;s what we recorded.
            </p>
          </div>

          <ul
            className="mt-5 flex flex-col rounded-[16px] border p-3"
            style={{
              background: 'rgba(235, 241, 236, 0.3)',
              borderColor: '#E1EAE2',
            }}
          >
            {summary.map((row, idx) => (
              <li
                key={row.label}
                className="flex items-center justify-between py-2 text-[12px]"
                style={idx < summary.length - 1 ? { borderBottom: '1px solid #E1EAE2' } : undefined}
              >
                <span className="flex items-center gap-2 text-[#575755]">
                  <span className="text-[#575755]">{row.icon}</span>
                  {row.label}
                </span>
                {row.verified ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-green">
                    <img
                      src={addrCheck}
                      alt=""
                      aria-hidden="true"
                      width="12"
                      height="12"
                      draggable={false}
                    />
                    {row.value}
                  </span>
                ) : (
                  <span className="font-semibold text-brand-green">{row.value}</span>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-brand-green-light">
            <div className="h-full rounded-full bg-brand-green" style={{ width: '78%' }} />
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={onContinue}
            rightIcon={<ArrowRightIcon />}
            className="mt-5 w-full"
          >
            <LookLabel focused="Continue To Education" playful="Next up: Education" />
          </Button>

          <p
            className="mt-3 flex items-center justify-center gap-1.5 text-[10px] max-lg:text-[12px] leading-4 text-[#959592]"
            style={{ letterSpacing: '0.2px' }}
          >
            <ShieldCheckIcon className="text-[#959592]" />
            Data encrypted at rest · Ghana Data Protection Act compliant
          </p>
        </div>
      </div>
    </DialogPortal>
  );
};

// ---- page -------------------------------------------------------------

const OnboardingAddressPage = () => {
  log('mount');
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [region, setRegion] = useState('');
  const [district, setDistrict] = useState('');
  const [townCity, setTownCity] = useState('');
  const [digitalAddress, setDigitalAddress] = useState('');
  const [digitalTouched, setDigitalTouched] = useState(false);
  // Fields the user has left (same rule as the parent step: a required field shows its error once left empty).
  const [touched, setTouched] = useState({ region: false, district: false, townCity: false });
  const markTouched = (key) => () => {
    log('field left', key);
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };
  // Dropdowns: closing the list counts (onClose), and so does tabbing past the closed trigger; focus moving into the
  // open list does not.
  const markSelectTouched = (key) => (e) => {
    if (e.currentTarget.getAttribute('aria-expanded') === 'true') return;
    markTouched(key)();
  };
  const [community, setCommunity] = useState('');
  const [landmark, setLandmark] = useState('');
  const [regionOptions, setRegionOptions] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableTowns, setAvailableTowns] = useState([]);

  useEffect(() => {
    let live = true;
    getRegions().then((r) => live && setRegionOptions(r));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    let live = true;
    setAvailableDistricts([]);
    if (region) getDistricts(region).then((d) => live && setAvailableDistricts(d));
    return () => {
      live = false;
    };
  }, [region]);
  useEffect(() => {
    let live = true;
    setAvailableTowns([]);
    if (district) getTowns(district, region).then((t) => live && setAvailableTowns(t));
    return () => {
      live = false;
    };
  }, [district, region]);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Cascading dropdowns: District depends on Region; Town/City depends on
  // District. Reset child values when the parent changes.
  const handleRegionChange = (value) => {
    log('region change:', value);
    setRegion(value);
    setDistrict('');
    setTownCity('');
  };

  const handleDistrictChange = (value) => {
    log('district change:', value);
    setDistrict(value);
    setTownCity('');
  };

  // Inline errors only appear once the user has tried to submit at least
  // once, so the form doesn't yell on first paint.
  const digitalAddressInvalid =
    digitalAddress.length > 0 && !DIGITAL_ADDRESS_PATTERN.test(digitalAddress);

  const regionError =
    (hasSubmittedOnce || touched.region) && !region ? 'Please select your region' : undefined;
  const districtError =
    region && (hasSubmittedOnce || touched.district) && !district
      ? 'Please select your district'
      : undefined;
  const townCityError =
    district && (hasSubmittedOnce || touched.townCity) && townCity.trim().length < 2
      ? 'Town/City is required'
      : undefined;
  // Confirm stays disabled until the form is valid, so a bad code must show once the field is left, not only
  // after a submit (which can't happen while the button is disabled).
  const digitalAddressError =
    ((hasSubmittedOnce || digitalTouched) && digitalAddress.length === 0) ||
    (digitalTouched && digitalAddressInvalid)
      ? 'Format: XX-NNN-NNNN (e.g. GA-123-4567)'
      : undefined;

  const isValid = useMemo(
    () =>
      region !== '' &&
      district !== '' &&
      townCity.trim().length >= 2 &&
      DIGITAL_ADDRESS_PATTERN.test(digitalAddress),
    [region, district, townCity, digitalAddress]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setHasSubmittedOnce(true);
    if (!isValid || isSubmitting) {
      log('submit blocked', { isValid, isSubmitting });
      return;
    }
    log('submit', { region, district, townCity, digitalAddress });
    setApiError('');
    setIsSubmitting(true);
    // Backend address: region, district, locality, streetAddress (plan M6:
    // digital address, community and landmark are folded into streetAddress).
    captureStep('address', {
      region,
      district,
      locality: townCity.trim(),
      streetAddress: [digitalAddress, community, landmark].filter(Boolean).join(', '),
    })
      .then(() => setShowSuccess(true))
      .catch((err) => setApiError(getApiErrorMessage(err)))
      .finally(() => setIsSubmitting(false));
  };

  const handleContinue = () => {
    setShowSuccess(false);
    log('continue → /onboarding/education');
    navigate('/onboarding/talent/education');
  };

  const getRegionLabel = (v) => (v ? `${v} Region` : '—');
  const getDistrictLabel = (v) => v || '—';
  const getTownLabel = (v) => v.trim() || '—';

  const summary = [
    {
      label: 'Region',
      value: getRegionLabel(region),
      icon: <MapIcon className="text-[#575755]" />,
    },
    {
      label: 'District',
      value: getDistrictLabel(district),
      icon: <MapIcon className="text-[#575755]" />,
    },
    {
      label: 'Town/City',
      value: getTownLabel(townCity),
      icon: <MapPinIcon className="text-[#575755]" />,
    },
    {
      label: 'Digital Address',
      value: maskDigitalAddress(digitalAddress),
      icon: <MapPinIcon className="text-[#575755]" />,
      verified: true,
    },
  ];

  return (
    <section className="relative flex w-full flex-1 min-h-0 flex-col overflow-hidden">
      <OnboardingHeader currentKey="address" />

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Left form column */}
        <div className="flex flex-1 min-h-0 overflow-y-auto no-scrollbar max-md:scroll-pb-28 max-lg:relative max-lg:z-10">
          <div className="flex flex-1 items-start justify-center px-6 pt-12 pb-12 md:pt-16 max-md:px-4 max-md:pt-3 max-md:pb-3">
            <form
              onSubmit={handleSubmit}
              className="my-auto flex w-full max-w-[739px] flex-col items-center gap-6 text-center max-md:gap-3"
              noValidate
              aria-busy={isSubmitting}
            >
              {/* Eyebrow: Focused pill / Playful gold sticker with stars */}
              <StepEyebrow number="04" label="Your Address" />

              <h1
                className="max-w-[554px] focused:max-w-[640px] font-heading font-semibold focused:font-sans text-[#1C2A21] max-md:text-[24px]! max-md:leading-tight!"
                style={{ fontSize: 'clamp(2.25rem, 5vw, 3.375rem)', lineHeight: 1.1 }}
              >
                Where are you <span className="text-brand-green">located?</span>
              </h1>

              <p
                className="max-w-[482px] text-[16px] leading-6 text-[#737373] max-md:text-[14px] max-md:leading-5"
                style={{ letterSpacing: '0.2px' }}
              >
                Helps us match you to opportunities and institutions nearby across Ghana.
              </p>

              <WavyDivider />

              {/* Form grid — 6 fields in 2x3 layout (collapses to single column
                on narrow viewports). Optional fields drop their asterisk. */}
              <div className="grid w-full grid-cols-1 gap-x-4 gap-y-3 text-left md:grid-cols-2 md:px-5 max-md:gap-y-3">
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Region"
                  required
                  placeholder="Select Region"
                  options={regionOptions}
                  value={region}
                  onChange={handleRegionChange}
                  leftIcon={<MapPinIcon />}
                  helperText="Pick the region you live in"
                  error={regionError}
                  onBlur={markSelectTouched('region')}
                  onClose={markTouched('region')}
                  searchable
                />
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="District"
                  required
                  placeholder="Select District"
                  options={availableDistricts}
                  value={district}
                  onChange={handleDistrictChange}
                  leftIcon={<MapIcon />}
                  disabled={!region}
                  helperText={region ? 'Pick your district' : 'Select a region first'}
                  error={districtError}
                  onBlur={markSelectTouched('district')}
                  onClose={markTouched('district')}
                  searchable
                />
                <TextInput
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Town/City"
                  required
                  placeholder={district ? 'Type your town or city' : 'Select a district first'}
                  value={townCity}
                  onChange={(e) => setTownCity(e.target.value)}
                  leftIcon={<MapPinIcon />}
                  disabled={!district}
                  list="onboarding-town-suggestions"
                  autoComplete="off"
                  maxLength={80}
                  helperText={district ? 'Type it or pick a suggestion' : 'Select a district first'}
                  error={townCityError}
                  onBlur={markTouched('townCity')}
                />
                <datalist id="onboarding-town-suggestions">
                  {availableTowns.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                <TextInput
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Digital Address"
                  required
                  placeholder="Eg. GA-123-4567"
                  value={digitalAddress}
                  onChange={(e) => setDigitalAddress(e.target.value.toUpperCase())}
                  onBlur={() => setDigitalTouched(true)}
                  leftIcon={<MapPinIcon />}
                  helperText="Your Ghana Post GPS code"
                  error={digitalAddressError}
                  autoComplete="off"
                  inputMode="text"
                  maxLength={11}
                />
                <TextInput
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Community / Area"
                  labelTrailing="Optional"
                  labelTrailingClassName="text-[#595959]"
                  placeholder="Eg. Amasaman"
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  leftIcon={<MapPinIcon />}
                  helperText="Helps recruiters and schools find you more precisely"
                />
                <TextInput
                  asteriskClassName={TALENT_ASTERISK}
                  helperIcon={<AlertDiamondIcon className="size-4 shrink-0" />}
                  label="Nearby Landmark"
                  labelTrailing="Optional"
                  labelTrailingClassName="text-[#595959]"
                  placeholder="Eg. Opposite the police station"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  leftIcon={<MapPinIcon />}
                  helperText="Helps recruiters and schools find you more precisely"
                />
              </div>

              <ApiErrorNote message={apiError} className="mx-auto" />
              <StickyActionBar bleed={16}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={!isValid || isSubmitting}
                  state={isSubmitting ? 'active' : undefined}
                  leftIcon={isSubmitting ? <LoadingSpinner stroke="#FEF1E7" /> : undefined}
                  rightIcon={<ArrowRightIcon />}
                  className="mt-2 w-full"
                  aria-busy={isSubmitting}
                >
                  <LookLabel focused="Confirm Address" playful="That's my address" />
                </Button>
              </StickyActionBar>

              <div className="flex items-center gap-2 text-[14px] leading-6 max-md:text-[13px] max-md:leading-5">
                <span className="text-[#737373]" style={{ letterSpacing: '0.2px' }}>
                  Already Have an account?
                </span>
                <Link
                  to={'/login'}
                  className="font-semibold text-brand-green underline-offset-2 hover:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
                  style={{ letterSpacing: '0.1px' }}
                >
                  Log in Instead
                </Link>
              </div>
            </form>
          </div>
        </div>

        <TalentOnboardingPanel
          photoCards={TALENT_CONTACT_PHOTO_CARDS}
          overlayContent={<TalentContactOverlay />}
          showWatchTutorial={false}
        />
      </div>

      {showSuccess && (
        <AddressConfirmedModal
          summary={summary}
          onClose={() => setShowSuccess(false)}
          onContinue={handleContinue}
        />
      )}
    </section>
  );
};

export default OnboardingAddressPage;
