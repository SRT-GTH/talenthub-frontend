import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import CommunityCard from '../../../components/sections/talentCommunity/CommunityCard.jsx';
import CommunityDialogs from '../../../components/sections/talentCommunity/CommunityDialogs.jsx';
import CommunityFrame from '../../../components/sections/talentCommunity/CommunityFrame.jsx';
import { communityPath } from '../../../components/sections/talentCommunity/communityVariant.js';
import {
  BrowseGrid,
  BrowseHeader,
  BrowseResultsLine,
  BrowseSectionHead,
  BrowseToolbar,
  CommunityCardSkeleton,
  NoResults,
  RequestTile,
} from '../../../components/sections/talentCommunity/CommunityBrowseParts.jsx';
import {
  CommunityGlobeIcon,
  CommunityTargetIcon,
  CommunityUsersIcon,
} from '../../../components/sections/talentCommunity/communityBrowseIcons.jsx';
import {
  COMMUNITY_BROWSE_COPY as COPY,
  COMMUNITY_CATEGORIES,
} from '../../../components/sections/talentCommunity/communityData.js';
import {
  clubError,
  fetchClubCreation,
  fetchClubRequest,
  requestClub,
} from '../../../services/community.api.js';
import { proposalStatus } from '../../../components/sections/talentCommunity/create/clubProposals.js';
import { useCommunityMembership } from '../../../components/sections/talentCommunity/communityMembership.js';
import {
  BROWSE_PICKED,
  useLiveBrowse,
} from '../../../components/sections/talentCommunity/useLiveCommunity.js';
import { basedOnNote } from '../../../components/sections/talentCommunity/liveCommunity.js';
import { HEADING } from '../../../components/sections/talentCommunity/communityStyles.js';
import { LiveError } from './LiveStates.jsx';

const log = debug('CommunityBrowseLive');

/*
 * CommunityBrowseLive: communityPath() on the API (GET /api/community, paged). Same parts and URL keys as the drawn page
 * (CommunityBrowsePage demo): `?cat`, `?q`, `?view=all`, `?menu=joined`.
 *   default      "Your communities" (when you have joined any) + "Picked for you" = the first 8 not-joined
 *   ?view=all    "Your communities" + "All communities", a page at a time ("Show more")
 *   ?cat / ?q    search results from the server, a page at a time; no match -> "No community for ..." + 3 closest
 * The backend orders communities by profile match (US-2.3.11-01 "personalised based on career interests and PAOI"),
 * then by members, and returns one section per request instead of the whole catalogue (see useLiveBrowse).
 * "Start a club" (the Create a club button, the "Start your own club" tile and "Start it yourself" on an empty search)
 * is offered only when the server says this account may start one (`clubCreation.canStart` from
 * GET /api/community/proposals/mine: the creation mode, the under-18 setting, the account's kind and age). When it says
 * no, or can't be read, an empty result is the plain message.
 * "Request this club" saves the ask (POST /api/community/club-requests) and shows the server's count; a refusal shows
 * the server's message. "Clubs you started" lists the caller's own proposals with their status (each opens its status page).
 * ASSUMPTIONS:
 * Mute has no backend: it stays in this tab (communityMembership.js).
 */
const categoryLabel = (id) => COMMUNITY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

const ShowMore = ({ loading, shown, total, onClick }) => (
  <div className="flex justify-center pt-[8px]">
    <button
      type="button"
      data-browse-more
      onClick={onClick}
      disabled={loading}
      className="rounded-full border border-slate-300 bg-white px-[20px] py-[10px] text-[15px] font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
    >
      {loading ? 'Loading…' : `Show more (${shown} of ${total})`}
    </button>
  </div>
);

