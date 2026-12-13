import { debug } from './debug.js';

const log = debug('supportWhatsapp');

/*
 * The GTH support line on WhatsApp. The number comes from VITE_SUPPORT_WHATSAPP (digits with the country code, for example 233...).
 * Until it is set there is no number to open, so callers show the calm "not set up yet" state instead of a dead link.
 */
export const SUPPORT_WHATSAPP_NUMBER = String(import.meta.env.VITE_SUPPORT_WHATSAPP || '').replace(
  /\D/g,
  ''
);
export const SUPPORT_EMAIL = 'info@ghanatalenthub.com';
export const SUPPORT_HOURS = 'Weekdays 8am to 6pm, Ghana time.';

export const hasSupportWhatsapp = () => SUPPORT_WHATSAPP_NUMBER.length > 0;

/* wa.me link with a ready message, or null when the number is not set. */
export const supportWhatsappHref = (text = 'Hi GTH, I need help with ') => {
  if (!SUPPORT_WHATSAPP_NUMBER) {
    log('no VITE_SUPPORT_WHATSAPP set; WhatsApp support is not available yet');
    return null;
  }
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
};
