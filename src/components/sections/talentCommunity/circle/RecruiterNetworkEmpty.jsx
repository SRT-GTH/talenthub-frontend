import { Link } from 'react-router-dom';
import { classNames } from '../../../../utils/classNames.js';
import spot from '../../../../assets/talent-circle/art/start-your-circle-spot.svg';
import { CARD, FOCUS_RING, HEADING } from './circleStyles.js';

/*
 * RecruiterNetworkEmpty — the recruiter "My network" for a signed-in recruiter (ADR-15, CM24-01 / CM24-09 / CM27-09).
 * There is no recruiter network backend yet (the circle API is for talents), so the page says so honestly instead of the
 * drawn sample network (invitations, "Network 128", suggested people). No levels, points or reply-rate claims (recruiters
 * have no gamification, PO 24 Oct). The drawn network stays for demo and preview pages.
 */
const RecruiterNetworkEmpty = () => (
  <section
    aria-labelledby="network-empty-title"
    className={classNames(CARD, 'flex flex-col items-center gap-[14px] p-[32px] max-sm:p-[16px]')}
  >
    <img src={spot} alt="" draggable="false" className="size-[120px] shrink-0" />
    <h2
      id="network-empty-title"
      className={classNames(HEADING, 'text-[24px] leading-[30px] max-sm:text-[21px]')}
    >
      Your network is empty
    </h2>
    <p className="m-0 max-w-[560px] text-center font-sans text-[15px] leading-[23px] text-[#595959]">
      Connecting with other recruiters, hiring managers and mentors isn’t open yet. When it is, the
      people you connect with will show here.
    </p>
    <Link
      to="/recruiter/community"
      className={classNames(
        'font-sans text-[14px] font-semibold text-[#387440] underline-offset-2 hover:underline',
        FOCUS_RING
      )}
    >
      Browse clubs
    </Link>
  </section>
);

export default RecruiterNetworkEmpty;
