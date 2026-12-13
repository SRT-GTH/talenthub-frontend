import { useEffect, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import { DialogShell } from '../CommunityDialogParts.jsx';
import CreateBasicsStep from './CreateBasicsStep.jsx';
import CreateNotReady from './CreateNotReady.jsx';
import CreateReviewStep from './CreateReviewStep.jsx';
import CreateRulesStep from './CreateRulesStep.jsx';
import CreateWhoStep from './CreateWhoStep.jsx';
import { DialogHead } from './CreateDialogParts.jsx';
import { Stepper } from './CreateWizardParts.jsx';
import { DEMO_DRAFT, ELIGIBILITY } from './createCommunityData.js';
import { useCreateCommunityCopy } from './useCreateCommunityCopy.js';
import { submitCommunity, useCommunityDraft } from './createCommunityStore.js';
import { draftToProposal } from './clubProposals.js';
import { clubError, proposeClub, resubmitClub } from '../../../../services/community.api.js';

const log = debug('CreateWizardDialog');

/*
 * CreateWizardDialog — "Start a community" (Figma CC-02 … CC-05, CC-02b, CC-12), a 680px dialog over the Community browse page.
 * Props: create (useCreateCommunityState()), seed (edit mode: a draft built from the owned community), onSubmitted(draft)
 * (edit mode only: called instead of creating a new community), onClose().
 * The step lives in `?step=`; the draft is saved as you go (real flow) or is the drawn Agritech draft (`?demo=1`).
 * `?state=not-ready` shows the eligibility gate; the real flow passes it (⚠️ ASSUMPTION: no profile-completion backend yet).
 * The real flow (`live`) saves through the API: POST /community/proposals, or PATCH for `editId` (a proposal staff sent back),
 * then opens the club's status page. The server's refusal is shown as it is; a taken name goes back to step 1.
 * `clubCreation` is the server's answer on starting a club (its `ageRatings` limit the age choices). Frame URLs (`demo`) keep the
 * session store and never call the API.
 */
const CreateWizardDialog = ({
  create,
  seed = null,
  onSubmitted,
  onClose,
  live = false,
  editId = null,
  clubCreation = null,
}) => {
  const navigate = useNavigate();
  const { CREATE_COPY, isRecruiter, base } = useCreateCommunityCopy();
  const titleId = useId();
  const { step, wizardState, demo, update } = create;
  const nameTakenFrame = demo && wizardState === 'name-taken';
  const frameSeed = useMemo(
    () => (nameTakenFrame ? { ...DEMO_DRAFT, name: 'Data Science Ghana' } : seed),
    [nameTakenFrame, seed]
  );
  const { draft, patchDraft, resetDraft } = useCommunityDraft({ demo, seed: frameSeed });
  const [checked, setChecked] = useState(nameTakenFrame);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [nameError, setNameError] = useState(null);
  const notReady = wizardState === 'not-ready';
  const eligibility = notReady ? ELIGIBILITY.notReady : ELIGIBILITY.ready;

  useEffect(() => {
    log('step', step, notReady ? 'not-ready' : '', demo ? 'demo' : 'real');
  }, [step, notReady, demo]);

  const go = (next) => update({ step: next === 'basics' ? null : next });
  const finishProfile = () => {
    log('finish profile');
    navigate('/profile');
  };
  const submitLive = async () => {
    if (busy) return;
    setBusy(true);
    setSubmitError(null);
    setNameError(null);
    try {
      const body = draftToProposal(draft);
      const res = editId ? await resubmitClub(editId, body) : await proposeClub(body);
      const id = res?.proposal?.id ?? editId;
      log('saved', id, res?.proposal?.status);
      if (!editId) resetDraft();
      navigate(`${base}/${id}/manage`);
    } catch (err) {
      const refusal = clubError(err);
      log('refused', refusal.type, refusal.status);
      if (refusal.type === 'CLUB_NAME_TAKEN') {
        setNameError(refusal.message);
        go('basics');
      } else {
        setSubmitError(refusal.message);
      }
    } finally {
      setBusy(false);
    }
  };
  const submit = () => {
    if (live) {
      submitLive();
      return;
    }
    if (seed && onSubmitted) {
      onSubmitted(draft);
      return;
    }
    // Frame URLs only: the drawn flow on the session store, then the drawn "under review" owner page.
    const community = submitCommunity(draft, { recruiter: isRecruiter });
    navigate(`${base}/${community.id}/manage?state=under-review&demo=1`);
  };

  let title = CREATE_COPY.title;
  if (notReady) title = CREATE_COPY.notReady.title;
  else if (step === 'review') title = CREATE_COPY.reviewTitle;

  let body;
  if (notReady) {
    body = (
      <CreateNotReady
        eligibility={eligibility}
        onFinishProfile={finishProfile}
        onNotNow={onClose}
      />
    );
  } else if (step === 'who') {
    body = (
      <CreateWhoStep
        draft={draft}
        patchDraft={patchDraft}
        onBack={() => go('basics')}
        onNext={() => go('rules')}
        ageRatings={live ? (clubCreation?.ageRatings ?? null) : null}
      />
    );
  } else if (step === 'rules') {
    body = (
      <CreateRulesStep
        draft={draft}
        patchDraft={patchDraft}
        onBack={() => go('who')}
        onNext={() => go('review')}
      />
    );
  } else if (step === 'review') {
    body = (
      <CreateReviewStep
        draft={draft}
        patchDraft={patchDraft}
        onBack={() => go('rules')}
        onSubmit={submit}
        busy={busy}
        error={submitError}
      />
    );
  } else {
    body = (
      <CreateBasicsStep
        draft={draft}
        patchDraft={patchDraft}
        checked={checked}
        onChecked={setChecked}
        onNext={() => go('who')}
        onCancel={onClose}
        onView={(id) => navigate(`${base}/${id}`)}
        live={live}
        nameError={nameError}
      />
    );
  }

  return (
    <DialogShell
      width={680}
      gap={notReady || step === 'review' ? 18 : 20}
      onClose={onClose}
      labelId={titleId}
    >
      <DialogHead id={titleId} onClose={onClose}>
        {title}
      </DialogHead>
      {notReady ? null : <Stepper current={step} />}
      {body}
    </DialogShell>
  );
};

export default CreateWizardDialog;
