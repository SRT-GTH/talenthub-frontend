import ParentSecuritySection from './ParentSecuritySection.jsx';
import { invitedStepNumber } from '../../../constants/parentFlows.js';
import { setParentPassword } from '../../../services/parentInvite.api.js';

/*
 * Security step of the invited flow (B). Route: /onboarding/parent-invited-security.
 * The finished parent screen (Figma 2938:31842); the password stays in memory until the account is created.
 */
const ParentInviteSecuritySection = () => (
  <ParentSecuritySection
    step={invitedStepNumber('security')}
    savePassword={setParentPassword}
    nextPath="/onboarding/parent-invited-link-ward"
  />
);

export default ParentInviteSecuritySection;
