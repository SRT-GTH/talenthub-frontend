import { useIsDesktop } from '../../hooks/useMediaQuery.js';

/*
 * SplitPageLayout — form on the left, green panel on the right (school, agency and staff sign-in pages).
 * From lg up the page is exactly one screen high: the header, the steps and the panel stay put and only the form column scrolls,
 * the same model as the talent, parent and recruiter sign-up (MainLayout fixed shell). Below lg there is no panel and the page scrolls normally.
 * Props: header (the cream bar content), steps (optional breadcrumb), label (main landmark name), tint (glow behind the form), panel, children.
 */
const SplitPageLayout = ({ header, steps = null, label, tint = '#eef3ea', panel, children }) => {
  const isDesktop = useIsDesktop();
  return (
    <div className="flex min-h-dvh flex-col bg-[#f8f8f4] font-sans text-[#1c2a21] lg:h-dvh lg:overflow-hidden">
      <header className="sticky top-0 z-40 w-full shrink-0 border-b border-solid border-[#e7e7e7] bg-[#f8f8f4] shadow-[0_1px_2px_rgba(27,36,44,0.12)]">
        <div className="flex items-center justify-between px-4 py-3 max-md:py-1.5 md:px-16">
          {header}
        </div>
      </header>
      {steps}
      <main className="flex min-h-0 flex-1" aria-label={label}>
        <div
          data-testid="split-form-column"
          className="relative flex min-w-0 flex-1 justify-center px-[16px] py-[24px] md:px-[24px] md:py-[34px] lg:overflow-x-hidden lg:overflow-y-auto lg:no-scrollbar"
          style={{ background: `radial-gradient(circle at 20% 0%, ${tint}, transparent 55%)` }}
        >
          {/* my-auto: centred while the form is shorter than the column, scrollable from its top when it is taller. */}
          <div className="my-auto flex w-full min-w-0 justify-center">{children}</div>
        </div>
        {isDesktop ? panel : null}
      </main>
    </div>
  );
};

export default SplitPageLayout;
