import { useState } from 'react';
import { Link } from 'react-router-dom';
import PublicPageFrame from '../../components/shared/PublicPageFrame.jsx';
import { debug } from '../../utils/debug.js';

const log = debug('AdminAskSuperAdminPage');

/*
 * AdminAskSuperAdminPage — /admin/help/set-up (public, no staff session): where "Ask your Super Admin" on the staff sign-in leads. Not drawn in Figma.
 * Says how a staff account comes to exist (a Super Admin creates it in Settings › Staff accounts and the set-up link arrives by email, lasting 24 hours)
 * and gives a ready message to send, with a Copy button. A Super Admin is reached outside the product, so nothing is sent from here.
 */
const MESSAGE =
  'Hi, I need a set-up link for the GTH Platform Admin. Please add me in Settings > Staff accounts with the right role. My work email is: ';

const STEPS = [
  'A Super Admin adds you in Settings › Staff accounts and picks your role.',
  'You get a set-up link by email. It lasts 24 hours.',
  'Open the link, choose a password and set up 2-step sign-in.',
  'If the link has run out, use “Forgot password?” on the sign-in page, or ask for a new one.',
];

const AdminAskSuperAdminPage = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MESSAGE);
      log('message copied');
      setCopied(true);
    } catch (err) {
      log.error('clipboard unavailable', err?.message);
      setCopied(false);
    }
  };
  return (
    <PublicPageFrame width="md">
      <h1 className="m-0 font-sans text-[26px] leading-[32px] font-semibold text-[#1c2a21]">
        Ask your Super Admin for a set-up link
      </h1>
      <p className="m-0 font-sans text-[15px] leading-[24px] text-[#4b5563]">
        Staff accounts are not self-service. Your Super Admin creates yours, and this is how it
        works.
      </p>
      <ol className="m-0 flex flex-col gap-[8px] pl-[22px] font-sans text-[15px] leading-[24px] text-[#1c2a21]">
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div className="flex flex-col gap-[10px] rounded-[16px] border border-solid border-[#e5e5e5] bg-white p-[20px]">
        <p className="m-0 font-sans text-[14px] font-semibold text-[#1c2a21]">
          A message you can send
        </p>
        <p className="m-0 rounded-[10px] bg-[#f8f8f4] p-[12px] font-sans text-[14px] leading-[22px] text-[#3f4a43]">
          {MESSAGE}
        </p>
        <div className="flex flex-wrap items-center gap-[12px]">
          <button
            type="button"
            onClick={copy}
            className="h-[44px] cursor-pointer rounded-[10px] border-0 bg-[#387440] px-[18px] font-sans text-[15px] font-semibold text-white"
          >
            Copy message
          </button>
          <span role="status" className="font-sans text-[14px] text-[#595959]">
            {copied ? 'Copied. Paste it into an email or chat to your Super Admin.' : ''}
          </span>
        </div>
      </div>
      <Link
        to="/admin/sign-in"
        className="font-sans text-[15px] font-semibold text-[#387440] underline"
      >
        Back to staff sign-in
      </Link>
    </PublicPageFrame>
  );
};

export default AdminAskSuperAdminPage;
