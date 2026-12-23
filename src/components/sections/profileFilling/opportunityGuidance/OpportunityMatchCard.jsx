import { useNavigate } from 'react-router-dom';
import { classNames } from '../../../../utils/classNames.js';
import { debug } from '../../../../utils/debug.js';
import { withDemoFlag } from '../../talentHome/talentShellData.js';
import { OPPORTUNITY_COPY } from './opportunityGuidanceData.js';
import {
  MatchArrowIcon,
  MatchBookmarkIcon,
  MatchBriefcaseIcon,
  MatchCashIcon,
  MatchCheckIcon,
  MatchClockIcon,
  MatchEyeIcon,
  MatchPinIcon,
  MatchPlusIcon,
  MatchSparkleIcon,
  MatchVerifiedIcon,
} from './opportunityIcons.jsx';

const log = debug('OpportunityMatchCard');

/*
 * OpportunityMatchCard - the "Buddy match card" of the Career Buddy opportunity matches, both looks.
 * `match` is an OPPORTUNITY_MATCHES row (or opportunityMatchView of a live card; `learn` and `signal` are optional);
 * `onView` opens the role, `onWhy` asks the buddy "Card N - Why this match?".
 */
const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '·';

// ⚠️ ASSUMPTION: the tier boundaries (75 and 50) are ours; the design only shows 82 strong, 68 good and 44 stretch.
const TIERS = [
  {
    min: 75,
    label: 'Strong match',
    chip: 'bg-[#e2f1e4] text-[#27522e]',
    dot: 'bg-[#387440]',
    ring: '#387440',
  },
  {
    min: 50,
    label: 'Good match',
    chip: 'bg-[#fef4db] text-[#8c6100]',
    dot: 'bg-[#e0a100]',
    ring: '#e0a100',
  },
  {
    min: 0,
    label: 'Stretch match',
    chip: 'bg-[#f0f1f0] text-[#616963]',
    dot: 'bg-[#99a39e]',
    ring: '#99a39e',
  },
];

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';
const RING_LENGTH = 2 * Math.PI * 23.4;
const FACT_ICONS = { place: MatchPinIcon, type: MatchBriefcaseIcon, pay: MatchCashIcon };

