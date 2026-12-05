import ParentFrame from '../../components/sections/parent/ParentFrame.jsx';
import MessagePreviews from '../../components/sections/parent/notifications/MessagePreviews.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

/*
 * ParentMessagePreviewPage — /parent/notifications/messages: previews of the SMS and WhatsApp messages (Figma PN-05 / PN-06 / PN-07). `?m=sms-joined | whatsapp-weekly | sms-turns18` shows one.
 * ⚠️ ASSUMPTION: the path is ours; it is reached from the "Where you get these" card on Notifications.
 */
const ParentMessagePreviewPage = () => {
  useDocumentTitle('Messages we send you');
  return (
    <ParentFrame active="notifications">
      <MessagePreviews />
    </ParentFrame>
  );
};

export default ParentMessagePreviewPage;
