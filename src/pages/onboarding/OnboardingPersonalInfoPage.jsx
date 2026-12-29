import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiErrorNote from '../../components/shared/ApiErrorNote.jsx';
import { getApiErrorMessage } from '../../services/apiErrors.js';
import { captureStep, uploadOnboardingPhoto } from '../../services/onboarding.api.js';
import { mapGender, mapNationality } from '../../services/onboardingMappers.js';
import Button from '../../components/ui/Button.jsx';
import { TextInput, Select, StickyActionBar } from '../../components/ui/form';
import WavyDivider from '../../components/shared/WavyDivider.jsx';
import OnboardingHeader from '../../components/shared/OnboardingHeader.jsx';
import StepEyebrow from '../../components/sections/talentAuth/StepEyebrow.jsx';
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  IdCardIcon,
  LoadingSpinner,
  LockIcon,
  SummaryFlagIcon,
  SummaryIdIcon,
  SummaryPhotoIcon,
  SummaryUserIcon,
  UserIcon,
} from '../../components/shared/assets.jsx';
import { debug } from '../../utils/debug.js';
import { AgArrowDown } from '../../components/sections/agency/onboarding/agencyOnboardingIcons.jsx';
import uploadIcon from '../../assets/talent-onboarding/upload.svg';
import uploadSlotError from '../../assets/talent-onboarding/upload-slot-error.svg';
import rowCheckIcon from '../../assets/talent-onboarding/modal-row-check.svg';
import modalCloseIcon from '../../assets/talent-onboarding/modal-close.svg';
import identityCheckIcon from '../../assets/talent-onboarding/modal-identity-check.svg';
import {
  DialogHero,
  DialogPortal,
  DialogSticker,
  LookLabel,
  PLAYFUL_STEP_DIALOG,
} from '../../components/sections/talentAuth/StepDialogParts.jsx';
import spotSaved from '../../assets/talent-onboarding/step-dialog-spot-saved.svg';
import TalentOnboardingPanel from '../../components/sections/talentAuth/TalentOnboardingPanel.jsx';
import { PersonalOverlayCards } from '../../components/sections/talentAuth/TalentPersonalInfoPanelContent.jsx';

const log = debug('OnboardingPersonalInfoPage');

/*
 * OnboardingPersonalInfoPage — Step 2 of the talent onboarding flow.
 * Maps to user story US-1.1.1-02 ("Capture Talent Personal Information").
 * Breadcrumb label is "Build Your Profile" per Figma; the URL and
 * component name follow the user-story terminology for clarity.
 * Route: /onboarding/personal-info.
 *
 * Figma source: nodes 2329:3893 (default), 2353:14649
 * (filled), 2353:15385 (filled + selects), 2353:15864 (submitting),
 * 2353:16374 (post-submit "Save & Continue" CTA), 2374:14410 (success
 * modal "Identity captured").
 *
 * Left column collects 8 fields in a 2-column grid:
 *   ┌─────────────────────────────────────────┐
 *   │ Profile Photo (full-width upload row)   │
 *   ├─────────────────────────────────────────┤
 *   │ First Name*       │ Middle Name (opt.)  │
 *   │ Last Name*        │ Gender              │
 *   │ Nationality       │ Ghana Card / ID*    │
 *   │ Password*         │ Retype Password*    │
 *   └─────────────────────────────────────────┘
 *
 * On submit, the page briefly shows the active CTA state and then
 * mounts the Identity-Captured confirmation modal. Dismissing the
 * modal navigates to the next onboarding step (/contact, scaffolded
 * but not yet built — falls back to /welcome until that ships).
 */

// ---- profile photo upload --------------------------------------------

