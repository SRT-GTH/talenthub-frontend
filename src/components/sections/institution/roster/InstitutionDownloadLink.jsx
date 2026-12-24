import { Roster20DownloadIcon } from './rosterIcons.jsx';

/*
 * InstitutionDownloadLink — the green "Download ..." link button of the upload dialog's footer (Figma "Download error report", 11.2.2d 8590:385302).
 * Props: onClick, children (the label).
 */
const InstitutionDownloadLink = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex min-h-[24px] cursor-pointer items-center gap-[6px] border-0 bg-transparent p-0 font-sans text-[14px] leading-[17px] font-semibold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] text-left"
  >
    <Roster20DownloadIcon className="size-[16px] shrink-0" />
    {children}
  </button>
);

export default InstitutionDownloadLink;
