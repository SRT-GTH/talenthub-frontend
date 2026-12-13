import { useNavigate } from 'react-router-dom';
import Modal from '../../ui/Modal.jsx';
import { debug } from '../../../utils/debug.js';

const log = debug('ParentOptOutNoLinkModal');

/*
 * ParentOptOutNoLinkModal — "I have concerns, opt-out instead" on the self-serve welcome (flow A) when this tab has no invite link open. Opting a ward out without an account needs the secure link from the
 * notice email or SMS, so this says where to find it and what else works: create the account (every ward page then has Opt out) or log in. No Figma frame draws it (⚠️ ASSUMPTION; before this the button
 * went to the invited welcome's "This link is incomplete" error). `?state=opt-out` on the welcome opens it.
 * Props: isOpen, onClose.
 */
const ParentOptOutNoLinkModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" ariaLabel="Opt out your ward">
      <div
        data-testid="opt-out-no-link"
        className="flex flex-col gap-4 px-6 pb-6 pt-6 max-md:px-4 max-md:pb-4"
      >
        <h2 className="font-display text-[28px] leading-tight text-[#111]">
          Opt out with your link
        </h2>
        <p className="font-sans text-[14px] leading-6 text-[#595959]">
          To pause your ward&apos;s access without an account, open the link in the email or SMS we
          sent you when your ward registered, then choose &quot;I have concerns — opt-out
          instead&quot;. That link is how we know the request is yours.
        </p>
        <p className="font-sans text-[14px] leading-6 text-[#595959]">
          No link to hand? Create your parent account or log in: every ward page has an Opt out
          button, and your ward is told straight away.
        </p>
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-[10px] px-4 font-sans text-[14px] font-semibold text-[#70706e]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              log('log in');
              navigate('/onboarding/parent-login');
            }}
            className="h-11 rounded-[10px] border-2 border-[#111] bg-white px-5 font-sans text-[14px] font-bold"
          >
            Log in
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ParentOptOutNoLinkModal;
