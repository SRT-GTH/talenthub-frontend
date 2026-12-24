import { createHomeLayoutStore } from '../../talentHome/TabsHomeLayoutStore.js';

/*
 * institutionHomeLayout — order / hidden cards of the institution home ("Customise", the white button in the hero, Figma 11.2.1a 8585:9 / 11.2.1b 8588:479).
 * Same behaviour as the talent, parent and recruiter homes (Edit home): reorder, hide, add back from the tray. Kept for the session only (no layout endpoint yet,
 * see backend-integration-gaps). Two stores, because the first-login body (checklist + "more to explore") is a different set of cards from the everyday body.
 */
export const INSTITUTION_HOME_CARDS = [
  { id: 'actions', label: 'Quick actions', section: 'main', state: 'shown' },
  { id: 'readiness', label: 'Student readiness', section: 'main', state: 'shown' },
  { id: 'overview', label: 'This term and next step', section: 'main', state: 'shown' },
  { id: 'students', label: 'Students', section: 'main', state: 'shown' },
  { id: 'glance', label: 'This term at a glance', section: 'main', state: 'shown' },
];

export const INSTITUTION_FIRST_LOGIN_CARDS = [
  { id: 'actions', label: 'Quick actions', section: 'main', state: 'shown' },
  { id: 'checklist', label: 'Getting started', section: 'main', state: 'shown' },
  { id: 'more', label: 'More to explore', section: 'main', state: 'shown' },
];

export const useInstitutionHomeLayout = createHomeLayoutStore(INSTITUTION_HOME_CARDS).useLayout;
export const useInstitutionFirstLoginLayout = createHomeLayoutStore(
  INSTITUTION_FIRST_LOGIN_CARDS
).useLayout;
