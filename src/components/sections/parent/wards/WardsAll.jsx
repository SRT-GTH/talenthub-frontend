import { Link } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import ParentButton from '../ParentButton.jsx';
import WardChip from './WardChip.jsx';
import { STATUS_LEGEND, WARD_LIST } from './data/wardsData.js';
import { PARENT_PAGE_TEXT } from '../../../../copy/portals/parentCopy.js';
import { ParentSkeleton as Sk } from '../states/ParentHomeLoading.jsx';
import ParentStateCard from '../states/ParentStateCard.jsx';
import spotWard from '../../../../assets/parent/spot-ward.svg';
import offlineWarning from '../../../../assets/parent/2-0-warning.svg';

const log = debug('WardsAll');

/*
 * WardsAll — PW-01 "My wards · All" (Figma 10033:5115). Renders ONLY the main column (the page supplies <ParentFrame active="wards">).
 * Column 1329 wide, gap 24: title row (34/600 "My wards" + 16 #999 subtitle, "Link another ward" secondary 3D button right),
 * "Ward table" card (white, r24, px22 py8, rows py14 gap14: avatar 40 + name/line + chip + action link), "Statuses" legend (#ebf1ec r24 p22, three 360-wide notes).
 * Props: onLink ("Link another ward": the page sends it to /parent/link-ward). Rows link to /parent/wards/:id; a pending ward's "Resend" opens
 * Link a ward's "Request sent" step (/parent/link-ward?step=sent, as the home's "Remind Kwesi").
 * ⚠️ ASSUMPTION: the "Opted out" legend chip is only a legend in the demo (no mock ward is opted out; live wards show it).
 * Live loading / error rows (no Figma frame for this page): the PD-05 shimmer rows and a "Try again" row, as the home's PD-05 / PD-06.
 * Legend wraps to a column below 1024px; rows wrap their chip under the text on phones.
 */
// PW-08b (Figma 10052:3090): a link request nobody accepted in 14 days. ⚠️ ASSUMPTION: demo only (`?state=expired`); the API has no expiry, so a signed-in list never shows it.
const EXPIRED = {
  title: (w) => `${w.firstName}’s link request expired`,
  body: 'Children can decline or ignore a request. You can send a new one, or ask him for a link code.',
  line: (w) => `Request expired 31 Oct · ${w.firstName} didn’t accept within 14 days`,
};

const WardRow = ({ ward, last, expired }) => {
  const pending = ward.status === 'pending';
  const opted = Boolean(ward.optedOut);
  const linkCls =
    'shrink-0 rounded-[4px] font-sans text-[14px] leading-normal font-semibold whitespace-nowrap text-[#387440] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';
  return (
    <li
      className={`flex flex-wrap items-center gap-x-[14px] gap-y-[8px] py-[14px] ${
        last ? '' : 'border-b border-solid border-[#eeeee9]'
      }`}
    >
      <img
        src={ward.photo}
        alt=""
        width="40"
        height="40"
        className="size-[40px] shrink-0 rounded-full object-cover"
      />
      <div className="flex min-w-[200px] flex-1 flex-col gap-[3px] leading-normal">
        <p className="m-0 font-sans text-[15px] font-semibold text-[#1c2a21]">
          {ward.name} · {ward.relation}
        </p>
        <p className="m-0 font-sans text-[13px] text-[#575755]">
          {pending && expired ? EXPIRED.line(ward) : ward.listLine}
        </p>
      </div>
      <WardChip tone={pending ? 'pending' : opted ? 'opted' : 'active'}>
        {pending ? (expired ? 'Expired' : 'Pending link') : opted ? 'Opted out' : 'Active'}
      </WardChip>
      {pending ? (
        // Resend = the "Request sent" screen of Link a ward (the home card's "Remind Kwesi" goes there too).
        <Link
          to="/parent/link-ward?step=sent"
          onClick={() => log('Resend link request:', ward.id)}
          className={`cursor-pointer border-0 bg-transparent p-0 ${linkCls}`}
        >
          {ward.action}
        </Link>
      ) : (
        <Link
          to={`/parent/wards/${ward.id}`}
          onClick={() => log('open ward:', ward.id)}
          className={linkCls}
        >
          {ward.action}
        </Link>
      )}
    </li>
  );
};

// Live while GET /parent/me runs: three rows in the PD-05 shimmer (avatar 40, two bars, a chip), the row anatomy above.
const SkeletonRows = () => (
  <>
    {[0, 1, 2].map((i) => (
      <li
        key={i}
        aria-hidden="true"
        className={`flex items-center gap-[14px] py-[14px] ${i < 2 ? 'border-b border-solid border-[#eeeee9]' : ''}`}
      >
        <Sk className="size-[40px] shrink-0 rounded-full" />
        <span className="flex min-w-0 flex-1 flex-col gap-[8px]">
          <Sk className="h-[14px] w-[min(220px,60%)] rounded-[8px]" />
          <Sk className="h-[10px] w-[min(320px,80%)] rounded-[8px]" />
        </span>
        <Sk className="h-[26px] w-[64px] shrink-0 rounded-[99px]" />
      </li>
    ))}
  </>
);

