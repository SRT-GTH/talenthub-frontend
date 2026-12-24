import { useState } from 'react';
import { classNames } from '../../../utils/classNames.js';
import {
  JobArrowIcon,
  JobBookmarkIcon,
  JobBriefIcon,
  JobCashIcon,
  JobConfidentialLockIcon,
  JobEyeIcon,
  JobPinIcon,
  JobStepCheckIcon,
  JobWhyCheckIcon,
} from '../../shared/assets.jsx';
import NotifButton from '../notifications/NotifButton.jsx';
import { JobSticker } from './JobsChrome.jsx';
import { APPLIED_COPY, BROWSE_COPY, SAVED_COPY } from './talentJobsData.js';

/*
 * Job cards / rows for every list frame (Figma J-01 7503:104 cards, J-01L 7559:6406 list, J-18 browse rows,
 * J-19 saved cards, J-10 applied rows). Card = 430 wide r22 p18 gap14; the first card is "featured"
 * (ink border + shelf + green primary button), the rest are hairline cards with a white button.
 */
const Logo = ({ company, size = 40 }) =>
  company.confidential ? (
    <span
      className="flex shrink-0 items-center justify-center rounded-[12px] border border-dashed border-[rgba(28,42,33,0.35)] bg-[#f8f8f4]"
      style={{ width: size, height: size }}
    >
      <JobConfidentialLockIcon className="size-[19px]" />
    </span>
  ) : company.logo ? (
    <img
      src={company.logo}
      alt=""
      aria-hidden="true"
      className="shrink-0 rounded-[12px]"
      style={{ width: size, height: size }}
    />
  ) : (
    // Live postings without a logo: initials tile (never a borrowed brand mark).
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[12px] bg-[#ebf1ec] font-sans text-[14px] font-bold text-[#2d5d33]"
      style={{ width: size, height: size }}
    >
      {company.initials ||
        String(company.name || '?')
          .slice(0, 1)
          .toUpperCase()}
    </span>
  );

export const BookmarkButton = ({ on, onClick, title }) => (
  <button
    type="button"
    aria-pressed={on}
    aria-label={`${on ? 'Unsave' : 'Save'} ${title}`}
    onClick={onClick}
    className={classNames(
      'flex size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-solid p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]',
      // Saved: ink circle with a gold bookmark (Figma's "Save" on state), shelf shadow in Playful.
      on
        ? 'border-[#1c2a21] bg-[#1c2a21] playful:shadow-[2px_2px_0_rgba(28,42,33,0.25)]'
        : 'border-[rgba(28,42,33,0.12)] bg-white'
    )}
  >
    <JobBookmarkIcon
      className={classNames(
        'size-[15px]',
        on ? '[&_path]:fill-[#ffd86b] [&_path]:stroke-[#ffd86b]' : null
      )}
    />
  </button>
);

const MetaChip = ({ icon, children }) => {
  const Icon = icon;
  return (
    <span className="inline-flex items-center gap-[5px] rounded-full border border-solid border-transparent bg-[#f8f8f4] px-[8px] py-[3px] playful:border-[rgba(28,42,33,0.35)] playful:py-[4px] font-sans text-[12px] leading-[normal] text-[#1c2a21]">
      <Icon className="size-[13px] shrink-0" />
      {children}
    </span>
  );
};

const WhyChip = ({ children }) => (
  <span className="inline-flex items-center gap-[4px] rounded-full border border-solid border-[#c1d4c4] bg-white px-[8px] py-[3px] font-sans text-[11.5px] leading-[normal] text-[#2d5d33] max-lg:text-[12px]">
    <JobWhyCheckIcon className="size-[11px] shrink-0" />
    {children}
  </span>
);

const SignalChip = ({ children }) => (
  <span className="inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border border-solid border-[#c8951a] bg-[#faf4e8] px-[8px] py-[3px] font-sans text-[11.5px] leading-[normal] font-semibold text-[#8a6410] max-lg:text-[12px]">
    <JobEyeIcon className="size-[12px] shrink-0" />
    {children}
  </span>
);

const Meter = ({ pct }) => (
  <span
    className="h-[8px] w-[110px] shrink-0 overflow-hidden rounded-full bg-white"
    aria-hidden="true"
  >
    <span
      className={classNames(
        'block h-full rounded-full',
        pct >= 80 ? 'bg-[#387440]' : 'bg-[#c8951a]'
      )}
      style={{ width: `${pct}%` }}
    />
  </span>
);

/* Cards ------------------------------------------------------------------------------------------ */
export const MatchCard = ({
  job,
  featured,
  saved,
  onSave,
  onOpen,
  onDismiss,
  showDismiss,
  footer,
  hideOpen,
}) => {
  const { company } = job;
  return (
    <article
      className={classNames(
        'group flex min-w-0 flex-col gap-[14px] rounded-[22px] bg-white p-[18px]',
        featured
          ? 'border border-solid border-[rgba(28,42,33,0.1)] shadow-[0_1px_2px_rgba(28,42,33,0.04),0_2px_8px_rgba(28,42,33,0.04)] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[0_4px_0_rgba(28,42,33,0.45),0_10px_24px_rgba(28,42,33,0.06)]'
          : 'border border-solid border-[#e1eae2]',
        job.dim ? 'opacity-60' : null
      )}
    >
      <div className="flex items-center gap-[10px]">
        <Logo company={company} />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="truncate font-sans text-[13.5px] leading-[normal] font-semibold text-[#1c2a21]">
            {company.name}
          </span>
          <span className="truncate font-sans text-[12px] leading-[normal] text-[#737373] max-lg:text-[12px]">
            {company.sector ?? job.signal}
          </span>
        </div>
        {job.isNew ? <JobSticker>New</JobSticker> : null}
        {job.statusPill}
        {onDismiss ? (
          <button
            type="button"
            onClick={() => onDismiss(job)}
            className={classNames(
              'hidden cursor-pointer items-center gap-[4px] rounded-full border-0 bg-[#1c2a21] px-[10px] py-[5px] font-sans text-[11.5px] leading-[normal] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] lg:inline-flex',
              showDismiss
                ? 'opacity-100'
                : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
            )}
          >
            <span aria-hidden="true">×</span> Not for me
          </button>
        ) : null}
        {onSave ? <BookmarkButton on={saved} onClick={onSave} title={job.title} /> : null}
      </div>
      <h3 className="m-0 font-sans text-[23px] leading-[1.2] font-semibold tracking-[-0.01em] text-[#1c2a21] playful:font-heading max-sm:text-[21px]">
        {job.title}
      </h3>
      <div className="flex flex-wrap gap-[6px]">
        <MetaChip icon={JobPinIcon}>{job.location}</MetaChip>
        <MetaChip icon={JobBriefIcon}>{job.type}</MetaChip>
        {job.pay ? <MetaChip icon={JobCashIcon}>{job.pay}</MetaChip> : null}
        {job.lock ? <MetaChip icon={JobConfidentialLockIcon}>{job.lock}</MetaChip> : null}
      </div>
      <div
        className={classNames(
          'flex flex-col gap-[10px] rounded-[16px] p-[12px]',
          job.dim || !job.match ? 'bg-[#f8f8f4]' : 'bg-[#ebf1ec]'
        )}
      >
        {job.match ? (
          <div className="flex items-center gap-[10px]">
            <span className="font-sans text-[23px] leading-[1] font-semibold text-[#1c2a21] playful:font-heading">
              {job.match}%
            </span>
            <span className="font-sans text-[12px] leading-[normal] text-[#595959]">match</span>
            <Meter pct={job.match} />
          </div>
        ) : (
          <div className="flex items-center gap-[8px]">
            <span
              aria-hidden="true"
              className="font-sans text-[23px] leading-[29px] font-semibold text-[#1c2a21]"
            >
              —
            </span>
            <span className="font-sans text-[13px] leading-[16px] font-semibold text-[#595959]">
              {BROWSE_COPY.unmatched}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-[6px]">
          {(job.why || []).map((w) => (
            <WhyChip key={w}>{w}</WhyChip>
          ))}
          {job.nudge ? (
            <span className="rounded-full border border-solid border-[#bfbfbf] bg-white px-[10px] py-[4px] font-sans text-[12px] leading-[14px] font-medium text-[#2d5d33]">
              + {job.nudge}
            </span>
          ) : null}
          {job.tip ? (
            <span className="font-sans text-[12px] leading-[14px] font-medium text-[#595959]">
              + {job.tip}
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[8px]">
        <span className="font-sans text-[12px] leading-[normal] text-[#737373]">{job.posted}</span>
        <div className="flex items-center gap-[8px]">
          {footer}
          {onDismiss ? (
            <button
              type="button"
              onClick={() => onDismiss(job)}
              className="cursor-pointer whitespace-nowrap border-0 bg-transparent px-[6px] font-sans text-[12px] leading-[normal] font-semibold text-[#595959] hover:underline focus-visible:outline-2 focus-visible:outline-[#387440] lg:hidden"
            >
              Not for me
            </button>
          ) : null}
          {hideOpen ? null : (
            <NotifButton
              size="sm"
              tone={featured ? 'primary' : 'secondary'}
              onClick={() => onOpen?.(job)}
            >
              View opportunity
            </NotifButton>
          )}
        </div>
      </div>
    </article>
  );
};

/* Saved card (J-19): same body; "Closes in 2 days" / "Closed" sticker instead of New. Open roles keep only "View
 * opportunity" (the ink bookmark unsaves); a closed role is dimmed and only offers "Remove". */
export const SavedCard = ({ job, status, featured, onRemove, onOpen }) => {
  const closed = status === 'closed';
  const pill =
    status === 'open' ? null : (
      <JobSticker
        className={classNames(
          'whitespace-nowrap text-[11px] font-bold text-[#1f4a2b]',
          closed ? 'text-[11.5px] playful:rotate-0 playful:bg-[#e1eae2]' : null
        )}
      >
        {closed ? SAVED_COPY.closed : SAVED_COPY.closesIn}
      </JobSticker>
    );
  return (
    <MatchCard
      job={{ ...job, isNew: false, statusPill: pill, dim: closed }}
      featured={featured && !closed}
      saved
      onSave={onRemove}
      onOpen={onOpen}
      hideOpen={closed}
      footer={
        closed ? (
          <NotifButton size="sm" tone="secondary" onClick={onRemove}>
            {SAVED_COPY.remove}
          </NotifButton>
        ) : null
      }
    />
  );
};

/* Rows ------------------------------------------------------------------------------------------- */
export const ArrowButton = ({ label, onClick }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="flex size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-solid border-[rgba(28,42,33,0.12)] bg-white p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
  >
    <JobArrowIcon className="size-[16px]" />
  </button>
);

const MatchPill = ({ pct }) => (
  <span
    className={classNames(
      'inline-flex h-[26px] shrink-0 items-center whitespace-nowrap rounded-full px-[12px] font-sans text-[12.5px] leading-[normal] font-bold max-lg:text-[12px]',
      pct >= 80
        ? 'bg-[#387440] text-white'
        : 'border border-solid border-[#c1d4c4] bg-[#ebf1ec] text-[#2d5d33]'
    )}
  >
    {pct}% match
  </span>
);

const Age = ({ children }) => (
  <span className="w-[40px] shrink-0 text-right font-sans text-[12px] leading-[normal] text-[#737373]">
    {children}
  </span>
);

const RowShell = ({ children, className }) => (
  <div
    className={classNames(
      'flex flex-wrap items-center gap-x-[14px] gap-y-[8px] border-0 border-b border-solid border-[#e1eae2] px-[18px] py-[14px] last:border-b-0 max-md:px-[14px]',
      className
    )}
  >
    {children}
  </div>
);

/* J-01L / J-19L list row (matched jobs) */
export const JobListRow = ({ job, saved, status, onSave, onOpen }) => {
  const viewed = Boolean(job.signal?.includes('viewed'));
  const shown = job.why.slice(0, viewed ? 1 : 2);
  const extra = job.why.length - shown.length;
  const closed = status === 'closed';
  const dim = closed ? 'opacity-50' : null;
  return (
    <RowShell>
      <span className={classNames('flex', dim)}>
        <Logo company={job.company} />
      </span>
      <div className={classNames('flex min-w-0 flex-[1_1_220px] flex-col gap-[2px]', dim)}>
        <span className="flex flex-wrap items-center gap-[8px]">
          <span className="font-sans text-[14.5px] leading-[normal] font-semibold text-[#1c2a21]">
            {job.title}
          </span>
          {closed ? (
            <JobSticker className="text-[11.5px] playful:rotate-0 playful:bg-[#e1eae2]">
              {SAVED_COPY.closed}
            </JobSticker>
          ) : status === 'closing' ? (
            <JobSticker className="whitespace-nowrap">{SAVED_COPY.closesIn}</JobSticker>
          ) : !status && job.isNew ? (
            <JobSticker>New</JobSticker>
          ) : null}
        </span>
        <span className="font-sans text-[12px] leading-[16px] text-[#737373]">
          {[job.company.name, job.location, job.type, job.pay, job.lock]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </div>
      <div className={classNames('flex flex-wrap items-center gap-[8px] max-lg:hidden', dim)}>
        {viewed ? <SignalChip>{job.signal}</SignalChip> : null}
        {shown.map((w) => (
          <WhyChip key={w}>{w}</WhyChip>
        ))}
        {extra > 0 ? (
          <span className="inline-flex h-[22px] items-center rounded-full border border-solid border-[#c1d4c4] bg-white px-[7px] font-sans text-[11.5px] text-[#2d5d33] max-lg:text-[12px]">
            +{extra}
          </span>
        ) : null}
      </div>
      <div className="ml-auto flex items-center gap-[10px]">
        <span className={classNames('flex items-center gap-[10px]', dim)}>
          {job.match ? <MatchPill pct={job.match} /> : null}
          <Age>{job.age}</Age>
        </span>
        <BookmarkButton on={saved} onClick={onSave} title={job.title} />
        {closed ? (
          <NotifButton size="sm" tone="secondary" onClick={onSave}>
            {SAVED_COPY.remove}
          </NotifButton>
        ) : (
          <ArrowButton label={`View ${job.title}`} onClick={() => onOpen?.(job)} />
        )}
      </div>
    </RowShell>
  );
};

/* J-18 browse row: 42px company logo tile, title 16 / meta 13, match pill, age, save, arrow. */
export const BrowseRow = ({ row, onOpen, saved: savedProp, onSave }) => {
  // Live: saved state + toggle come from the screen (real bookmarks); demo: local only.
  const [localSaved, setSaved] = useState(false);
  const saved = onSave ? Boolean(savedProp) : localSaved;
  const company = { name: row.meta.split(' · ')[0], logo: row.logo, initials: row.initials };
  return (
    <RowShell>
      <div className="flex min-w-0 flex-[1_1_240px] items-center gap-[14px]">
        <Logo company={company} size={42} />
        <div className="flex min-w-0 flex-col gap-[2px]">
          <span className="font-sans text-[16px] leading-[19px] font-semibold text-[#1c2a21] max-sm:text-[15px]">
            {row.title}
          </span>
          <span className="font-sans text-[13px] leading-[16px] text-[#737373]">{row.meta}</span>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-[10px]">
        {row.match ? (
          <MatchPill pct={row.match} />
        ) : (
          <span className="inline-flex h-[26px] items-center whitespace-nowrap rounded-full border border-solid border-[rgba(28,42,33,0.15)] bg-[#f8f8f4] px-[12px] font-sans text-[12px] leading-[normal] text-[#737373]">
            {BROWSE_COPY.unmatched}
          </span>
        )}
        <Age>{row.age}</Age>
        <BookmarkButton
          on={saved}
          onClick={onSave ?? (() => setSaved((s) => !s))}
          title={row.title}
        />
        <ArrowButton label={`View ${row.title}`} onClick={() => onOpen?.(row)} />
      </div>
    </RowShell>
  );
};

/* J-10 applied row: progress stepper + status pill + action. */
export const AppliedRow = ({ row, onAction, featured, logo }) => {
  const closed = row.tone === 'closed' || row.tone === 'withdrawn';
  return (
    <article
      className={classNames(
        'flex flex-wrap items-center gap-x-[24px] gap-y-[14px] rounded-[20px] bg-white px-[20px] py-[16px]',
        featured
          ? 'border border-solid border-[rgba(28,42,33,0.1)] shadow-[0_1px_2px_rgba(28,42,33,0.04),0_2px_8px_rgba(28,42,33,0.04)] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[0_4px_0_rgba(28,42,33,0.45),0_10px_24px_rgba(28,42,33,0.06)]'
          : 'border border-solid border-[#e1eae2]',
        closed ? 'opacity-60' : null
      )}
    >
      <div className="flex min-w-0 flex-[1_1_220px] items-center gap-[12px] lg:max-w-[300px]">
        {logo}
        <div className="flex min-w-0 flex-col gap-[2px]">
          <h3 className="m-0 font-sans text-[17px] leading-[normal] font-semibold text-[#1c2a21] playful:font-heading">
            {row.title}
          </h3>
          <span className="font-sans text-[12px] leading-[16px] text-[#737373]">{row.meta}</span>
        </div>
      </div>
      <ol
        aria-label="Application progress"
        className="m-0 flex min-w-[280px] flex-[2_1_320px] list-none items-start p-0"
      >
        {APPLIED_COPY.steps.map((s, i) => {
          const done = i < row.step;
          const here = i === row.step;
          return (
            <li key={s} className="relative flex min-w-0 flex-1 flex-col items-center gap-[6px]">
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={classNames(
                    'absolute top-[10px] right-1/2 left-[-50%] h-[2px]',
                    i <= row.step ? 'bg-[#387440]' : 'bg-[#e1eae2]'
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={classNames(
                  'relative flex shrink-0 items-center justify-center rounded-full border-2 border-solid',
                  here && row.tone === 'good' ? 'size-[22px]' : 'size-[16px] mt-[3px]',
                  done || (here && !closed)
                    ? 'border-[#387440] bg-[#387440]'
                    : 'border-[#d3dcd4] bg-white',
                  here && row.tone === 'good' ? '!border-[#c8951a] !bg-[#ffd86b]' : null
                )}
              >
                {done ? <JobStepCheckIcon className="size-[9px]" /> : null}
              </span>
              <span
                className={classNames(
                  'font-sans text-[11px] leading-[normal] max-lg:text-[12px]',
                  here ? 'font-bold text-[#1c2a21]' : 'text-[#737373]'
                )}
              >
                {s}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="ml-auto flex items-center gap-[12px]">
        <span
          className={classNames(
            'inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border border-solid px-[10px] py-[4px] font-sans text-[11.5px] leading-[normal] font-semibold max-lg:text-[12px]',
            row.tone === 'good'
              ? 'border-[#1c2a21] bg-[#ffd86b] text-[#1c2a21]'
              : 'border-[rgba(28,42,33,0.2)] bg-white text-[#595959]'
          )}
        >
          {row.status.startsWith('Seen') ? <JobEyeIcon className="size-[13px]" /> : null}
          {row.status}
        </span>
        <NotifButton
          size="md"
          tone={row.tone === 'good' ? 'primary' : 'secondary'}
          onClick={() => onAction?.(row)}
        >
          {row.action}
        </NotifButton>
      </div>
    </article>
  );
};
