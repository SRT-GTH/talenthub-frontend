import { Link } from 'react-router-dom';
import gthLogoStacked from '../../../../assets/brand/gth-logo-stacked.webp';
import { OnboardingProvider } from '../../../../providers/OnboardingProvider.jsx';
import OnboardingHeader from '../../../shared/OnboardingHeader.jsx';
import { SIGNUP } from './data/institutionOnboardingData.js';
import InstitutionOnboardingPanel from './InstitutionOnboardingPanel.jsx';
import SplitPageLayout from '../../../shared/SplitPageLayout.jsx';

/*
 * InstitutionSignUpLayout — the page of the institution sign-up (Figma 11.1.1a-d + b2, nodes 8589:8 and twins): NOT the rail chrome (the visitor is not signed in yet),
 * the onboarding layout of the talent / recruiter flows: cream nav (#f8f8f4, 90 high, logo left, "Log In" right; the Focused | Playful switch is not rendered) ·
 * breadcrumb + completion header (the shared OnboardingHeader, 7 steps) · the form column (left) · the green panel (right, 739 of 1728, >= lg).
 * Props: stepKey ('institution' | 'verify'), variant (panel copy: details | registered | verify), children (the form column content).
 */

const InstitutionSignUpLayout = ({ stepKey, variant, children }) => {
  return (
    <SplitPageLayout
      label="Institution sign-up"
      tint="#eef3ea"
      panel={<InstitutionOnboardingPanel variant={variant} />}
      header={
        <>
          <Link to="/" aria-label="Ghana Talent Hub home">
            <img
              src={gthLogoStacked}
              alt="Ghana Talent Hub"
              className="h-[66px] w-[71px] max-md:h-10 max-md:w-[43px]"
            />
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-[24px] items-center px-[8px] text-[14px] leading-[24px] font-semibold tracking-[0.1px] text-[#387440] underline decoration-[#387440]/60 underline-offset-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
          >
            Log In
          </Link>
        </>
      }
      steps={
        <OnboardingProvider>
          <OnboardingHeader
            steps={SIGNUP.steps}
            currentKey={stepKey}
            percent={SIGNUP.percent[stepKey]}
          />
        </OnboardingProvider>
      }
    >
      {children}
    </SplitPageLayout>
  );
};

export default InstitutionSignUpLayout;
