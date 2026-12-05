import { useState } from 'react';
import Button from '../ui/Button.jsx';
import { SUPPORT_EMAIL, supportWhatsappHref } from '../../utils/supportWhatsapp.js';
import { debug } from '../../utils/debug.js';

const log = debug('SupportWhatsAppButton');

/*
 * SupportWhatsAppButton — the WhatsApp support hand-off. With VITE_SUPPORT_WHATSAPP set it is a link that opens wa.me in a new tab with a ready message.
 * Without it the button stays, and pressing it shows a calm note ("not set up yet") with the email address as the way to reach us meanwhile.
 * Props: label, message (the ready text), variant / size (Button), className.
 */
const SupportWhatsAppButton = ({
  label = 'Open WhatsApp',
  message,
  variant = 'tertiary-subtle',
  size = 'md',
  className,
}) => {
  const [note, setNote] = useState(false);
  const href = supportWhatsappHref(message);
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => log('opening wa.me')}
        className="w-fit no-underline"
      >
        <Button variant={variant} size={size} className={className} tabIndex={-1}>
          {label}
        </Button>
      </a>
    );
  }
  return (
    <div className="flex flex-col items-start">
      <Button
        variant={variant}
        size={size}
        className={className}
        aria-expanded={note}
        onClick={() => {
          log('whatsapp not set up yet; showing the note');
          setNote(true);
        }}
      >
        {label}
      </Button>
      <p
        role="status"
        className={`m-0 max-w-[340px] font-sans text-[14px] leading-[20px] text-[#595959] ${note ? 'mt-2' : ''}`}
      >
        {note ? (
          <>
            WhatsApp support isn’t set up yet. For now, email us at{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#387440]">
              {SUPPORT_EMAIL}
            </a>
            .
          </>
        ) : null}
      </p>
    </div>
  );
};

export default SupportWhatsAppButton;
