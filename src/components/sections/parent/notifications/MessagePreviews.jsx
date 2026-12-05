import { Link, useSearchParams } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import ParentButton from '../ParentButton.jsx';
import { MESSAGES, MESSAGES_PAGE as T, REPLY_PLACEHOLDER, SENDER } from './data/messagesData.js';

const log = debug('MessagePreviews');

/*
 * MessagePreviews — PN-05 / PN-06 / PN-07 "SMS and WhatsApp messages" (Figma "Parent · 09 Notifications and messages", 390 x 844 phone frames, radius 44, fill #f8f8f4) as three phone previews on
 * /parent/notifications/messages. `?m=sms-joined | whatsapp-weekly | sms-turns18` shows one phone on its own (the frame URL); no key shows all three side by side (wrapping on narrow screens).
 * SMS and WhatsApp share one layout in Figma: status bar (white, 42), chat header (white, 65, hairline #e7e7e7: back chevron, 40px green GTH avatar, "Ghana Talent Hub" + grey channel line), the
 * day pill, a white bubble (radius 4 18 18 18, padding 14) with the time under the text, white outlined quick-reply rows (radius 14, height 44, green 600 label) and the input bar (white, 89).
 * The text is in data/messagesData.js, copied from the frames. The phone shrinks to the screen width; each phone is marked "Preview" in its caption.
 */
const StatusBar = () => (
  <div className="flex h-[42px] items-center justify-between bg-white px-[32px] pt-[6px] font-sans text-[#1c2a21]">
    <span className="text-[15px] leading-[18px] font-semibold">9:41</span>
    <span aria-hidden="true" className="text-[12px] leading-[14px] tracking-[1px]">
      ●●●&nbsp;&nbsp;▮
    </span>
  </div>
);

const Phone = ({ msg }) => (
  <figure className="m-0 flex w-[390px] max-w-full flex-col gap-[12px]">
    <div
      role="img"
      aria-label={`${msg.label}, preview of the message`}
      className="flex min-h-[844px] flex-col overflow-hidden rounded-[44px] border border-solid border-[#e7e7e7] bg-[#f8f8f4] max-sm:min-h-0"
    >
      <StatusBar />
      <div className="flex h-[65px] items-center gap-[12px] border-0 border-b border-solid border-[#e7e7e7] bg-white px-[16px]">
        <span aria-hidden="true" className="w-[12px] text-[28px] leading-[33px] text-[#387440]">
          ‹
        </span>
        <span
          aria-hidden="true"
          className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#387440] font-sans text-[12px] font-bold text-white"
        >
          GTH
        </span>
        <span className="flex min-w-0 flex-col gap-[2px] font-sans">
          <span className="text-[16px] leading-[19px] font-semibold text-[#1c2a21]">{SENDER}</span>
          <span className="text-[12px] leading-[14px] text-[#575755]">{msg.subtitle}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col items-start gap-[10px] px-[16px] pt-[16px] pb-[16px]">
        <span className="rounded-[8px] bg-white px-[10px] py-[4px] font-sans text-[12px] leading-[14px] font-medium text-[#575755]">
          {msg.day}
        </span>
        <div className="flex w-[310px] max-w-full flex-col gap-[6px] rounded-[4px_18px_18px_18px] bg-white p-[14px] font-sans">
          <p className="m-0 text-[14.5px] leading-[20px] whitespace-pre-line text-[#1c2a21]">
            {msg.text}
          </p>
          <span className="text-[12px] leading-[14px] text-[#575755]">{msg.time}</span>
        </div>
        {msg.buttons.map((b) => (
          <span
            key={b}
            className="flex h-[44px] w-[310px] max-w-full items-center justify-center rounded-[14px] border border-solid border-[#e7e7e7] bg-white font-sans text-[14px] font-semibold text-[#387440]"
          >
            {b}
          </span>
        ))}
      </div>
      <div className="flex h-[89px] items-start bg-white px-[12px] pt-[12px]">
        <span className="flex h-[43px] w-full items-center rounded-[20px] border border-solid border-[#e7e7e7] px-[13px] font-sans text-[14px] text-[#575755]">
          {REPLY_PLACEHOLDER}
        </span>
      </div>
    </div>
    <figcaption className="flex flex-col gap-[4px] px-[4px]">
      <span className="flex flex-wrap items-center gap-[8px] font-sans text-[15px] font-semibold text-[#1c2a21]">
        {msg.label}
        <span className="rounded-full bg-[#faf4e8] px-[10px] py-[3px] text-[12px] font-bold text-[#8c620a]">
          {T.preview}
        </span>
      </span>
      <span className="font-sans text-[13px] leading-[18px] text-[#575755]">{msg.when}</span>
    </figcaption>
  </figure>
);

const MessagePreviews = () => {
  const [params] = useSearchParams();
  const one = MESSAGES.find((m) => m.id === params.get('m'));
  const shown = one ? [one] : MESSAGES;
  log('render', { shown: shown.map((m) => m.id) });
  return (
    <div className="mx-auto flex w-full max-w-[1329px] flex-col gap-[24px]">
      <div className="flex flex-col gap-[6px]">
        <h1 className="m-0 font-sans text-[clamp(26px,1.97vw,34px)] leading-[1.2] font-semibold tracking-[-0.68px] text-[#1c2a21]">
          {T.title}
        </h1>
        <p className="m-0 max-w-[720px] font-sans text-[16px] leading-[24px] tracking-[0.2px] text-[#999]">
          {T.subtitle}
        </p>
      </div>
      <div className="flex flex-wrap gap-[32px]">
        {shown.map((m) => (
          <Phone key={m.id} msg={m} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-[12px]">
        <ParentButton variant="secondary" to="/parent/notifications">
          {T.back}
        </ParentButton>
        <Link
          to="/parent/settings?tab=notifications"
          onClick={() => log('notification settings')}
          className="font-sans text-[14px] font-semibold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        >
          {T.settings}
        </Link>
      </div>
    </div>
  );
};

export default MessagePreviews;
