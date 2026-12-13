import { useNavigate } from 'react-router-dom';
import { PARENT_FLOWS } from '../../../constants/parentFlows.js';
import { useWardDisplay } from '../../../services/parentInvite.api.js';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentNoAccountDone');

/*
 * ParentNoAccountDone — the Done page of the parent sign-up when no parent account was created: the parent opted their ward out with the link and stopped there (or came to Done without finishing
 * sign-up). Same amber look as the activated Done page (ParentSuccessSection), but it says plainly that nothing was created, what happened to the ward, and how to carry on.
 * No Figma frame draws it (⚠️ ASSUMPTION): reached from the opt-out dialog's "What happens next" (router state `noAccount`) and by URL `/onboarding/parent-done?state=no-account`.
 * Props: optedOut (true when an opt-out was recorded, so the ward line says their access is paused; false = sign-up was not finished).
 */
const InfoGlyph = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="#fff" strokeWidth="2" />
    <path d="M12 11v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="7.6" r="1.2" fill="#fff" />
  </svg>
);

const ParentNoAccountDone = ({ optedOut = false }) => {
  const navigate = useNavigate();
  const ward = useWardDisplay();
  const name = ward.firstName === 'your ward' ? 'your ward' : ward.firstName;
  log('render', { optedOut });
  return (
    <div className="flex flex-1 items-start justify-center overflow-y-auto px-6 py-12 max-md:overflow-visible max-md:px-4 max-md:py-4 md:py-16">
      <div
        role="status"
        data-testid="done-no-account"
        className="flex w-full max-w-[720px] flex-col items-center gap-5 text-center max-md:gap-3"
      >
        <span
          className="flex size-[80px] items-center justify-center rounded-full max-md:size-12"
          style={{
            backgroundColor: '#c8951a',
            boxShadow: '0 0 0 12px #faf4e8, 0 0 0 16px #eedeb8, 0 3px 0 0 #967014',
          }}
        >
          <InfoGlyph />
        </span>
        <span
          className="mt-[6px] font-sans font-bold uppercase"
          style={{ fontSize: 'var(--fs-10)', color: '#c8951a', letterSpacing: '1.3px' }}
        >
          All done
        </span>
        <h1
          className="font-heading font-semibold max-md:text-[24px]! max-md:leading-tight!"
          style={{
            fontSize: 'clamp(2rem, 3.4vw, 2.75rem)',
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            color: '#111',
          }}
        >
          No parent account
          <br />
          was <span style={{ color: '#967014' }}>created.</span>
        </h1>
        <p className="max-w-[460px] font-sans text-[14px] leading-[23px] text-[#70706e]">
          {optedOut
            ? `${name === 'your ward' ? 'Your ward' : name}'s access is paused and they have been told. You did not need an account to do this.`
            : 'You stopped before finishing, so nothing was saved and your ward has not been linked.'}{' '}
          You can create a parent account or log in any time.
        </p>
        <div className="flex w-full max-w-[420px] flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              log('create account');
              navigate(PARENT_FLOWS.selfServe.welcome);
            }}
            className="flex w-full items-center justify-center rounded-[10px] border-2 px-[40px] py-[16px] font-sans text-[15px] font-bold text-white transition-transform active:translate-y-[2px]"
            style={{
              backgroundColor: '#c8951a',
              borderColor: '#967014',
              boxShadow: '0px 3px 0px #967014',
            }}
          >
            Create my parent account
          </button>
          <button
            type="button"
            onClick={() => {
              log('log in');
              navigate('/onboarding/parent-login');
            }}
            className="flex w-full items-center justify-center rounded-[10px] border px-[40px] py-[13px] font-sans text-[14px] font-semibold text-[#70706e]"
            style={{ borderColor: '#c6c6c3' }}
          >
            Log in instead
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentNoAccountDone;
