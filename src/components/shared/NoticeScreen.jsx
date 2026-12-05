import { Link } from 'react-router-dom';
import InlineState from '../ui/InlineState.jsx';
import PublicPageFrame from './PublicPageFrame.jsx';
import { ClockIcon, MailIcon, ShieldCheckIcon, WarningIcon } from './assets.jsx';
import { SUPPORT_EMAIL } from '../../utils/supportWhatsapp.js';

/*
 * NoticeScreen — a whole-page "this did not work" screen for the public link pages (an invite that was used or expired, a consent link that is broken):
 * the PublicPageFrame around one InlineState card (icon tile, title, message) with the way out and how to reach us.
 * Props: kind ('warning' | 'expired' | 'mail' | 'done'), title, message (node), actions (node), showSupport (default true).
 * Phone layouts for these link pages are not drawn; the card is one column and fits 320px.
 */
const KINDS = {
  warning: { tone: 'danger', Icon: WarningIcon },
  expired: { tone: 'amber', Icon: ClockIcon },
  mail: { tone: 'amber', Icon: MailIcon },
  done: { tone: 'mint', Icon: ShieldCheckIcon },
};

export const NoticeLink = ({ to, href, children }) => {
  const cls =
    'inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#387440] px-[18px] font-sans text-[15px] font-semibold text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';
  return href ? (
    <a href={href} className={cls}>
      {children}
    </a>
  ) : (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
};

const NoticeScreen = ({ kind = 'warning', title, message, actions, showSupport = true }) => {
  const { tone, Icon } = KINDS[kind] ?? KINDS.warning;
  return (
    <PublicPageFrame width="md">
      <InlineState
        tone={tone}
        iconNode={<Icon />}
        heading="h1"
        title={title}
        actions={actions}
        className="bg-white"
      >
        {message}
      </InlineState>
      {showSupport ? (
        <p className="m-0 text-center font-sans text-[14px] leading-[22px] text-[#595959]">
          Still stuck? Email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#387440]">
            {SUPPORT_EMAIL}
          </a>{' '}
          or see the{' '}
          <Link to="/faq" className="font-semibold text-[#387440]">
            help centre
          </Link>
          .
        </p>
      ) : null}
    </PublicPageFrame>
  );
};

export default NoticeScreen;
