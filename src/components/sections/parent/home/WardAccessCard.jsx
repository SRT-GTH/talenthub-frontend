import { Link } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import pauseIcon from '../../../../assets/parent/optout-pause.svg';

const log = debug('WardAccessCard');

/*
 * Round 2 (WP-R2-01; US-1.1.2-02, US-7.2-03; 07 PD06-01, PD03-08). Live parent home only (GET /parent/me wards).
 *   WardAccessBanner  one status line per ward whose access is paused (by a parent, by GTH, or turned off), on top of the
 *                     home, with a link to that ward's page. Nothing when every ward is active.
 *   WardAccessCard    "Opt out a ward": every linked ward with its access status and the one action that applies
 *                     (Opt out -> the ward page's opt-out dialog, Restore -> its restore dialog, else Open).
 * ⚠️ ASSUMPTION: no Figma frame draws either; they reuse the PO-02 paused-banner colours and the home card look.
 */
const STATUS = {
  active: { chip: 'Active', tone: 'bg-[#ebf1ec] text-[#387440]' },
  opted_out: { chip: 'Paused', tone: 'bg-[#f9ebea] text-[#c0392b]' },
  suspended: { chip: 'Paused by GTH', tone: 'bg-[#f9ebea] text-[#c0392b]' },
  deactivated: { chip: 'Turned off', tone: 'bg-[#f1f1ee] text-[#575755]' },
};
const statusOf = (w) => (STATUS[w?.status] ? w.status : 'active');
const firstOf = (w) => w?.firstName || w?.name || 'Your ward';
const LINK =
  'font-sans text-[14px] leading-normal font-semibold text-[#387440] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';

const bannerLine = (w) => {
  const name = firstOf(w);
  if (w.status === 'suspended')
    return `GTH has paused ${name}’s account. Recruiters, schools and clubs can’t see the profile.`;
  if (w.status === 'deactivated') return `${name}’s account is turned off. The profile is hidden.`;
  return `${name}’s access is paused. ${name} can’t sign in, and recruiters, schools and clubs can’t see the profile. The data is kept.`;
};

export const WardAccessBanner = ({ wards }) => {
  const paused = (wards || []).filter((w) => statusOf(w) !== 'active');
  if (!paused.length) return null;
  log('banner', { paused: paused.length });
  return (
    <div
      role="status"
      className="flex flex-col gap-[10px] rounded-[16px] bg-[#f9ebea] p-[16px]"
      aria-label="Paused accounts"
    >
      {paused.map((w) => (
        <div key={w.id} className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px]">
          <img src={pauseIcon} alt="" aria-hidden="true" className="size-[20px] shrink-0" />
          <span className="min-w-0 flex-1 font-sans text-[14px] leading-normal text-[#1c2a21]">
            {bannerLine(w)}
          </span>
          <Link to={`/parent/wards/${encodeURIComponent(w.id)}`} className={LINK}>
            {`Open ${firstOf(w)}’s page`}
          </Link>
        </div>
      ))}
    </div>
  );
};

const WardAccessCard = ({ wards }) => {
  const list = wards || [];
  if (!list.length) return null;
  return (
    <section
      aria-labelledby="ward-access-title"
      className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[22px] shadow-[0_5px_8.5px_rgba(28,42,33,0.03)]"
    >
      <div className="flex flex-col gap-[4px]">
        <h2
          id="ward-access-title"
          className="m-0 font-sans text-[20px] leading-[1.25] font-semibold tracking-[-0.1px] text-[#1c2a21]"
        >
          Opt out a ward
        </h2>
        <p className="m-0 font-sans text-[14px] leading-normal text-[#575755]">
          Pausing a ward stops them signing in and hides their profile from recruiters, schools and
          clubs. Their data is kept. You confirm with a code we email you, and you can restore
          access later.
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {list.map((w) => {
          const s = statusOf(w);
          const to = `/parent/wards/${encodeURIComponent(w.id)}`;
          const action =
            s === 'active'
              ? { label: `Opt out ${firstOf(w)}`, to: `${to}?modal=opt-out` }
              : s === 'opted_out'
                ? { label: 'Restore access', to: `${to}?modal=restore` }
                : { label: 'Open', to };
          return (
            <li
              key={w.id}
              className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px] border-t border-solid border-[#efefea] py-[12px] first:border-t-0"
            >
              <span className="min-w-0 flex-1 font-sans text-[15px] leading-normal font-semibold text-[#1c2a21]">
                {w.name || firstOf(w)}
              </span>
              <span
                className={`rounded-full px-[10px] py-[3px] font-sans text-[12px] leading-normal font-semibold ${STATUS[s].tone}`}
              >
                {STATUS[s].chip}
              </span>
              <Link to={action.to} className={LINK}>
                {action.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default WardAccessCard;
