import StatusToast from '../../ui/StatusToast.jsx';
import successIcon from '../../../assets/parent/buddy-toast-success.svg';
import closeIcon from '../../../assets/recruiter/welcome-back-toast-close.svg';
import { debug } from '../../../utils/debug.js';

const log = debug('WardReadyToast');

/*
 * WardReadyToast — the parent Career Buddy's "ward account created" card (Figma 7958:187261, in frame 7958:187028): white, r12,
 * 1px gradient border, gold check, two lines of 15px text and a close button. A variant of `ui/StatusToast` (look and position only).
 * Props: duration (ms, default 4000), onClose.
 */
const WardReadyToast = ({ duration = 4000, onClose }) => {
  log('render');
  return (
    <StatusToast
      duration={duration}
      onClose={onClose}
      wrapperClassName="pointer-events-none fixed inset-0 z-[80] flex items-start justify-center bg-[#1c2a21]/5 pt-[22px]"
      faceClassName="pointer-events-auto flex w-[376px] max-w-[calc(100vw-24px)] items-center justify-between gap-[16px] rounded-[12px] border border-solid border-transparent px-[16px] py-[11px] shadow-[0_2px_5.6px_rgba(200,149,26,0.12)] [background:linear-gradient(#fff,#fff)_padding-box,linear-gradient(113deg,#c2c7a2_0%,#c7a23c_100%)_border-box]"
    >
      <span className="flex items-center gap-[10px]">
        <img src={successIcon} alt="" aria-hidden="true" className="block size-[24px] shrink-0" />
        <span className="max-w-[250px] font-sans text-[15px] leading-[20px] text-[#404040]">
          <span className="font-semibold">Congratulations,</span> your ward&rsquo;s account has been
          created successfully
        </span>
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
        className="flex size-[24px] shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
      >
        <img src={closeIcon} alt="" aria-hidden="true" className="block size-[20px]" />
      </button>
    </StatusToast>
  );
};

export default WardReadyToast;
