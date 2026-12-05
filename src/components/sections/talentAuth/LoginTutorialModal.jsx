import RoleTutorialModal from '../../shared/RoleTutorialModal.jsx';

/*
 * LoginTutorialModal - the talent sign-up tutorial ("How to register on GTH"), opened from the login right panel and the
 * talent onboarding panels. Thin wrapper: the dialog and its Figma-drawn looks live in shared/RoleTutorialModal.jsx and
 * the talent copy in shared/roleTutorials.js.
 */
export default function LoginTutorialModal(props) {
  return <RoleTutorialModal role="talent" {...props} />;
}
