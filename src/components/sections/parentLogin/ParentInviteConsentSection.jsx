import { useNavigate } from 'react-router-dom';
import ParentReviewSection from './ParentReviewSection.jsx';
import { maskedPhone, readableDob } from './parentReviewFormat.js';
import { PARENT_ID_VERIFICATION, invitedStepNumber } from '../../../constants/parentFlows.js';
import {
  createParentAccount,
  getParentDraft,
  useWardDisplay,
} from '../../../services/parentInvite.api.js';

/*
 * Review & Consent step of the invited flow (B). Route: /onboarding/parent-invited-consent.
 * The finished parent screen (Figma 2943:54828) with this parent's answers and their real ward. Accepting creates the
 * account and links the ward (POST /parent-ward/create-account).
 */
const PATHS = {
  identity: '/onboarding/parent-invited-identity',
  verification: PARENT_ID_VERIFICATION ? '/onboarding/parent-invited-verification' : null,
  contact: '/onboarding/parent-invited-contact',
  security: '/onboarding/parent-invited-security',
  ward: '/onboarding/parent-invited-link-ward',
};

const reviewValues = () => {
  const d = getParentDraft();
  return {
    live: true,
    fullName: [d.firstName, d.middleName, d.lastName].filter(Boolean).join(' ') || '—',
    firstName: d.firstName || '—',
    middleName: d.middleName || '—',
    lastName: d.lastName || '—',
    dob: readableDob((d.dateOfBirth || '').split('-').reverse().join('-')),
    gender: d.gender || '—',
    relationship: d.relationship || '—',
    ghanaCard: 'Not checked yet',
    phone: maskedPhone(d.phone),
    whatsapp: d.whatsapp ? maskedPhone(d.whatsapp) : 'Same as phone',
    email: d.email || '—',
  };
};

const ParentInviteConsentSection = () => {
  const navigate = useNavigate();
  const ward = useWardDisplay();
  return (
    <ParentReviewSection
      step={invitedStepNumber('consent')}
      invited={{
        values: reviewValues(),
        paths: PATHS,
        ward: {
          name: ward.fullName,
          initials: ward.initials,
          meta: ward.school === '—' ? 'Student' : `Student · ${ward.school}`,
        },
        onSubmit: async () => {
          const result = await createParentAccount();
          navigate('/onboarding/parent-done', { state: { invited: true, ...result } });
        },
      }}
    />
  );
};

export default ParentInviteConsentSection;