// Live passes `wards` (parentLiveView wardView rows), `status` ('loading' | 'error' | 'ready'), `error` + `onRetry`, and `empty`
// copy for a parent with no ward yet (the home's "Link a ward" button sits above it).
const WardsAll = ({
  onLink,
  hide = [],
  wards = WARD_LIST,
  empty,
  status = 'ready',
  error,
  onRetry,
  expired = false,
  showLegend = true,
}) => {
  const list = wards.filter((w) => !hide.includes(w.id));
  log('render', { wards: list.length, status });
  return (
    <div className="mx-auto flex w-full max-w-[1329px] flex-col gap-[24px]">
      <div className="flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[16px]">
        <div className="flex min-w-0 flex-col gap-[3px]">
          <h1 className="m-0 font-sans text-[clamp(26px,1.97vw,34px)] leading-[1.2] font-semibold tracking-[-0.68px] text-[#1c2a21]">
            {PARENT_PAGE_TEXT.wards.title}
          </h1>
          <p className="m-0 font-sans text-[16px] leading-[24px] tracking-[0.2px] text-[#6b6b6b]">
            {PARENT_PAGE_TEXT.wards.subtitle}
          </p>
        </div>
        <ParentButton
          variant="secondary"
          onClick={() => {
            log('Link another ward');
            onLink?.();
          }}
        >
          Link another ward
        </ParentButton>
      </div>

      <div className="flex flex-col gap-[20px]">
        {expired && status === 'ready'
          ? list
              .filter((w) => w.status === 'pending')
              .slice(0, 1)
              .map((w) => (
                <div
                  key={w.id}
                  role="status"
                  className="flex items-start gap-[12px] rounded-[16px] bg-[#faf4e8] p-[16px]"
                >
                  <img src={offlineWarning} alt="" className="mt-[2px] size-[20px] shrink-0" />
                  <div className="flex min-w-0 flex-col gap-[2px] leading-normal">
                    <p className="m-0 font-sans text-[14px] font-semibold text-[#1c2a21]">
                      {EXPIRED.title(w)}
                    </p>
                    <p className="m-0 font-sans text-[12.5px] text-[#575755]">{EXPIRED.body}</p>
                  </div>
                </div>
              ))
          : null}
        {status === 'error' ? (
          <ParentStateCard
            role="alert"
            title="We couldn’t load your wards"
            actions={
              <>
                {onRetry ? (
                  <ParentButton
                    onClick={() => {
                      log('try again');
                      onRetry();
                    }}
                  >
                    Try again
                  </ParentButton>
                ) : null}
                <ParentButton variant="secondary" to="/parent/help">
                  Open Help
                </ParentButton>
              </>
            }
          >
            Check your internet and try again.{error ? ` ${error}` : ''} Your wards and anything
            waiting for your OK are safe.
          </ParentStateCard>
        ) : status === 'ready' && list.length === 0 ? (
          <ParentStateCard
            spot={spotWard}
            role="status"
            title="No ward linked yet"
            actions={
              <ParentButton
                onClick={() => {
                  log('Link a ward (empty)');
                  onLink?.();
                }}
              >
                Link a ward
              </ParentButton>
            }
          >
            {empty || 'Link your child with their 6-character code and they will show up here.'}
          </ParentStateCard>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-[16px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white px-[22px] py-[8px] shadow-[0_5px_8.5px_rgba(28,42,33,0.03)]">
            {status === 'loading' ? (
              <>
                <li className="sr-only" role="status">
                  Loading your wards…
                </li>
                <SkeletonRows />
              </>
            ) : null}
            {list.map((w, i) => (
              <WardRow key={w.id} ward={w} last={i === list.length - 1} expired={expired} />
            ))}
          </ul>
        )}

        {showLegend ? (
          <section
            aria-label="Ward statuses"
            className="grid grid-cols-1 gap-[20px] rounded-[24px] bg-[#ebf1ec] p-[22px] lg:min-h-[100px] lg:grid-cols-3 lg:items-center lg:gap-[clamp(24px,6.5vw,112px)]"
          >
            {STATUS_LEGEND.map((s) => (
              <div key={s.id} className="flex flex-col items-start gap-[6px]">
                <WardChip
                  tone={s.id === 'opted' ? 'opted' : s.id === 'pending' ? 'pending' : 'active'}
                >
                  {s.chip}
                </WardChip>
                <p className="m-0 max-w-[360px] font-sans text-[13px] leading-normal text-[#575755]">
                  {s.text}
                </p>
              </div>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
};

export default WardsAll;
