/* Signed in: GET /recruiter/company kyb { status, verified, verifiedAt, rejectionReason, documents[{ id, label, status }] }. */
const LIVE_DOC_STATUS = {
  verified: 'Verified',
  approved: 'Verified',
  rejected: 'Rejected',
  missing: 'Missing',
};
export const liveDocs = (live) =>
  (live.documents || []).map((d) => ({
    id: d.id,
    label: d.label,
    // Round 2 (AD02-13): the document GTH asked about shows "More info needed", not "In review".
    status:
      live.state === 'returned' &&
      live.infoRequest?.topic &&
      d.status !== 'verified' &&
      d.status !== 'missing' &&
      String(live.infoRequest.topic).toLowerCase() === String(d.label || '').toLowerCase()
        ? 'More info needed'
        : LIVE_DOC_STATUS[d.status] || 'In review',
  }));
