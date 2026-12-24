import { Link } from 'react-router-dom';
import gthLogoStacked from '../../../../assets/brand/gth-logo-stacked.webp';
import HomeLogoLink from '../../../shared/HomeLogoLink.jsx';
import OnboardingHeader from '../../../shared/OnboardingHeader.jsx';
import { OnboardingProvider } from '../../../../providers/OnboardingProvider.jsx';
import AgencyOnboardingPanel from './AgencyOnboardingPanel.jsx';
import { SIGNUP } from './data/agencyOnboardingData.js';
import SplitPageLayout from '../../../shared/SplitPageLayout.jsx';

/*
 * AgencySignUpLayout — the page of the agency sign-up (Figma 11.4.1a-a5): NOT the rail chrome (the visitor is not signed in yet), the onboarding layout of the
 * talent / recruiter flows: cream nav (#f8f8f4, 90 high, logo left → the landing page / own home, "Log In" right → /login) · breadcrumb + completion header (the shared OnboardingHeader, 7 steps) ·
 * the form column (left, scrolls) · the green panel (right, 739 of 1728, >= lg).
 * Props: stepKey ('agency' | 'verify'), variant (panel copy), children (the form column content).
 */

const AgencySignUpLayout = ({ stepKey, variant, children }) => {
  return (
    <SplitPageLayout
      label="Agency sign-up"
      tint="#eef3ea"
      panel={<AgencyOnboardingPanel variant={variant} />}
      header={
        <>
          <HomeLogoLink>
            <img
              src={gthLogoStacked}
              alt="Ghana Talent Hub"
              className="h-[66px] w-[71px] max-md:h-10 max-md:w-[43px]"
            />
          </HomeLogoLink>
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

export default AgencySignUpLayout;
