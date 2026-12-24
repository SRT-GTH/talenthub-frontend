import { useNavigate } from 'react-router-dom';
import ParentContactSection from './ParentContactSection.jsx';
import { invitedStepNumber } from '../../../constants/parentFlows.js';
import {
  getParentDraft,
  saveParentDraft,
  wardDisplay,
} from '../../../services/parentInvite.api.js';

/*
 * Contact step of the invited flow (B). Route: /onboarding/parent-invited-contact.
 * The finished parent screen (Figma 2938:19867) without the code pop-up: this flow sends no code (see `invited` there).
 */
const ParentInviteContactSection = () => {
  const navigate = useNavigate();
  const { parentEmailMasked } = wardDisplay();
  return (
    <ParentContactSection
      step={invitedStepNumber('contact')}
      invited={{
        draft: getParentDraft(),
        emailHelp: parentEmailMasked
          ? `Your notice was sent to ${parentEmailMasked}. Use that address to sign in straight away; a different one is confirmed with a code at first login.`
          : 'Important updates about your ward will be sent here',
        onSubmit: (contact) => {
          saveParentDraft(contact);
          navigate('/onboarding/parent-invited-security');
        },
      }}
    />
  );
};

export default ParentInviteContactSection;