// Photos over this size are refused (the hint says "Max 5MB").
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// `rejected`: the last file picked was refused ({ name, size }): the round slot gets a dashed red ring and red upload
// glyph, and the hint turns into the file name + "File is too large — maximum size is 5MB" (Figma field-state frame).
const ProfilePhotoField = ({ file, previewUrl, onChange, rejected }) => {
  const inputRef = useRef(null);

  const handleClick = () => inputRef.current?.click();
  const handleChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) onChange(selected);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Optional (24 Dec): a talent can sign up without a photo and add one later from their profile (DEF-01-1). */}
      <div className="flex w-full items-center justify-between">
        <label
          htmlFor="onboarding-profile-photo"
          className="inline-flex items-baseline gap-px text-[14px] font-medium leading-6 text-[#111111]"
          style={{ letterSpacing: '0.2px' }}
        >
          Profile Photo
        </label>
        <span className="font-sans text-[12px] leading-[18px] tracking-[0.2px] text-brand-green">
          Optional
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Round slot (72px, as drawn): mint dashed circle with an upload arrow until a photo is picked, then the
            photo; red dashed circle + red arrow when the last file was refused. The slot art carries its own soft
            drop, drawn on an 86px canvas, hence the offset. */}
        <span className="relative size-[72px] shrink-0 max-md:size-[60px]" aria-hidden="true">
          {previewUrl && !rejected ? (
            <img
              src={previewUrl}
              alt=""
              className="size-full rounded-full border border-[#E6E6E6] object-cover"
            />
          ) : (
            <img
              src={rejected ? uploadSlotError : uploadIcon}
              alt=""
              draggable={false}
              className="absolute left-[-9.7%] top-[-6.9%] block size-[119.4%] max-w-none"
            />
          )}
        </span>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex h-[34px] items-center gap-1.5 self-start rounded-[8px] border border-[#E6E6E6] bg-white px-3 text-[11px] max-lg:text-[12px] font-semibold text-[#575755] shadow-[0_2px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-[#FAFAF8]"
          >
            Upload photo
          </button>
          {rejected ? (
            <span
              role="alert"
              className="flex flex-col text-[10px] leading-tight text-danger max-lg:text-[12px]"
            >
              <span>
                {rejected.name} ({Math.round(rejected.size / 1024)}KB)
              </span>
              <span>File is too large — maximum size is 5MB</span>
            </span>
          ) : file ? (
            <span className="text-[10px] max-lg:text-[12px] leading-tight text-brand-green">
              {file.name} ({Math.round(file.size / 1024)}KB)
            </span>
          ) : (
            <span className="text-[10px] max-lg:text-[12px] leading-tight text-[#BABAB7]">
              JPG or PNG · Max 5MB
            </span>
          )}
        </div>
      </div>

      <input
        id="onboarding-profile-photo"
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={handleChange}
      />
    </div>
  );
};

// ---- success modal ----------------------------------------------------

const IdentityCapturedModal = ({ summary, onClose, onContinue }) => (
  <DialogPortal>
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="identity-captured-title"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 max-sm:items-end max-sm:px-0"
      style={{ background: 'rgba(17, 17, 17, 0.70)' }}
    >
      <div
        className={`relative w-full max-w-[440px] rounded-[24px] border-[3px] border-brand-green-light-active bg-white px-8 py-8 ${PLAYFUL_STEP_DIALOG} max-sm:px-4 max-sm:pt-4 shadow-[0_24px_40px_-6px_rgba(27,36,44,0.30),0_4px_4px_-2px_rgba(27,36,44,0.06)] max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:[&_button.w-full]:h-11 max-sm:[&_button.w-full]:min-h-11 max-sm:[&_button.w-full]:py-0 max-sm:[&_button.w-full]:rounded-[10px] max-sm:[&_button.w-full]:text-[14px]! max-sm:[&_button.w-full]:whitespace-nowrap max-sm:[&_button.w-full]:drop-shadow-none! max-sm:[&_button.w-full]:shadow-none! max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]`}
      >
        <DialogSticker>Saved!</DialogSticker>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex size-7 items-center justify-center rounded-full border border-[#E6E6E6] bg-white text-[#575755] transition-colors hover:bg-[#FAFAF8]"
        >
          <img src={modalCloseIcon} alt="" draggable={false} className="size-4" />
        </button>

        <div className="flex flex-col items-center gap-3 text-center">
          <DialogHero spot={spotSaved} spotTop={60} padTop={32}>
            <span className="flex size-14 items-center justify-center rounded-[10px] bg-brand-green-light-hover">
              <img src={identityCheckIcon} alt="" draggable={false} className="size-7" />
            </span>
          </DialogHero>
          <span
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-brand-green-light-active bg-brand-green-light px-3 py-1"
            style={{ outline: '1px solid #387440', outlineOffset: '-1px' }}
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-green" />
            <span
              className="text-[11px] max-lg:text-[12px] font-medium leading-4 text-brand-green"
              style={{ letterSpacing: '0.2px' }}
            >
              Profile section complete
            </span>
          </span>
          <h2
            id="identity-captured-title"
            className="font-heading font-semibold text-[#111111] max-sm:text-[22px]! max-sm:leading-7! max-sm:tracking-normal!"
            style={{ fontSize: 32, lineHeight: '34px' }}
          >
            Identity <span className="text-brand-green">captured.</span>
          </h2>
          <p
            className="text-[12px] leading-[18px] text-[#959592]"
            style={{ letterSpacing: '0.2px' }}
          >
            Your personal information is saved and encrypted. Here&apos;s a summary of what we
            stored.
          </p>
        </div>

        <ul className="mt-5 flex flex-col gap-2 rounded-[14px] border border-brand-green-light-active bg-[#FBFDFB] p-3">
          {summary.map((row) => (
            <li key={row.label} className="flex items-center justify-between text-[12px] leading-5">
              <span className="flex items-center gap-2 text-[#575755]">
                {row.icon}
                {row.label}
              </span>
              {row.value === '__uploaded__' ? (
                <span className="inline-flex items-center gap-1 text-brand-green">
                  <img src={rowCheckIcon} alt="" draggable={false} className="size-3 shrink-0" />
                  Uploaded
                </span>
              ) : (
                <span className="font-semibold text-[#111111]">{row.value}</span>
              )}
            </li>
          ))}
        </ul>

        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={onContinue}
          rightIcon={<ArrowRightIcon />}
          className="mt-5 w-full"
        >
          <LookLabel focused="Continue To Contact Details" playful="Nice! Next up: Contact" />
        </Button>

        <p
          className="mt-3 text-center text-[10px] max-lg:text-[12px] leading-4 text-[#959592]"
          style={{ letterSpacing: '0.2px' }}
        >
          <span aria-hidden="true">·</span> Data encrypted at rest <span aria-hidden="true">·</span>{' '}
          Ghana Data Protection Act compliant
        </p>
      </div>
    </div>
  </DialogPortal>
);

// ---- options ----------------------------------------------------------

const GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not', label: 'Prefer not to say' },
];

