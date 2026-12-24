import ParentLinkWardSection from './ParentLinkWardSection.jsx';
import { invitedStepNumber } from '../../../constants/parentFlows.js';
import { useWardDisplay } from '../../../services/parentInvite.api.js';

/*
 * Link Ward step of the invited flow (B). Route: /onboarding/parent-invited-link-ward.
 * The finished parent screen (Figma 2939:48804) with the real ward from the notice link.
 */
const ParentInviteLinkWardSection = () => {
  const ward = useWardDisplay();
  return (
    <ParentLinkWardSection
      step={invitedStepNumber('ward')}
      nextPath="/onboarding/parent-invited-consent"
      ward={{
        name: ward.fullName,
        firstName: ward.firstName,
        initials: ward.initials,
        meta: ward.school === '—' ? 'Student' : `Student · ${ward.school}`,
        status: ward.statusLabel,
        statusColor: ward.statusColor,
        rows: [
          { label: 'School', value: ward.school },
          { label: 'Programme', value: ward.programme },
          { label: 'Account created', value: ward.createdLabel },
          { label: 'Account status', value: ward.statusLabel, valueColor: ward.statusColor },
        ],
        toast: {
          title: 'Ward found from your link',
          body: `Your link comes from the contact ${ward.firstName} gave. The link is made when you activate your account.`,
        },
      }}
    />
  );
};

export default ParentInviteLinkWardSection;
