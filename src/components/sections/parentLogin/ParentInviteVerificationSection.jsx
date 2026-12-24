import ParentVerificationSection from './ParentVerificationSection.jsx';

/*
 * Verification step of the invited flow (B), shown only with VITE_PARENT_ID_VERIFICATION=true.
 * Route: /onboarding/parent-invited-verification. The finished parent screen (Figma 2926:90739).
 */
const ParentInviteVerificationSection = () => (
  <ParentVerificationSection nextPath="/onboarding/parent-invited-contact" />
);

export default ParentInviteVerificationSection;