// Short list to start — expand to ECOWAS / full ISO list when localised
// copy lands.
const NATIONALITY_OPTIONS = [
  { value: 'ghanaian', label: 'Ghanaian' },
  { value: 'nigerian', label: 'Nigerian' },
  { value: 'ivorian', label: 'Ivorian' },
  { value: 'togolese', label: 'Togolese' },
  { value: 'beninese', label: 'Beninese' },
  { value: 'burkinabe', label: 'Burkinabé' },
  { value: 'other', label: 'Other' },
];

// ---- page -------------------------------------------------------------

const OnboardingPersonalInfoPage = () => {
  log('mount');
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [nationality, setNationality] = useState('');
  const [ghanaCardId, setGhanaCardId] = useState('');
  const [password, setPassword] = useState('');
  const [retypePassword, setRetypePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRetypePassword, setShowRetypePassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [rejectedPhoto, setRejectedPhoto] = useState(null);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);

  const handlePhotoSelect = (file) => {
    log('photo selected:', file.name, file.size);
    if (file.size > MAX_PHOTO_BYTES) {
      log('photo refused: over 5MB');
      setRejectedPhoto({ name: file.name, size: file.size });
      setProfilePhoto(null);
      setPhotoPreview(null);
      return;
    }
    setRejectedPhoto(null);
    setProfilePhoto(file);
    // URL.createObjectURL lets us preview without uploading. The URL is
    // session-scoped; revoke isn't strictly required since the page
    // unmounts on navigation, but a hook owner could wire it up later.
    setPhotoPreview(URL.createObjectURL(file));
  };

  const passwordsMatch = password.length > 0 && password === retypePassword;
  // The CTA stays disabled until the form is valid, so these must show while typing, not only after a submit:
  // a mismatch once the retype is as long as the password, a short password once the retype has started.
  const passwordMismatch =
    retypePassword.length > 0 &&
    password !== retypePassword &&
    (hasSubmittedOnce || retypePassword.length >= password.length);
  const passwordTooShort =
    password.length > 0 && password.length < 8 && (hasSubmittedOnce || retypePassword.length > 0);
  // Retype-password success helper surfaces "Passwords match" in green
  // (Figma node 2353:16374 helper-row #387440). Only show once the user
  // has actually typed something into Retype Password — keeps the field
  // quiet on first render.
  const passwordMatchHint =
    retypePassword.length > 0 && passwordsMatch ? 'Passwords match' : undefined;

  const isValid = useMemo(
    () =>
      firstName.trim().length > 0 &&
      lastName.trim().length > 0 &&
      gender !== '' &&
      nationality !== '' &&
      ghanaCardId.trim().length > 0 &&
      password.length >= 8 &&
      passwordsMatch,
    [firstName, lastName, gender, nationality, ghanaCardId, password, passwordsMatch]
  );

  // Figma frame 2374:14410 keeps the CTA label constant once the user
  // can act on the form ("Save & Continue"). The empty-form copy
  // ("Fill In Your Details") is the nudge while the user is still typing.
  // Figma 8027:205248: 'Setting Things Up' while the request runs; 205509/205770 keep
  // 'Save & Continue' behind the Identity-captured modal.
  const ctaLabel =
    isSubmitting && !showSuccess ? (
      'Setting Things Up'
    ) : isValid || isSubmitting ? (
      <LookLabel
        focused="Save & Continue"
        playful={showSuccess ? 'Save & keep going' : 'Looks good, next up: Contact'}
      />
    ) : (
      'Fill In Your Details'
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmittedOnce(true);
    if (!isValid || isSubmitting) return;
    log('submit', { firstName, lastName, gender, nationality });
    setApiError('');
    setIsSubmitting(true);
    try {
      // Upload first so the identity step carries the hosted photo URL.
      const photoUrl = profilePhoto ? await uploadOnboardingPhoto(profilePhoto) : null;
      await captureStep('identity', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        ...(middleName.trim() ? { middleName: middleName.trim() } : {}),
        ...(mapGender(gender) ? { gender: mapGender(gender) } : {}),
        ...(nationality ? { nationality: mapNationality(nationality) } : {}),
        ...(ghanaCardId.trim() ? { ghanaCardNumber: ghanaCardId.trim() } : {}),
        ...(photoUrl ? { profilePhoto: photoUrl } : {}),
        password,
      });
      log('identity captured; photo uploaded:', Boolean(photoUrl));
      setShowSuccess(true);
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinue = () => {
    setShowSuccess(false);
    navigate('/onboarding/talent/contact');
  };

  const getGenderLabel = (v) => GENDER_OPTIONS.find((o) => o.value === v)?.label || '—';
  const getNationalityLabel = (v) => NATIONALITY_OPTIONS.find((o) => o.value === v)?.label || '—';
  const maskedId = ghanaCardId
    ? `${ghanaCardId.slice(0, 4).replace(/-$/, '')}-${'•'.repeat(Math.max(0, ghanaCardId.length - 4))}`
    : '—';

  const summary = [
    {
      label: 'Full Name',
      value: `${firstName} ${lastName}`.trim(),
      icon: <SummaryUserIcon />,
    },
    {
      label: 'Gender',
      value: getGenderLabel(gender),
      icon: <SummaryUserIcon />,
    },
    {
      label: 'Nationality',
      value: getNationalityLabel(nationality),
      icon: <SummaryFlagIcon />,
    },
    {
      label: 'Id Document',
      value: maskedId,
      icon: <SummaryIdIcon />,
    },
    {
      label: 'Profile Picture',
      // The photo is optional: without one the summary says so instead of "Uploaded".
      value: profilePhoto ? '__uploaded__' : 'Not added — you can add one later',
      icon: <SummaryPhotoIcon />,
    },
  ];

  return (
    <section className="relative flex w-full flex-1 min-h-0 flex-col overflow-hidden">
      <OnboardingHeader currentKey="profile" />
      {/* Two-column area — left scrolls, right panel stays fixed */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        <div className="flex flex-1 min-h-0 overflow-y-auto no-scrollbar max-md:scroll-pb-28 max-lg:relative max-lg:z-10">
          <div className="flex flex-1 items-start justify-center px-6 pt-12 pb-12 md:pt-14 max-md:px-4 max-md:pt-3 max-md:pb-3">
            <form
              onSubmit={handleSubmit}
              className="flex w-full max-w-[698px] flex-col items-center gap-6 text-center max-md:gap-3"
              noValidate
            >
              {/* Eyebrow: Focused pill / Playful gold sticker with stars */}
              <StepEyebrow number="02" label="Build Your Profile" />

              <h1
                className="font-heading font-semibold focused:font-sans text-[#1c2a21] max-md:text-[28px]! max-md:leading-tight!"
                style={{
                  fontSize: 'clamp(2.125rem, 4vw, 3.375rem)',
                  lineHeight: 1.1,
                  letterSpacing: '-0.54px',
                }}
              >
                Tell us about <span className="text-brand-green">yourself.</span>
              </h1>

              <p
                className="max-w-[482px] text-[16px] leading-6 text-[#737373] max-md:text-[14px] max-md:leading-5"
                style={{ letterSpacing: '0.2px' }}
              >
                This builds your trusted identity on GTH seen by schools, companies, and
                opportunities matched to you. All fields marked with * are required.
              </p>

              <WavyDivider />

              {/* Form grid — Profile Photo row spans both columns; the
                remaining 4 rows place inputs left↔right. */}
              <div className="grid w-full grid-cols-1 gap-x-5 gap-y-2 text-left md:grid-cols-2 max-md:gap-y-3">
                <div className="md:col-span-2">
                  <ProfilePhotoField
                    file={profilePhoto}
                    previewUrl={photoPreview}
                    onChange={handlePhotoSelect}
                    rejected={rejectedPhoto}
                  />
                </div>

                <TextInput
                  label="First Name"
                  required
                  placeholder="Enter your first name"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  verified={firstName.trim().length > 1}
                  successText={firstName.trim().length > 1 ? 'Looks good' : undefined}
                  leftIcon={<UserIcon />}
                  leftIconClassName="text-brand-green"
                />
                <TextInput
                  label="Middle Name"
                  labelTrailing="Optional"
                  labelTrailingClassName="text-brand-green"
                  placeholder="Enter your middle name"
                  autoComplete="additional-name"
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  leftIcon={<UserIcon />}
                  leftIconClassName="text-brand-green"
                />
                <TextInput
                  label="Last Name"
                  required
                  placeholder="Enter your last name"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  verified={lastName.trim().length > 1}
                  successText={lastName.trim().length > 1 ? 'Looks good' : undefined}
                  leftIcon={<UserIcon />}
                  leftIconClassName="text-brand-green"
                />
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  label="Gender"
                  placeholder="Select your gender"
                  options={GENDER_OPTIONS}
                  value={gender}
                  onChange={setGender}
                />
                <Select
                  chevronIcon={<AgArrowDown className="size-5 text-brand-green" />}
                  label="Nationality"
                  placeholder="Select your Nationality"
                  options={NATIONALITY_OPTIONS}
                  value={nationality}
                  onChange={setNationality}
                  leftIcon={<GlobeIcon />}
                  leftIconClassName="text-brand-green"
                  searchable
                />
                <TextInput
                  label="Ghana Card / Student ID"
                  required
                  placeholder="GHA- 0000-000-000"
                  value={ghanaCardId}
                  onChange={(e) => setGhanaCardId(e.target.value)}
                  leftIcon={<IdCardIcon />}
                  leftIconClassName="text-brand-green"
                />
                <TextInput
                  label="Password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  helperText={passwordTooShort ? undefined : 'At least 8 characters'}
                  error={passwordTooShort ? 'Use at least 8 characters' : undefined}
                  leftIcon={<LockIcon />}
                  leftIconClassName="text-brand-green"
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-content-tertiary"
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  }
                />
                <TextInput
                  label="Retype Password"
                  required
                  type={showRetypePassword ? 'text' : 'password'}
                  placeholder="Type your password again"
                  autoComplete="new-password"
                  value={retypePassword}
                  onChange={(e) => setRetypePassword(e.target.value)}
                  error={passwordMismatch ? "Passwords don't match" : undefined}
                  successText={passwordMatchHint}
                  leftIcon={<LockIcon />}
                  leftIconClassName="text-brand-green"
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowRetypePassword((s) => !s)}
                      aria-label={showRetypePassword ? 'Hide password' : 'Show password'}
                      className="text-content-tertiary"
                    >
                      {showRetypePassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  }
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
                  className="mt-2 w-full max-w-[698px]"
                  aria-busy={isSubmitting}
                >
                  {ctaLabel}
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
          photoCards={[]}
          showWatchTutorial={false}
          overlayContent={<PersonalOverlayCards />}
        />
      </div>
      {showSuccess && (
        <IdentityCapturedModal
          summary={summary}
          onClose={() => setShowSuccess(false)}
          onContinue={handleContinue}
        />
      )}
    </section>
  );
};

export default OnboardingPersonalInfoPage;
