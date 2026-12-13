/*
 * Club proposals on the API (services/community.api.js; backend community.propose): how the wizard's draft maps to the
 * request body and back, and the words for each status the server returns. No sample data here (ADR-15).
 */

/* Wizard "Who it's for" choice <-> the club's minimum age. */
const AGE_RATING = { adults: 18, 'fourteen-plus': 14 };
export const ageRatingOf = (ageRule) => AGE_RATING[ageRule] ?? 18;
export const ageRuleOf = (ageRating) => (Number(ageRating) >= 18 ? 'adults' : 'fourteen-plus');

/* POST / PATCH /community/proposals body from the wizard's draft. The cover photo is not sent: there is no club cover upload yet. */
export const draftToProposal = (draft) => ({
  name: draft.name.trim(),
  about: draft.about.trim(),
  topic: draft.topic,
  joinPolicy: draft.joinPolicy,
  ageRating: ageRatingOf(draft.ageRule),
  regions: draft.regions,
  rules: (draft.ownRules || []).map((rule) => ({
    id: rule.id,
    title: rule.title,
    detail: rule.detail || '',
  })),
  checkFirstPosts: Boolean(draft.checkFirstPosts),
  allowEvents: Boolean(draft.allowEvents),
});

/* A wizard draft from a saved proposal ("Edit and resubmit"). */
export const proposalToDraft = (proposal) => ({
  name: proposal.name,
  about: proposal.about,
  topic: proposal.topic,
  cover: null,
  joinPolicy: proposal.joinPolicy,
  ageRule: ageRuleOf(proposal.ageRating),
  regions: proposal.regions?.length ? proposal.regions : ['All of Ghana'],
  ownRules: proposal.rules || [],
  checkFirstPosts: proposal.checkFirstPosts,
  allowEvents: proposal.allowEvents,
  agreed: false,
});

/* Status words. `tone` is the Callout tone on the status page. */
export const PROPOSAL_STATUS = {
  proposed: {
    label: 'Under review',
    tone: 'neutral',
    title: 'Under review',
    body: 'GTH staff are checking your club. You’ll get a notification when they decide. Only you can see it until then.',
  },
  needs_change: {
    label: 'Needs a change',
    tone: 'amber',
    title: 'GTH asked for a change',
    body: 'Change your club and send it again.',
  },
  rejected: {
    label: 'Not approved',
    tone: 'red',
    title: 'This club wasn’t approved',
    body: 'It stays closed. You can start a different club.',
  },
  waiting_moderator: {
    label: 'Waiting for a moderator',
    tone: 'neutral',
    title: 'Approved. Waiting for a moderator',
    body: 'Clubs open to under-18s open once an adult moderator is in place. GTH staff arrange this.',
  },
  active: {
    label: 'Live',
    tone: 'neutral',
    title: 'Your club is live',
    body: 'People on GTH can find it and join.',
  },
  archived: {
    label: 'Archived',
    tone: 'neutral',
    title: 'This club is archived',
    body: 'It is closed to new posts and members.',
  },
};
export const proposalStatus = (status) => PROPOSAL_STATUS[status] ?? PROPOSAL_STATUS.proposed;

export const JOIN_POLICY_LABEL = {
  public: 'Public',
  request: 'Request to join',
  invite: 'Invite only',
};
export const ageRatingLabel = (ageRating) =>
  Number(ageRating) >= 18 ? '18 and over' : `Ages ${Number(ageRating)} and up`;
