import { Link } from 'react-router-dom';
import { isLoggedIn, logoHomePath } from '../../services/auth.api.js';
import { classNames } from '../../utils/classNames.js';
import logoSrc from '../../assets/landing/gth-logo-nav.png';

/*
 * PublicPageFrame — the plain frame for the standalone pages that are not part of a portal (a school link, an invite link, a guardian's consent):
 * a slim top bar with the GTH logo and a Help link (and "Your home" when signed in), the page content, and a quiet footer with Privacy, Child safety
 * and Contact. Props: width ('sm' 460 | 'md' 520 | 'lg' 680, the content column), className (on the content), children.
 */
const WIDTH = { sm: 'max-w-[460px]', md: 'max-w-[520px]', lg: 'max-w-[680px]' };
const LINK =
  'inline-flex min-h-[24px] items-center font-sans text-[14px] font-semibold text-[#387440] no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';

const PublicPageFrame = ({ width = 'md', className, children }) => {
  const signedIn = isLoggedIn();
  return (
    <div className="flex min-h-dvh flex-col bg-[#f8f8f4] font-sans">
      <header className="border-b border-solid border-[#e5e8e3] bg-white">
        <div className="mx-auto flex h-[64px] w-full max-w-[1100px] items-center gap-4 px-[clamp(16px,4vw,32px)]">
          <Link
            to="/"
            aria-label="Ghana Talent Hub, home"
            className="flex h-[44px] w-[56px] items-center justify-center rounded-[10px] bg-[#14301a] no-underline"
          >
            <img src={logoSrc} alt="" className="h-[80%] w-auto object-contain" />
          </Link>
          <span className="flex-1 font-sans text-[15px] font-semibold text-[#1c2a21] max-sm:sr-only">
            Ghana Talent Hub
          </span>
          {signedIn ? (
            <Link to={logoHomePath()} className={LINK}>
              Your home
            </Link>
          ) : null}
          <Link to="/faq" className={LINK}>
            Help
          </Link>
        </div>
      </header>
      <main
        className={classNames(
          'mx-auto flex w-full flex-1 flex-col justify-center gap-[20px] px-[16px] py-[40px]',
          WIDTH[width] ?? WIDTH.md,
          className
        )}
      >
        {children}
      </main>
      <footer className="border-t border-solid border-[#e5e8e3] bg-white">
        <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center gap-x-6 gap-y-1 px-[clamp(16px,4vw,32px)] py-3">
          <span className="font-sans text-[13px] text-[#595959]">© 2026 Ghana Talent Hub</span>
          <Link to="/privacy" className={LINK}>
            Privacy
          </Link>
          <Link to="/child-safety" className={LINK}>
            Child safety
          </Link>
          <Link to="/contact" className={LINK}>
            Contact
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default PublicPageFrame;
