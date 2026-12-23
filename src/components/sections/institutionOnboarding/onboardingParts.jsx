import { Link } from 'react-router-dom';
import Button from '../../ui/Button.jsx';
import Captions from '../../ui/Captions.jsx';
import WavyDivider from '../../shared/WavyDivider.jsx';
import { ArrowLeftIcon } from '../../shared/assets.jsx';

/*
 * Pieces every institution bulk step repeats (Figma 2968:24734, 2972:76072, 2973:79786, 3016:60108 …):
 * the numbered pill, the 54px headline with its green end, the grey lede, the wavy line and the sign-in link.
 */

/** Page headline. Figma draws two 59px lines at 54px; phones keep 24px, left aligned. */
export const Headline = ({ children, className = '' }) => (
  <h1
    className={`font-heading font-semibold text-center text-[#1c2a21] max-md:self-start max-md:text-left max-md:text-[24px]! max-md:leading-tight! ${className}`}
    style={{
      fontSize: 'clamp(2rem, 3.125vw, 3.375rem)',
      lineHeight: 1.1,
      letterSpacing: '-0.64px',
    }}
  >
    {children}
  </h1>
);

/** Pill + headline + lede + wavy line. */
export const StepHead = ({
  index,
  label,
  title,
  titleClassName = 'max-w-[554px]',
  children,
  ledeClassName = 'max-w-[482px]',
}) => (
  <div className="flex w-full flex-col items-center gap-2 max-md:gap-3">
    <Captions
      variant="step"
      items={[{ index, label }]}
      currentIndex={0}
      labelClassName=""
      className="max-md:self-start max-md:px-2.5 max-md:py-0.5"
    />
    <Headline className={titleClassName}>{title}</Headline>
    {children && (
      <p
        className={`m-0 text-center font-sans text-[16px] leading-6 text-[#737373] max-md:self-start max-md:text-left max-md:text-[14px] max-md:leading-5 ${ledeClassName}`}
      >
        {children}
      </p>
    )}
    <div className="flex w-full justify-center md:pt-1">
      <WavyDivider />
    </div>
  </div>
);

/** "Already have an account?" Figma draws it on the guide and steps 01 to 03 only. */
export const LoginInstead = () => (
  <div className="flex items-center justify-center gap-2 text-[14px] leading-6 max-md:text-[13px] max-md:leading-5">
    <span className="text-content-helper" style={{ letterSpacing: '0.2px' }}>
      Already Have an account?
    </span>
    <Link
      to="/login"
      className="font-semibold text-brand-green underline-offset-2 hover:underline relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2.5 max-md:before:content-['']"
      style={{ letterSpacing: '0.1px' }}
    >
      Log in Instead
    </Link>
  </div>
);

/** Grey "not ready" button text, and the darker green Figma keeps while a step is saving. */
export const CTA_CLASS = 'w-full justify-center not-aria-busy:disabled:!text-[#4a4a4a]';

/** White button left of a step's main one (Back, Re-Upload File). On phones it is a small text link above the pinned bar. */
export const BackButton = ({ className = '', children, ...props }) => (
  <Button
    variant="tertiary"
    leftIcon={<ArrowLeftIcon />}
    className={`relative shrink-0 !text-[#4a4a4a] max-md:h-auto max-md:self-center max-md:gap-1! max-md:rounded-none! max-md:border-0! max-md:bg-transparent! max-md:p-0! max-md:text-[13px]! max-md:font-semibold! max-md:leading-5! max-md:text-brand-green! max-md:underline max-md:underline-offset-2 max-md:drop-shadow-none! max-md:before:absolute max-md:before:-inset-x-3 max-md:before:-inset-y-3 max-md:before:content-[''] ${className}`}
    {...props}
  >
    {children}
  </Button>
);
