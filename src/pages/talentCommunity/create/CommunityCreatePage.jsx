import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import CreateWizardDialog from '../../../components/sections/talentCommunity/create/CreateWizardDialog.jsx';
import { useCreateCommunityState } from '../../../components/sections/talentCommunity/create/createCommunityState.js';
import { useOwnedCommunity } from '../../../components/sections/talentCommunity/create/createCommunityStore.js';
import { useCreateCommunityCopy } from '../../../components/sections/talentCommunity/create/useCreateCommunityCopy.js';
import { DialogShell } from '../../../components/sections/talentCommunity/CommunityDialogParts.jsx';
import {
  Callout,
  DialogHead,
} from '../../../components/sections/talentCommunity/create/CreateDialogParts.jsx';
import { proposalToDraft } from '../../../components/sections/talentCommunity/create/clubProposals.js';
import Button from '../../../components/ui/Button.jsx';
import { fetchMyClubProposals } from '../../../services/community.api.js';
import CommunityBrowsePage from '../CommunityBrowsePage.jsx';

const log = debug('CommunityCreatePage');

/* A wizard draft built from an owned community (edit mode). */
const toDraft = (community) => ({
  name: community.name,
  about: community.about,
  topic: community.topic,
  cover: community.cover,
  joinPolicy: community.joinPolicy,
  ageRule: community.ageRule,
  regions: community.regions,
  ownRules: community.ownRules,
  checkFirstPosts: community.checkFirstPosts,
  allowEvents: community.allowEvents,
  agreed: false,
});

/*
 * CommunityCreatePage — `/community/create`: the "Start a community" wizard (Figma CC-02 … CC-05, CC-02b, CC-12) drawn as a dialog
 * over the Community browse page (the page behind is CommunityBrowsePage, so `?cat=` / `?demo=1` shape it). URL contract: the top
 * of createCommunityState.js. Edit mode (`?edit=<id>&from=<status>`) prefills the wizard from an owned community.
 * Frame URLs (`?demo=1` / `?state=`) show the drawn flow on the session store (CreateDemo). Everything else is the real flow
 * (CreateLive): the server says whether this account may start a club and the wizard saves through the API.
 */
const CommunityCreatePage = () => {
  const create = useCreateCommunityState();
  return create.demo ? <CreateDemo create={create} /> : <CreateLive create={create} />;
};

/* A small dialog over the browse page: loading, the server's refusal, or a load error. */
const NoticeDialog = ({ title, children, onClose, action }) => {
  const titleId = useId();
  return (
    <DialogShell width={520} gap={18} onClose={onClose} labelId={titleId}>
      <DialogHead id={titleId} onClose={onClose}>
        {title}
      </DialogHead>
      {children}
      <div className="flex flex-wrap items-center justify-end gap-[10px]">
        {action}
        <Button variant="tertiary" size="lg" onClick={onClose}>
          Close
        </Button>
      </div>
    </DialogShell>
  );
};

/*
 * The real flow. GET /community/proposals/mine answers { proposals, clubCreation }: `clubCreation.canStart` false shows
 * the server's message instead of the wizard; `?edit=<id>` opens the caller's own proposal staff sent back for a change.
 */
