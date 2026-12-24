import ParentIdentitySection from './ParentIdentitySection.jsx';
import { INVITED_AFTER_IDENTITY, PARENT_ID_VERIFICATION } from '../../../constants/parentFlows.js';
import {
  getParentDraft,
  saveParentDraft,
  wardDisplay,
} from '../../../services/parentInvite.api.js';
import { toIsoDate } from '../../../services/onboardingMappers.js';

/*
 * Identity step of the invited flow (B). Route: /onboarding/parent-invited-identity.
 * The finished parent screen (Figma 2901:81269) with the parent's name filled in from the notice.
 */

// The relationships POST /parent-ward/create-account tells apart (toRelationshipCode); the rest go as "other".
const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Aunt',
  'Uncle',
  'Nephew',
  'Niece',
  'Older Sibling',
  'Grandparent',
  'Legal Guardian',
];
const GENDERS = ['Male', 'Female'];

// Saved answers first; otherwise the parent name the ward gave. The page types the date as DD-MM-YYYY.
const getDraft = () => {
  const d = getParentDraft();
  const [first = '', ...rest] = (wardDisplay().parentName || '').split(/\s+/).filter(Boolean);
  return {
    ...d,
    firstName: d.firstName ?? first,
    lastName: d.lastName ?? rest.join(' '),
    dateOfBirth: (d.dateOfBirth || '').split('-').reverse().join('-'),
  };
};
const saveDraft = (data) => saveParentDraft({ ...data, dateOfBirth: toIsoDate(data.dateOfBirth) });

const ParentInviteIdentitySection = () => (
  <ParentIdentitySection
    step="01"
    getDraft={getDraft}
    saveDraft={saveDraft}
    relationships={RELATIONSHIPS}
    genders={GENDERS}
    nextPath={INVITED_AFTER_IDENTITY}
    nextLabel={PARENT_ID_VERIFICATION ? undefined : 'Continue To Contact Details'}
  />
);

export default ParentInviteIdentitySection;
