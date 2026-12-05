import RoleTutorialModal from '../../shared/RoleTutorialModal.jsx';

/*
 * ParentTutorialModal - the parent sign-up tutorial, opened from the parent onboarding right panel. Thin wrapper: the
 * dialog lives in shared/RoleTutorialModal.jsx and the parent copy (a parent invited by their ward) in
 * shared/roleTutorials.js. Mounted only while open.
 */
export default function ParentTutorialModal(props) {
  return <RoleTutorialModal role="parent" {...props} />;
}