// `compact`: the narrower card for the Ask Buddy side panel (480px wide).
const OpportunityMatchCard = ({ match, onView, onWhy, whyDisabled = false, compact = false }) => {
  const navigate = useNavigate();
  const tier = TIERS.find((t) => match.match >= t.min) ?? TIERS[TIERS.length - 1];
  const factKinds = [match.placeFirst !== false ? 'place' : null, 'type', 'pay'].filter(Boolean);
  const urgent = /today|tomorrow/i.test(match.closes || '');
  return (
    <article
      aria-label={match.company ? `${match.title}, ${match.company}` : match.title}
      className={classNames(
        compact ? 'w-[min(280px,78vw)]' : 'w-[min(296px,78vw)]',
        'flex shrink-0 flex-col gap-[14px] rounded-[16px] border border-solid border-[#dee5e0] bg-white px-[16px] pt-[16px] pb-[14px] text-[#1c2a21] shadow-[0_4px_14px_rgba(30,51,35,0.06)] transition-shadow hover:border-[#9ec2a3] hover:shadow-[0_12px_28px_rgba(30,51,35,0.14)]',
        'playful:rounded-[20px] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[0_4px_0_rgba(27,41,32,0.55),0_10px_24px_rgba(27,41,32,0.06)] playful:hover:border-[#387440] playful:hover:shadow-[0_6px_0_rgba(55,115,64,0.75),0_10px_24px_rgba(27,41,32,0.06)]'
      )}
    >
      <header className="flex items-start gap-[12px]">
        {match.logo ? (
          <img
            src={match.logo}
            alt=""
            className="size-[44px] shrink-0 rounded-[12px] border border-solid border-[#dee5e0] bg-white object-cover playful:border-[1.2px] playful:border-[rgba(28,42,33,0.55)]"
          />
        ) : (
          // Live postings without a logo: the company's initials on the same tile.
          <span
            aria-hidden="true"
            className="flex size-[44px] shrink-0 items-center justify-center rounded-[12px] border border-solid border-[#dee5e0] bg-white font-sans text-[14px] font-semibold text-[#1f4526]"
          >
            {initials(match.company || match.title)}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          {match.company ? (
            <span className="flex items-center gap-[4px] font-sans text-[12px] font-medium leading-[14px] text-[#6b6b6b]">
              <span className="min-w-0 truncate">{match.company}</span>
              <MatchVerifiedIcon className="size-[13px] shrink-0" />
            </span>
          ) : null}
          <h3 className="m-0 font-sans text-[16px] font-semibold leading-[20px] playful:font-heading playful:text-[17px] playful:leading-[21px]">
            {match.title}
          </h3>
        </div>
        <div
          role="meter"
          aria-label={`${match.match}% match`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={match.match}
          className="relative size-[52px] shrink-0"
        >
          <svg viewBox="0 0 52 52" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="26" cy="26" r="23.4" fill="none" stroke="#edf0ee" strokeWidth="5.2" />
            <circle
              cx="26"
              cy="26"
              r="23.4"
              fill="none"
              stroke={tier.ring}
              strokeWidth="5.2"
              strokeDasharray={`${(RING_LENGTH * match.match) / 100} ${RING_LENGTH}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-sans text-[14px] font-bold leading-[17px] text-[#737373]">
            {match.match}%
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-[8px]">
        <span
          className={classNames(
            'inline-flex items-center gap-[5px] rounded-full py-[4px] pr-[10px] pl-[8px] font-sans text-[12px] font-semibold leading-[14px] playful:border-[1.2px] playful:border-solid playful:border-[rgba(28,42,33,0.55)]',
            tier.chip
          )}
        >
          <span className={classNames('size-[7px] rounded-full', tier.dot)} aria-hidden="true" />
          {tier.label}
        </span>
        <span className="font-sans text-[12px] font-medium leading-[14px] text-[#6b6b6b]">
          {match.keySkills}
        </span>
      </div>

      <ul className="m-0 flex list-none flex-wrap gap-x-[12px] gap-y-[6px] p-0">
        {match.facts.map((fact, i) => {
          const Icon = FACT_ICONS[factKinds[i]] ?? MatchCashIcon;
          return (
            <li
              key={fact}
              className="inline-flex items-center gap-[5px] font-sans text-[13px] leading-[16px] text-[#595e5c]"
            >
              <Icon className="size-[14px] shrink-0" />
              {fact}
            </li>
          );
        })}
      </ul>

      {match.skills.length || match.learn ? (
        <div className="flex flex-col items-start gap-[8px] rounded-[14px] bg-[#f8f9f8] p-[12px] playful:bg-[#fef8ec]">
          <ul className="m-0 flex list-none flex-wrap gap-[6px] p-0">
            {match.skills.map((skill) => (
              <li
                key={skill.name}
                className={classNames(
                  'inline-flex items-center gap-[4px] rounded-full py-[4px] pr-[9px] pl-[7px] font-sans text-[12px] leading-[14px]',
                  skill.have
                    ? 'bg-[#e2f1e4] font-semibold text-[#27522e]'
                    : 'border border-dashed border-[#b8bfba] bg-white font-medium text-[#595e5c]'
                )}
              >
                {skill.have ? (
                  <MatchCheckIcon className="size-[12px] shrink-0 text-[#387440]" />
                ) : (
                  <MatchPlusIcon className="size-[12px] shrink-0 text-[#878f8a]" />
                )}
                <span className="sr-only">{skill.have ? 'You have' : 'Missing'}</span>
                {skill.name}
              </li>
            ))}
          </ul>
          {match.learn ? (
            <button
              type="button"
              onClick={() => {
                log('branch', { learn: match.id, to: match.learn.to });
                navigate(withDemoFlag(match.learn.to));
              }}
              className={classNames(
                'inline-flex min-h-[24px] -my-[5px] cursor-pointer items-center gap-[4px] border-0 bg-transparent p-0 text-left font-sans text-[12px] font-semibold leading-[14px] text-[#387440]',
                FOCUS
              )}
            >
              {match.learn.label}
              <MatchArrowIcon className="size-[13px] shrink-0" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto flex flex-col items-start gap-[6px]">
        {match.signal ? (
          <span className="inline-flex items-center gap-[6px] rounded-[8px] bg-[#fef4db] py-[5px] pr-[10px] pl-[8px] font-sans text-[12px] font-semibold leading-[14px] text-[#8c6100]">
            <MatchEyeIcon className="size-[14px] shrink-0" />
            {match.signal}
          </span>
        ) : null}
        {match.closes ? (
          <span
            className={classNames(
              'inline-flex items-center gap-[6px] font-sans text-[12px] leading-[14px]',
              urgent ? 'font-semibold text-[#c73326]' : 'font-medium text-[#6b6b6b]'
            )}
          >
            <MatchClockIcon className="size-[14px] shrink-0" />
            {match.closes}
          </span>
        ) : null}
      </div>

      <div className="h-px w-full bg-[#dee5e0]" />

      <div className="flex items-center justify-between gap-[8px]">
        <button
          type="button"
          onClick={onWhy}
          disabled={whyDisabled}
          className={classNames(
            'inline-flex min-h-[24px] cursor-pointer items-center gap-[5px] border-0 bg-transparent p-0 font-sans text-[13px] font-semibold leading-[16px] text-[#387440] disabled:cursor-not-allowed disabled:opacity-60',
            FOCUS
          )}
        >
          <MatchSparkleIcon className="size-[14px] shrink-0" />
          {OPPORTUNITY_COPY.whyThisMatch}
        </button>
        {/* Saving has no action in the chat yet: kept visible, with the reason. */}
        <button
          type="button"
          disabled
          aria-label={OPPORTUNITY_COPY.saveUnavailable}
          title={OPPORTUNITY_COPY.saveUnavailable}
          className="flex size-[34px] shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-solid border-[#dee5e0] bg-white p-0 text-[#1c2a21] playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)]"
        >
          <MatchBookmarkIcon className="size-[16px]" />
        </button>
      </div>

      <button
        type="button"
        onClick={onView}
        className={classNames(
          'flex min-h-[37px] w-full cursor-pointer items-center justify-center gap-[6px] rounded-full border-0 bg-[#387440] px-[16px] font-sans text-[14px] font-semibold leading-[17px] text-white hover:bg-[#27522e]',
          'playful:min-h-[40px] playful:border-[1.5px] playful:border-solid playful:border-[rgba(28,42,33,0.55)] playful:shadow-[0_3px_0_rgba(28,42,33,0.55),0_10px_24px_rgba(27,41,32,0.06)]',
          FOCUS
        )}
      >
        {OPPORTUNITY_COPY.viewOpportunity}
        <MatchArrowIcon className="size-[15px] shrink-0" />
      </button>
    </article>
  );
};

export default OpportunityMatchCard;
