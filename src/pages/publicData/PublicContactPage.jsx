import { Link } from 'react-router-dom';
import Breadcrumb from '../../components/sections/publicData/directory/Breadcrumb.jsx';
import PublicDataFrame from '../../components/sections/publicData/PublicDataFrame.jsx';
import { usePublicDataState } from '../../components/sections/publicData/publicDataState.js';
import PublicDataModals from '../../components/sections/publicData/share/PublicDataModals.jsx';
import SupportWhatsAppButton from '../../components/shared/SupportWhatsAppButton.jsx';
import { SUPPORT_EMAIL, SUPPORT_HOURS } from '../../utils/supportWhatsapp.js';
import { debug } from '../../utils/debug.js';

const log = debug('PublicContactPage');

/*
 * PublicContactPage — /data/contact. The footer "Contact" used to open an email with nothing around it. Not drawn in Figma; built from the directory
 * card look: three cards (ask the data team, report a figure that looks wrong, WhatsApp) and a pointer to the methodology page.
 */
const CARD =
  'flex flex-col items-start gap-[10px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[22px] shadow-[0_5px_17px_rgba(0,0,0,0.04)]';
const H2 = 'm-0 text-[18px] leading-[22px] font-semibold text-[#1c2a21]';
const P = 'm-0 text-[15px] leading-[22px] text-[#595959]';
const mail = (subject) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

const PublicContactPage = () => {
  const data = usePublicDataState();
  log('mount');
  return (
    <PublicDataFrame data={data} title="Contact" active="directory">
      <div className="flex flex-col gap-[24px] px-[clamp(16px,2.8vw,40px)] pt-[24px] pb-[48px] font-sans">
        <Breadcrumb items={[{ label: 'gth.com', to: '/data' }, { label: 'Contact' }]} />
        <header className="flex max-w-[661px] flex-col gap-[6px]">
          <h1 className="m-0 text-[26px] leading-[31px] font-semibold text-[#1c2a21] md:text-[34px] md:leading-[41px]">
            Contact the data team
          </h1>
          <p className={P}>
            Questions about a figure, a partner or how we count? Write to us and we will reply
            within 1 working day.
          </p>
        </header>
        <ul className="m-0 grid list-none grid-cols-1 gap-[16px] p-0 md:grid-cols-3">
          <li className={CARD}>
            <h2 className={H2}>Ask the data team</h2>
            <p className={P}>How a number was worked out, or a view you would like to see.</p>
            <a
              href={mail('Question about GTH public data')}
              onClick={() => log('email: question')}
              className="inline-flex min-h-[44px] items-center font-semibold text-[#387440]"
            >
              Email the data team
            </a>
          </li>
          <li className={CARD}>
            <h2 className={H2}>Report something wrong</h2>
            <p className={P}>
              A figure that looks off, or a partner or opportunity that is out of date.
            </p>
            <a
              href={mail('Correction to GTH public data')}
              onClick={() => log('email: correction')}
              className="inline-flex min-h-[44px] items-center font-semibold text-[#387440]"
            >
              Send a correction
            </a>
          </li>
          <li className={CARD}>
            <h2 className={H2}>WhatsApp</h2>
            <p className={P}>{SUPPORT_HOURS}</p>
            <SupportWhatsAppButton size="sm" />
          </li>
        </ul>
        <p className={P}>
          Counts under 5 are shown as “&lt;5” to protect privacy. See{' '}
          <Link to="/data/methodology" className="font-semibold text-[#387440]">
            how we count
          </Link>
          .
        </p>
      </div>
      <PublicDataModals
        data={data}
        scope={{ title: 'Contact', reportKind: 'overview', sharePath: 'contact' }}
      />
    </PublicDataFrame>
  );
};

export default PublicContactPage;
