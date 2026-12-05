import { debug } from '../../../../utils/debug.js';
import DialogCard, { DialogCloseButton } from '../../../ui/DialogCard.jsx';
import ParentButton from '../ParentButton.jsx';
import spotCertificate from '../../../../assets/parent/spot-certificate.svg';
import { CERTIFICATE_VIEWER as C } from './data/reviewData.js';
import { isSafeFileUrl } from './reviewState.js';

const log = debug('CertificateViewer');

/*
 * CertificateViewer — the certificate file a ward added, in a dialog over the certificate dialog (no Figma frame draws it, ⚠️ ASSUMPTION; reached from "Open full file" in CertificateDialog, `?modal=certificate-file`).
 * 880 wide, r24, p32: title + close, then either the file or a calm "not available yet" state.
 *   url is a safe link (https, or a path on this site): an image shows as an image, anything else (a PDF) in a frame, with "Open in a new tab" and Close.
 *   no url: the Certificate spot, "The file is not available yet", one honest line and Close. The parent can still approve or decline from the details.
 * Props: url (string | undefined), title, onClose. `isSafeFileUrl` (reviewState.js) also lets the page drop an unsafe `?file=` before it reaches the dialog.
 * Demo: the mock certificate has no file, so the dialog opens on the "not available yet" state; `?modal=certificate-file&file=<https url>` shows the file state.
 */
const isImage = (url) => /\.(png|jpe?g|webp|gif|svg)(\?|#|$)/i.test(url);

const CertificateViewer = ({ url, title = C.title, onClose }) => {
  const file = isSafeFileUrl(url) ? url : null;
  log('render', { hasFile: Boolean(file) });
  return (
    <DialogCard
      label={title}
      onClose={onClose}
      width={880}
      padding={32}
      gap={16}
      className="items-stretch max-sm:!p-[20px]"
    >
      <div className="flex items-start gap-[12px]">
        <h2 className="m-0 min-w-0 flex-1 text-[26px] leading-[1.25] font-semibold tracking-[-0.13px] text-[#1c2a21]">
          {title}
        </h2>
        <DialogCloseButton onClose={onClose} tone="grey" />
      </div>

      {file ? (
        <>
          <div className="overflow-hidden rounded-[18px] border border-solid border-[#e7e7e7] bg-[#f8f8f4]">
            {isImage(file) ? (
              <img
                src={file}
                alt={C.imageAlt}
                className="mx-auto block max-h-[min(70dvh,640px)] max-w-full object-contain"
              />
            ) : (
              <iframe
                title={C.frameTitle}
                src={file}
                className="block h-[min(70dvh,640px)] w-full border-0"
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-[12px]">
            <a
              href={file}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => log('open in a new tab')}
              className="rounded-[4px] font-sans text-[14px] font-semibold text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              {C.newTab}
            </a>
            <ParentButton variant="secondary" onClick={onClose}>
              {C.close}
            </ParentButton>
          </div>
        </>
      ) : (
        <div
          role="status"
          className="flex flex-col items-center gap-[10px] rounded-[18px] bg-accent-light p-[clamp(24px,3vw,40px)] text-center"
        >
          <img src={spotCertificate} alt="" aria-hidden="true" className="size-[88px]" />
          <p className="m-0 text-[20px] leading-[25px] font-semibold text-[#1c2a21]">
            {C.missingTitle}
          </p>
          <p className="m-0 max-w-[460px] text-[14px] leading-[20px] text-[#575755]">
            {C.missingBody}
          </p>
          <div className="pt-[6px]">
            <ParentButton variant="secondary" onClick={onClose}>
              {C.close}
            </ParentButton>
          </div>
        </div>
      )}
    </DialogCard>
  );
};

export default CertificateViewer;
