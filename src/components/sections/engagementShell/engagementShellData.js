import { cachedJourney } from '../../../services/journey.api.js';

/*
 * Engagement revamp — shared stage model (Figma canvas "Engagement 1 - gamified" 3125:10352, refreshed 14 Oct 2026).
 * Nine stages, any order, nothing locked. Copy verbatim from J-01 (journey map, Focused 8285:531 / Playful 7640:13290) and
 * the stage bars of IN-01 / WK-01 / … Mock progress only (frontend-only; swap for the API later and keep the shape).
 */
export const ENGAGEMENT_STAGES = [
  { n: 1, id: 'avatar', label: 'Avatar', route: '/profile/engagement/avatar' },
  { n: 2, id: 'interests', label: 'Interests', route: '/profile/filling/interests' },
  { n: 3, id: 'personality', label: 'Personality', route: '/profile/filling/personality' },
  { n: 4, id: 'skills', label: 'Skills', route: '/profile/filling/skills' },
  { n: 5, id: 'work', label: 'Work', route: '/profile/filling/work' },
  { n: 6, id: 'portfolio', label: 'Portfolio', route: '/profile/filling/portfolio' },
  {
    n: 7,
    id: 'certs',
    label: 'Certs',
    barLabel: 'Certifications',
    route: '/profile/filling/certs',
  },
  { n: 8, id: 'goals', label: 'Goals', route: '/profile/filling/goals' },
  { n: 9, id: 'pitch', label: 'Pitch', route: '/profile/filling/pitch' },
];

export const STAGE_BY_ID = Object.fromEntries(ENGAGEMENT_STAGES.map((s) => [s.id, s]));

/* Stages a JHS talent skips (backend utils/profileJourney.js): no work history or pitch until SHS. */
export const JHS_HIDDEN_STAGES = new Set(['work', 'pitch']);

/* This talent's stages, numbered 1..n: JHS talents skip Work and Pitch. */
export const stagesFor = (jhs) =>
  jhs
    ? ENGAGEMENT_STAGES.filter((s) => !JHS_HIDDEN_STAGES.has(s.id)).map((s, i) => ({
        ...s,
        n: i + 1,
      }))
    : ENGAGEMENT_STAGES;

/* True when the signed-in talent's last journey (GET /profiles/journey) is the JHS one. */
export const isJhsJourney = () => Boolean(cachedJourney()?.jhs);

/* A stage's number in this talent's journey (Portfolio is 5 of 7 for JHS, 6 of 9 otherwise). */
export const stageNumber = (id) =>
  stagesFor(isJhsJourney()).find((s) => s.id === id)?.n ?? STAGE_BY_ID[id]?.n;

export const JOURNEY_MAP_ROUTE = '/profile/engagement';

/* Where "Skip for now" / "Skip this stage" goes: the next stage in journey order; after the last stage, back to the map. */
export const nextStageRoute = (stageId) => {
  const stages = stagesFor(isJhsJourney());
  const i = stages.findIndex((s) => s.id === stageId);
  return (i >= 0 && stages[i + 1]?.route) || JOURNEY_MAP_ROUTE;
};

/* The stage after `stageId` in this talent's journey, or null after the last one (Goals is the last JHS stage). */
export const nextStageOf = (stageId, jhs = isJhsJourney()) => {
  const stages = stagesFor(jhs);
  const i = stages.findIndex((s) => s.id === stageId);
  return (i >= 0 && stages[i + 1]) || null;
};

/* The stage before `stageId` in this talent's journey, or null before the first one. */
export const prevStageOf = (stageId, jhs = isJhsJourney()) => {
  const stages = stagesFor(jhs);
  const i = stages.findIndex((s) => s.id === stageId);
  return (i > 0 && stages[i - 1]) || null;
};

/*
 * Figures for a stage-complete dialog from the signed-in talent's live journey (useLiveJourney: { doneIds, total, jhs }),
 * counting `stageId` as done (the journey refetch may still be in flight when the dialog opens). null without a journey
 * (demo): the dialog keeps its drawn figures.
 */
export const stageCompleteProgress = (journey, stageId) => {
  if (!journey) return null;
  const stages = stagesFor(Boolean(journey.jhs));
  const ids = new Set(stages.map((s) => s.id));
  const done = new Set([...(journey.doneIds || []), stageId].filter((id) => ids.has(id))).size;
  const total = stages.length;
  return {
    n: stages.find((s) => s.id === stageId)?.n ?? null,
    total,
    done,
    left: total - done,
    percent: Math.round((done / total) * 100),
    // Same rule as the server (utils/profileJourney.js): Top 20% at two thirds of the stages.
    top20: done >= Math.round((total * 2) / 3),
    next: nextStageOf(stageId, Boolean(journey.jhs)),
  };
};

/* Segment states for the stage bar: stages in doneIds are done, currentId is in progress, the rest are todo. */
export const buildStageSegments = ({ doneIds = [], currentId = null, jhs = false } = {}) =>
  stagesFor(jhs).map((s) =>
    doneIds.includes(s.id) ? 'done' : s.id === currentId ? 'current' : 'todo'
  );
