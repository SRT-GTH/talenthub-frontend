import { createHomeLayoutStore } from '../../talentHome/TabsHomeLayoutStore.js';

/*
 * parentHomeLayout — order / hidden cards of the parent home (Customize), same behaviour as the talent home's
 * Edit home. The layout is kept for the session only (no parent layout endpoint yet, see backend-integration-gaps).
 * Only the main column is editable; the right rail stays fixed.
 */
export const PARENT_HOME_CARDS = [
  { id: 'wards', label: 'Your wards', section: 'main', state: 'shown' },
  { id: 'waiting', label: 'Waiting for your OK', section: 'main', state: 'shown' },
  { id: 'activity', label: 'Recent activity', section: 'main', state: 'shown' },
];

export const useParentHomeLayout = createHomeLayoutStore(PARENT_HOME_CARDS).useLayout;
