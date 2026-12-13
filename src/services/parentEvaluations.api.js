import api from './api.js';

/*
 * Evaluate my child (backend services/parentDashboard.service.js, "Round 2: Evaluate my child").
 *
 *   GET  /parent/evaluations                       { wards: [{ wardId, firstName, age, eligible, blockedReason }],
 *                                                    evaluations: [view], kinds: [{ key, label, count }], settings }
 *   POST /parent/evaluations { wardId, kind }      { evaluation: view, questions }   409 EVALUATION_ALREADY_PENDING { evaluationId }
 *   GET  /parent/evaluations/:id?resume=1          { evaluation: view, questions, otherWards }   410 when the session ran out
 *   POST /parent/evaluations/:id/answer            { questionId, value, comment? } -> { answered, total }
 *   POST /parent/evaluations/:id/submit            { answers? } -> { evaluation: view, otherWards }   400 EVALUATION_INCOMPLETE
 *   POST /parent/evaluations/:id/discard
 *   POST /parent/evaluations/:id/items/:itemId/revise  { value, comment? } -> { evaluation: view }
 *
 * view: { id, wardId, wardFirstName, kind, kindLabel, status (pending | submitted | reviewed), statusLabel, total, answered,
 *         answers: { [questionId]: { value, comment } } (pending only), expiresAt, submittedAt, autoPublishScheduledFor,
 *         counts: { published, underReview, removed, revisionRequested, pending }, published: [{ itemId, question, short,
 *         answer, comment }], revisions: [{ itemId, question, answer, noteToParent }], observations: [{ label, text }] }
 * question: { id, short, question, options: [{ key, label }] }. The parent only ever gets counts of what the ward flagged.
 * Every function returns the unwrapped payload and throws on failure (parent.api.js parentError gives the sentence).
 */
const unwrap = (res) => (res?.data?.data !== undefined ? res.data.data : res?.data);
const enc = encodeURIComponent;

export const fetchEvaluations = async () => unwrap(await api.get('/parent/evaluations'));
export const startEvaluation = async ({ wardId, kind }) =>
  unwrap(await api.post('/parent/evaluations', { wardId, kind }));
export const fetchEvaluation = async (id) =>
  unwrap(await api.get(`/parent/evaluations/${enc(id)}`, { params: { resume: 1 } }));
export const answerEvaluation = async (id, { questionId, value, comment }) =>
  unwrap(
    await api.post(`/parent/evaluations/${enc(id)}/answer`, {
      questionId,
      value,
      ...(comment ? { comment } : {}),
    })
  );
export const submitEvaluation = async (id) =>
  unwrap(await api.post(`/parent/evaluations/${enc(id)}/submit`, {}));
export const discardEvaluation = async (id) =>
  unwrap(await api.post(`/parent/evaluations/${enc(id)}/discard`, {}));
export const reviseEvaluationItem = async (id, itemId, { value, comment }) =>
  unwrap(
    await api.post(`/parent/evaluations/${enc(id)}/items/${enc(itemId)}/revise`, {
      value,
      ...(comment ? { comment } : {}),
    })
  );
