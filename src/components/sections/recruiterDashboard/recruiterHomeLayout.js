import { createHomeLayoutStore } from '../talentHome/TabsHomeLayoutStore.js';

/*
 * recruiterHomeLayout: order and hidden widgets of the recruiter dashboard (Customize), same behaviour as the
 * talent and parent homes. Kept for the session only (no layout endpoint yet). Each card is one row of widgets.
 */
export const RECRUITER_HOME_CARDS = [
  { id: 'jobs', label: 'Active jobs and verification', section: 'main', state: 'shown' },
  { id: 'pipeline', label: 'Pipeline and feedback', section: 'main', state: 'shown' },
  { id: 'talents', label: 'Recommended talents', section: 'main', state: 'shown' },
  { id: 'skills', label: 'In-demand skills', section: 'main', state: 'shown' },
];

export const useRecruiterHomeLayout = createHomeLayoutStore(RECRUITER_HOME_CARDS).useLayout;