const CreateLive = ({ create }) => {
  const navigate = useNavigate();
  const { CREATE_COPY, base } = useCreateCommunityCopy();
  const { edit } = create;
  const [load, setLoad] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    log('mount live', edit ? `edit ${edit}` : 'new');
    fetchMyClubProposals()
      .then((data) => alive && setLoad({ status: 'ready', data }))
      .catch((err) => {
        log.warn('club creation not readable', err?.response?.status || err?.message);
        if (alive) setLoad({ status: 'error', data: null });
      });
    return () => {
      alive = false;
    };
  }, [edit, attempt]);

  const proposal = edit ? load.data?.proposals.find((p) => p.id === edit) : null;
  const seed = useMemo(() => (proposal ? proposalToDraft(proposal) : null), [proposal]);
  const close = useCallback(
    () => navigate(edit ? `${base}/${edit}/manage` : base),
    [navigate, edit, base]
  );

  let dialog;
  if (load.status === 'loading') {
    dialog = (
      <NoticeDialog title={CREATE_COPY.title} onClose={close}>
        <p role="status" className="m-0 font-sans text-[14px] leading-[21px] text-[#595959]">
          Loading…
        </p>
      </NoticeDialog>
    );
  } else if (load.status === 'error') {
    dialog = (
      <NoticeDialog
        title={CREATE_COPY.title}
        onClose={close}
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setLoad({ status: 'loading', data: null });
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        }
      >
        <Callout role="alert" tone="red" icon="info" title="Couldn’t load this">
          Check your connection and try again.
        </Callout>
      </NoticeDialog>
    );
  } else if (!load.data.clubCreation.canStart) {
    dialog = (
      <NoticeDialog title={CREATE_COPY.title} onClose={close}>
        <Callout role="status" tone="amber" icon="info" title="You can’t start a club right now">
          {load.data.clubCreation.message || 'Starting a club isn’t open to your account.'}
        </Callout>
      </NoticeDialog>
    );
  } else if (edit && (!proposal || proposal.status !== 'needs_change')) {
    dialog = (
      <NoticeDialog title={CREATE_COPY.title} onClose={close}>
        <Callout role="status" tone="neutral" icon="info" title="This club can’t be edited now">
          {proposal
            ? 'A club can be changed only while GTH has asked for a change.'
            : 'We couldn’t find this club among the ones you started.'}
        </Callout>
      </NoticeDialog>
    );
  } else {
    dialog = (
      <CreateWizardDialog
        key={edit ?? 'new'}
        create={create}
        seed={seed}
        onClose={close}
        live
        editId={edit}
        clubCreation={load.data.clubCreation}
      />
    );
  }

  return (
    <>
      <CommunityBrowsePage />
      {dialog}
    </>
  );
};

const CreateDemo = ({ create }) => {
  const navigate = useNavigate();
  const { isRecruiter, base } = useCreateCommunityCopy();
  const { edit, from, demo } = create;
  const { community, patch } = useOwnedCommunity({
    communityId: edit,
    demo: demo && Boolean(edit),
    ownerState: from ?? 'live',
    requests: 0,
    recruiter: isRecruiter,
  });
  const seed = useMemo(() => (edit && community ? toDraft(community) : null), [edit, community]);
  const ownerUrl = edit
    ? `${base}/${edit}/manage${from && demo ? `?state=${from}&demo=1` : ''}`
    : null;

  useEffect(() => {
    log('mount', edit ? `edit ${edit}` : 'new');
  }, [edit]);

  const close = useCallback(() => navigate(ownerUrl ?? base), [navigate, ownerUrl, base]);

  const saved = (draft) => {
    const renamed = draft.name.trim() !== community.name;
    const status = from === 'needs-change' || renamed ? 'under-review' : (from ?? community.status);
    log('edit saved', edit, status);
    patch((current) => ({
      ...current,
      name: draft.name.trim(),
      about: draft.about.trim(),
      topic: draft.topic,
      cover: draft.cover,
      joinPolicy: draft.joinPolicy,
      ageRule: draft.ageRule,
      regions: draft.regions,
      ownRules: draft.ownRules,
      checkFirstPosts: draft.checkFirstPosts,
      allowEvents: draft.allowEvents,
      status,
      feedback: null,
    }));
    navigate(`${base}/${edit}/manage${demo ? `?state=${status}&demo=1` : ''}`);
  };

  return (
    <>
      <CommunityBrowsePage />
      {edit && !seed ? null : (
        <CreateWizardDialog
          key={edit ?? 'new'}
          create={create}
          seed={seed}
          onSubmitted={edit ? saved : undefined}
          onClose={close}
        />
      )}
    </>
  );
};

export default CommunityCreatePage;
