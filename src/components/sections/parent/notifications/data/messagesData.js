/*
 * messagesData — the three messages the backend sends a parent outside the app (Figma "Parent · 09 Notifications and messages": PN-05 SMS "Abena joined GTH", PN-06 WhatsApp "Weekly summary",
 * PN-07 SMS "Abena turns 18 soon"). Every string below is copied verbatim from the frames' text layers (curly quotes, en dash and all). The links (gth.gov.gh/p/…) are drawn as plain text inside the
 * message and stay plain text here. Sample persona: Emma Mensah, mother of Abena.
 * Each message: id (the `?m=` URL key), frame, channel ('sms' | 'whatsapp'), label and when (our caption under the phone, not part of the frame), subtitle (the grey line under the sender),
 * day (the pill above the message), time, text (the bubble; blank lines separate paragraphs), buttons (the quick-reply rows under the bubble), reply (the placeholder in the input bar).
 */
export const SENDER = 'Ghana Talent Hub';
export const REPLY_PLACEHOLDER = 'Reply YES, NO or STOP';

export const MESSAGES = [
  {
    id: 'sms-joined',
    frame: 'PN-05',
    channel: 'sms',
    label: 'SMS · Abena joined GTH',
    when: 'Sent when your ward creates an account and names you as their parent.',
    subtitle: 'SMS · official sender GTH-GOV',
    day: '2 Sep',
    time: '09:12',
    text: 'Hello Emma. Abena Mensah (16) created a Ghana Talent Hub account today and named you as her mother. Her account is active.\n\nShe can learn, take assessments and volunteer. She can’t take paid jobs or message recruiters.\n\nYou don’t need to do anything. To see her profile or opt her out: gth.gov.gh/p/7KQ2',
    buttons: ['See Abena’s profile', 'Opt her out'],
  },
  {
    id: 'whatsapp-weekly',
    frame: 'PN-06',
    channel: 'whatsapp',
    label: 'WhatsApp · Weekly summary',
    when: 'Sent every Sunday, unless you turn the weekly summary off in Settings.',
    subtitle: 'WhatsApp · verified business',
    day: 'Sunday',
    time: '18:00',
    text: 'Your week on GTH, 13–19 Oct\n\nAbena: passed her SQL quick check and added a certificate. It waits for you.\nElliot: finished his personality quiz.\n\n1 payment waits: GHS 90 for Python Basics. It expires in 46 hours.',
    buttons: ['Approve GHS 90', 'Open GTH', 'Stop weekly summaries'],
  },
  {
    id: 'sms-turns18',
    frame: 'PN-07',
    channel: 'sms',
    label: 'SMS · Abena turns 18 soon',
    when: 'Sent before your ward turns 18.',
    subtitle: 'SMS · official sender GTH-GOV',
    day: '12 Feb 2028',
    time: '08:30',
    text: 'Abena turns 18 on 12 March 2028. From that day she manages her own profile and wallet, and your parent controls end.\n\nYour evaluations stay on her profile. She can invite you as a trusted person.\n\nWhat changes: gth.gov.gh/p/18',
    buttons: ['What changes at 18'],
  },
];

export const MESSAGES_PAGE = {
  title: 'Messages we send you',
  subtitle:
    'Approvals and big moments also reach you by SMS and WhatsApp, so you never miss one. These are previews with a sample ward.',
  preview: 'Preview',
  back: 'Back to notifications',
  settings: 'Notification settings',
  seeAll: 'See the messages we send',
};
