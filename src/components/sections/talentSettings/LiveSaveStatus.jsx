import { classNames } from '../../../utils/classNames.js';

/* "Saved" / error line next to a live settings Save button (no Figma frame: plain and on-brand). tone: ok (green), error (red) or info (grey, a calm "not available yet"). */
const LiveSaveStatus = ({ status, className }) =>
  status ? (
    <p
      role={status.tone === 'error' ? 'alert' : 'status'}
      className={classNames(
        'm-0 text-[14px] font-medium',
        status.tone === 'error'
          ? 'text-[#c0392b]'
          : status.tone === 'info'
            ? 'text-[#575755]'
            : 'text-[#387440]',
        className
      )}
    >
      {status.text}
    </p>
  ) : null;

export default LiveSaveStatus;
