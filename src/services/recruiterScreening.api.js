import api from './api.js';
import { notOpenToMinorText } from './recruiterPipeline.api.js';

/*
 * Screening criteria (recruiter Job Postings > Screening, Figma JS-01 … JS-14).
 *
 *   GET  /opportunities/my/list                   the recruiter's postings (to pick one)
 *   GET  /opportunities/:id/screening             { job, applicants, suggestions: { experience, region, skills },
 *                                                   screeningChoice: null | { mode: 'none', removedName? } | { mode: 'criteria', name, criteria } }
 *                                                 screeningChoice: what the job form's "Screening criteria" saved on the posting
 *   POST /opportunities/:id/screening             { criteria } -> { screened, counts, meet, close, dont }
 *                                                 (no criteria: the posting's chosen set is used)
 *   GET  /recruiter/screening-criteria            { saved: [{ name, criteria, jobId, isDefault }] }
 *   PUT  /recruiter/screening-criteria            { name, criteria, jobId, isDefault } | { remove: name }
 *   PUT  /applications/:id/stage                  { stage: 'under_review' }  "Move to pipeline" (Screening column)
 *   POST /applications/:id/conversation           -> { conversationId }  the row's message button
 * criteria: { experience?: { min, max? }, skills?: [names], education?: 'diploma'|'bachelors'|'masters', location?: { region } }
 */

const unwrap = (res) => (res?.data?.data !== undefined ? res.data.data : res?.data);

export const fetchMyPostings = async () => {
  const out = unwrap(await api.get('/opportunities/my/list'));
  return out?.opportunities || [];
};

export const fetchScreeningSetup = async (id) =>
  unwrap(await api.get(`/opportunities/${id}/screening`));

export const runScreening = async (id, criteria) =>
  unwrap(await api.post(`/opportunities/${id}/screening`, { criteria }));

export const fetchSavedCriteria = async () =>
  unwrap(await api.get('/recruiter/screening-criteria'))?.saved || [];

export const saveCriteria = async (body) =>
  unwrap(await api.put('/recruiter/screening-criteria', body))?.saved || [];

/** Open (or reuse) the direct conversation with an applicant -> conversationId. */
export const openApplicantConversation = async (applicationId) =>
  unwrap(await api.post(`/applications/${applicationId}/conversation`))?.conversationId;

/**
 * Move applications to Screening -> { movedIds, refused }. refused: the server's sentence when one was refused
 * because the talent is under 18 and the role is not open to under-18s (else null).
 */
export const moveToScreening = async (ids = []) => {
  const movedIds = [];
  let refused = null;
  for (const id of ids) {
    try {
      await api.put(`/applications/${id}/stage`, { stage: 'under_review' });
      movedIds.push(id);
    } catch (err) {
      // keep going: one failure must not stop the rest
      refused = refused || notOpenToMinorText(err);
    }
  }
  return { movedIds, refused };
};
