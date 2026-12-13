import { createContext, useContext } from 'react';

/* The raw institution session ({ loading, me, error, code, reload }); provided by InstitutionSessionProvider (InstitutionSessionContext.jsx). */
export const InstitutionSessionContext = createContext(null);

export const useInstitutionSessionState = () => useContext(InstitutionSessionContext);

/*
 * Is the portal open for this institution? GET /api/institution/me answers it (verify.portalOpen) and every screen follows that
 * answer: the gate, the home page and the early home request. Only a backend that does not send it yet falls back to the
 * accreditation status (approved, or accreditation not required and not marked "not approved").
 */
export const portalOpenOf = (verify) => {
  const v = verify || {};
  if (typeof v.portalOpen === 'boolean') return v.portalOpen;
  return v.status === 'approved' || (v.required === false && v.status !== 'not-approved');
};