const CommunityBrowseLive = ({ community }) => {
  const { cat, q, view, menu, update } = community;
  const navigate = useNavigate();
  const browse = useLiveBrowse({ cat, q, view });
  const { isMuted, toggleMute } = useCommunityMembership();
  const [menuId, setMenuId] = useState(undefined);
  const [tileRequested, setTileRequested] = useState(false);
  // null until the server answers: nothing is offered meanwhile.
  const [creation, setCreation] = useState(null);
  useEffect(() => {
    let alive = true;
    fetchClubCreation().then((answer) => alive && setCreation(answer));
    return () => {
      alive = false;
    };
  }, []);
  const canStart = Boolean(creation?.clubCreation?.canStart);
  const myProposals = creation?.proposals ?? [];

  const { cards, mine, closest } = browse;
  const term = q.trim();
  // "Request this club" for the search term: { term, asked, requested, error } from the server.
  const [ask, setAsk] = useState(null);
  // The asked-for club is the search term, or the category when only a category is picked.
  const askLabel = term || (cat ? categoryLabel(cat) : '');
  const askTerm =
    canStart && browse.searching && browse.total === 0 && askLabel.length >= 2 ? askLabel : '';
  useEffect(() => {
    if (!askTerm) return undefined;
    let alive = true;
    fetchClubRequest(askTerm)
      .then(
        (res) =>
          alive &&
          setAsk({ term: askTerm, asked: res?.asked ?? 0, requested: Boolean(res?.requested) })
      )
      .catch(() => alive && setAsk({ term: askTerm, asked: 0, requested: false }));
    return () => {
      alive = false;
    };
  }, [askTerm]);
  const askNow = ask?.term === askTerm ? ask : null;
  const sendRequest = async (label) => {
    log('request club', label);
    if (!askTerm) {
      setAsk({ term: askTerm, asked: 0, requested: false, error: 'Type at least 2 letters.' });
      return;
    }
    try {
      const res = await requestClub(label);
      setAsk({ term: askTerm, asked: res?.asked ?? 1, requested: true });
    } catch (err) {
      setAsk({
        term: askTerm,
        asked: askNow?.asked ?? 0,
        requested: false,
        error: clubError(err).message,
      });
    }
  };
  const loading = browse.status === 'loading';
  const filtering = browse.searching;

  useEffect(() => {
    log('state', { status: browse.status, n: cards.length, total: browse.total, cat, q, view });
  }, [browse.status, cards.length, browse.total, cat, q, view]);

  const pickedNote = basedOnNote(browse.basedOn) ?? 'The most-joined clubs on GTH right now';

  const onJoin = async (c) => {
    log('join', c.id);
    const ok = await browse.join(c.id);
    if (ok) navigate(communityPath(`/${c.id}?welcome=1`));
  };

  const visible = filtering ? cards : [...mine, ...cards];
  const urlMenuId = menu === 'joined' ? (visible.find((c) => c.joined)?.id ?? null) : null;
  const openId = menuId === undefined ? urlMenuId : menuId;
  const closeMenu = () => {
    setMenuId(null);
    if (menu) update({ menu: null });
  };
  const toggleMenu = (c) => {
    const next = openId === c.id ? null : c.id;
    setMenuId(next);
    update({ menu: next ? 'joined' : null });
  };

  const renderCard = (c, extra = {}) => (
    <CommunityCard
      key={c.id}
      community={c}
      joined={c.joined}
      muted={isMuted(c.id)}
      menuOpen={c.joined && openId === c.id}
      to={communityPath(`/${c.id}`)}
      faces={null}
      onJoin={onJoin}
      onToggleMenu={toggleMenu}
      onCloseMenu={closeMenu}
      onMute={(item) => toggleMute(item.id)}
      onLeave={(item) => navigate(communityPath(`/${item.id}?modal=leave`))}
      {...extra}
    />
  );

  const showMore =
    browse.nextOffset != null ? (
      <ShowMore
        loading={browse.loadingMore}
        shown={cards.length}
        total={browse.total}
        onClick={browse.loadMore}
      />
    ) : null;

  const clearFilters = () => {
    setMenuId(undefined);
    update({ cat: null, q: null, menu: null });
  };

  let body;
  if (browse.status === 'error') {
    body = (
      <LiveError
        message="Couldn’t load clubs. Check your connection and try again."
        onRetry={browse.reload}
      />
    );
  } else if (loading) {
    body = (
      <>
        <BrowseSectionHead
          icon={CommunityTargetIcon}
          title={COPY.pickedTitle}
          note={COPY.loadingNote}
        />
        <BrowseGrid gap="wide" aria-busy="true" aria-label="Loading clubs">
          {Array.from({ length: BROWSE_PICKED }, (_, i) => (
            <CommunityCardSkeleton key={i} />
          ))}
        </BrowseGrid>
      </>
    );
  } else if (filtering && browse.total === 0) {
    const label = term || categoryLabel(cat);
    body = (
      <>
        <NoResults
          term={label}
          asked={Math.max(0, (askNow?.asked ?? 0) - (askNow?.requested ? 1 : 0))}
          needed={25}
          requested={Boolean(askNow?.requested)}
          onRequest={() => sendRequest(label)}
          onClear={clearFilters}
          canStart={canStart}
        />
        {askNow?.error ? (
          <p
            role="alert"
            className="m-0 text-center font-sans text-[14px] leading-[21px] text-[#b42318]"
          >
            {askNow.error}
          </p>
        ) : null}
        {closest.length ? (
          <>
            <h2 className={`${HEADING} text-[21px] leading-[26px] max-lg:text-[20px]`}>
              {COPY.closest}
            </h2>
            <BrowseGrid gap="tight">{closest.map((c) => renderCard(c))}</BrowseGrid>
          </>
        ) : null}
      </>
    );
  } else if (filtering) {
    body = (
      <>
        <BrowseResultsLine
          count={browse.total}
          label={term || categoryLabel(cat)}
          term={Boolean(term) && !cat}
          onClear={clearFilters}
        />
        <BrowseGrid>{cards.map((c) => renderCard(c))}</BrowseGrid>
        {showMore}
      </>
    );
  } else if (view === 'all') {
    body = (
      <>
        <BrowseSectionHead
          icon={CommunityUsersIcon}
          title={COPY.yourCommunities}
          sticker={`${mine.length} joined`}
          create={canStart}
        />
        <BrowseGrid>
          {mine.map((c) => renderCard(c))}
          <RequestTile
            requested={tileRequested}
            onRequest={() => setTileRequested(true)}
            canCreate={canStart}
          />
        </BrowseGrid>
        <BrowseSectionHead icon={CommunityGlobeIcon} title={COPY.allCommunities} />
        <BrowseGrid>{cards.filter((c) => !c.joined).map((c) => renderCard(c))}</BrowseGrid>
        {showMore}
      </>
    );
  } else {
    const picked = cards.filter((c) => !c.joined).slice(0, BROWSE_PICKED);
    body = (
      <>
        {mine.length ? (
          <>
            <BrowseSectionHead
              icon={CommunityUsersIcon}
              title={COPY.yourCommunities}
              sticker={`${mine.length} joined`}
              create={canStart}
            />
            <BrowseGrid>{mine.map((c) => renderCard(c))}</BrowseGrid>
          </>
        ) : null}
        <BrowseSectionHead
          icon={CommunityTargetIcon}
          title={COPY.pickedTitle}
          note={pickedNote}
          create={canStart && !mine.length}
        />
        {!picked.length && !canStart ? (
          <p role="status" className="m-0 font-sans text-[14px] leading-[21px] text-[#595959]">
            {mine.length
              ? 'There are no other clubs for you to join right now.'
              : 'There are no clubs for you to join right now.'}
          </p>
        ) : null}
        <BrowseGrid>
          {picked.map((c) => renderCard(c))}
          {picked.length < BROWSE_PICKED ? (
            <RequestTile
              requested={tileRequested}
              onRequest={() => setTileRequested(true)}
              canCreate={canStart}
            />
          ) : null}
        </BrowseGrid>
      </>
    );
  }

  return (
    <CommunityFrame community={community}>
      <div className="mx-auto flex w-full max-w-[1425px] flex-col gap-[24px] pl-[clamp(12px,2.31vw,40px)] pr-[clamp(12px,3.24vw,56px)] pt-[clamp(16px,1.85vw,32px)] pb-[24px]">
        <BrowseHeader
          total={browse.catalogueTotal ?? cards.length + mine.length}
          xp={false}
          friends={false}
          create={canStart}
        />
        <BrowseToolbar
          cat={cat}
          onCat={(id) => {
            setMenuId(undefined);
            update({ cat: id, menu: null });
          }}
          q={q}
          onQ={(text) => {
            update({ q: text.length ? text : null });
          }}
        />
        {myProposals.length && !filtering ? (
          <section aria-label="Clubs you started" className="flex flex-col gap-[10px]">
            <BrowseSectionHead icon={CommunityUsersIcon} title="Clubs you started" />
            <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
              {myProposals.map((p) => (
                <li key={p.id}>
                  <Link
                    to={communityPath(`/${p.id}/manage`)}
                    className="flex flex-wrap items-center justify-between gap-[8px] rounded-[14px] border border-solid border-[#e6e6e6] bg-white px-[16px] py-[12px] font-sans text-[15px] font-semibold leading-[20px] text-[#1c2a21] no-underline hover:bg-[#f6f6f4]"
                  >
                    <span className="min-w-0 break-words">{p.name}</span>
                    <span className="rounded-full bg-[#e1eae2] px-[10px] py-[4px] text-[13px] font-semibold leading-[16px] text-[#2d5d33]">
                      {proposalStatus(p.status).label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {body}
      </div>
      <CommunityDialogs community={community} />
    </CommunityFrame>
  );
};

export default CommunityBrowseLive;
