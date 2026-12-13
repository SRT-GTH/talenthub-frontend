import LegalModalShell from './LegalModalShell.jsx';
import { PRIVACY_POINTS as POINTS, PRIVACY_CALLOUTS as CALLOUTS } from './privacyPolicyData.js';

/*
 * PrivacyPolicyModal — bottom-sheet modal for the Privacy Policy
 * during onboarding Step 07. Restyled to Figma 8027:211501 (dialog 8027:211862):
 * highlighted points 2/4/6, green 'Protected by Ghanaian law' callout.
 * Point 4 keeps the app's own copy: Figma point 4 is a copy-paste of the Terms
 * point 3 ('Your information must be accurate'), a design artefact.
 *
 * The Figma text node for the header reads "Terms & Conditions" — a
 * copy-paste artefact from the Terms modal that the design system
 * never cleaned up. We render the correct title here.
 *
 * No full legal text exists yet, so there is no "Read full document" link;
 * the footer says the full text is coming soon. Opened for acceptance during
 * onboarding Review, and read-only (ctaLabel "Got it") from the footers and
 * the onboarding Done page.
 */

const PrivacyPolicyModal = ({ onAccept, onClose, ctaLabel }) => (
  <LegalModalShell
    title={{ before: 'Privacy ', after: 'Policy' }}
    introTitle="How we handle your personal data"
    introSubtitle="7 plain-language points about what we collect, how we use it, and your rights."
    points={POINTS}
    callouts={CALLOUTS}
    footerHelper="Summary of 7 key points. The full policy is coming soon."
    ctaLabel={ctaLabel}
    onAccept={onAccept}
    onClose={onClose}
  />
);

export default PrivacyPolicyModal;
