import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import ClubsSwitchRow from '../../../components/sections/talentCommunity/ClubsSwitchRow.jsx';
import CommunityFrame from '../../../components/sections/talentCommunity/CommunityFrame.jsx';
import { Callout } from '../../../components/sections/talentCommunity/create/CreateDialogParts.jsx';
import {
  JOIN_POLICY_LABEL,
  ageRatingLabel,
  proposalStatus,
} from '../../../components/sections/talentCommunity/create/clubProposals.js';
import { useCreateCommunityCopy } from '../../../components/sections/talentCommunity/create/useCreateCommunityCopy.js';
import { useCommunityState } from '../../../components/sections/talentCommunity/communityState.js';
import { HEADING } from '../../../components/sections/talentCommunity/communityStyles.js';
import { fetchMyClubProposals } from '../../../services/community.api.js';

const log = debug('CommunityProposalLive');

const LINK =
  'inline-flex min-h-[44px] items-center rounded-[10px] px-[18px] font-sans text-[15px] font-semibold leading-[20px] no-underline';
const PRIMARY = `${LINK} bg-[#387440] text-white hover:bg-[#2d5d33]`;
const SECONDARY = `${LINK} border border-solid border-[#bfbfbf] bg-white text-[#1c2a21] hover:bg-[#f6f6f4]`;

const day = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;
};

const Fact = ({ label, children }) => (
  <div className="flex flex-col gap-[2px]">
    <dt className="font-sans text-[13px] font-medium leading-[16px] text-[#737373]">{label}</dt>
    <dd className="m-0 break-words font-sans text-[15px] leading-[21px] text-[#1c2a21]">
      {children}
    </dd>
  </div>
);

/*
 * CommunityProposalLive — `/community/:communityId/manage` for a signed-in account (no `?demo` / `?state`): the status of a
 * club the caller started, read from GET /api/community/proposals/mine. Shows what the server saved and decided: under
 * review, needs a change (with the staff reason and "Edit and resubmit"), not approved (with the reason), approved and
 * waiting for a moderator, or live (with a link to the club). Nothing here is sample data (ADR-15); the drawn owner tools
 * (invites, moderators, transfer, archive) have no backend yet and stay behind the frame URLs.
 */
const CommunityProposalLive = () => {
  const { communityId } = useParams();
  const shell = useCommunityState();
  const { base } = useCreateCommunityCopy();
  const [load, setLoad] = useState({ status: 'loading', proposal: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchMyClubProposals()
      .then(({ proposals }) => {
        if (!alive) return;
        const proposal = proposals.find((p) => p.id === communityId || p.slug === communityId);
        log('loaded', communityId, proposal?.status ?? 'not found');
        setLoad({ status: proposal ? 'ready' : 'missing', proposal: proposal ?? null });
      })
      .catch((err) => {
        log.warn('not readable', err?.response?.status || err?.message);
        if (alive) setLoad({ status: 'error', proposal: null });
      });
    return () => {
      alive = false;
    };
  }, [communityId, attempt]);

  const { proposal } = load;
  const copy = proposal ? proposalStatus(proposal.status) : null;

  let body;
  if (load.status === 'loading') {
    body = (
      <p role="status" className="m-0 font-sans text-[14px] leading-[21px] text-[#595959]">
        Loading your club…
      </p>
    );
  } else if (load.status === 'error') {
    body = (
      <>
        <Callout role="alert" tone="red" icon="info" title="Couldn’t load your club">
          Check your connection and try again.
        </Callout>
        <div>
          <button
            type="button"
            className={`${PRIMARY} cursor-pointer border-0`}
            onClick={() => {
              setLoad({ status: 'loading', proposal: null });
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      </>
    );
  } else if (load.status === 'missing') {
    body = (
      <>
        <Callout role="status" tone="neutral" icon="info" title="We couldn’t find this club">
          It isn’t among the clubs you started.
        </Callout>
        <div>
          <Link to={base} className={SECONDARY}>
            Back to clubs
          </Link>
        </div>
      </>
    );
  } else {
    const sent = day(proposal.submittedAt);
    const decided = day(proposal.decidedAt);
    body = (
      <>
        <Callout role="status" tone={copy.tone} icon="info" title={copy.title}>
          {copy.body}
          {proposal.reason ? ` Reason from GTH: ${proposal.reason}` : ''}
        </Callout>
        <section
          aria-label="Your club"
          className="flex flex-col gap-[16px] rounded-[20px] border border-solid border-[#e6e6e6] bg-white p-[clamp(16px,2vw,28px)]"
        >
          <div className="flex flex-wrap items-center gap-[10px]">
            <h1
              className={`${HEADING} m-0 break-words text-[28px] leading-[34px] max-lg:text-[24px]`}
            >
              {proposal.name}
            </h1>
            <span className="rounded-full bg-[#e1eae2] px-[10px] py-[4px] font-sans text-[13px] font-semibold leading-[16px] text-[#2d5d33]">
              {copy.label}
            </span>
          </div>
          <p className="m-0 max-w-[720px] whitespace-pre-wrap break-words font-sans text-[15px] leading-[22px] text-[#1c2a21]">
            {proposal.about}
          </p>
          <dl className="m-0 grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3">
            <Fact label="Topic">{proposal.topic || 'Not set'}</Fact>
            <Fact label="Who can join">
              {JOIN_POLICY_LABEL[proposal.joinPolicy] ?? proposal.joinPolicy}
            </Fact>
            <Fact label="Who it’s for">{ageRatingLabel(proposal.ageRating)}</Fact>
            <Fact label="Where">{(proposal.regions || []).join(', ') || 'Not set'}</Fact>
            <Fact label="New members’ first posts">
              {proposal.checkFirstPosts ? 'Checked before others see them' : 'Not checked first'}
            </Fact>
            {sent ? <Fact label="Sent">{sent}</Fact> : null}
            {decided ? <Fact label="Decided">{decided}</Fact> : null}
          </dl>
          {proposal.rules?.length ? (
            <div className="flex flex-col gap-[6px]">
              <h2 className="m-0 font-sans text-[13px] font-medium leading-[16px] text-[#737373]">
                Your rules
              </h2>
              <ul className="m-0 flex list-disc flex-col gap-[4px] pl-[20px] font-sans text-[15px] leading-[21px] text-[#1c2a21]">
                {proposal.rules.map((rule) => (
                  <li key={rule.id || rule.title}>
                    <span className="font-semibold">{rule.title}</span>
                    {rule.detail ? ` · ${rule.detail}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-[10px] pt-[4px]">
            {proposal.status === 'needs_change' ? (
              <Link to={`${base}/create?edit=${proposal.id}`} className={PRIMARY}>
                Edit and resubmit
              </Link>
            ) : null}
            {proposal.status === 'active' ? (
              <Link to={`${base}/${proposal.slug}`} className={PRIMARY}>
                Open club
              </Link>
            ) : null}
            <Link to={base} className={SECONDARY}>
              Back to clubs
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <CommunityFrame community={shell}>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-[20px] pb-[32px] pl-[clamp(12px,2.31vw,40px)] pr-[clamp(12px,3.24vw,56px)] pt-[clamp(16px,1.39vw,24px)]">
        <ClubsSwitchRow rail={shell.rail} />
        {body}
      </div>
    </CommunityFrame>
  );
};

export default CommunityProposalLive;
