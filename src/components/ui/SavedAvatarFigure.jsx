import AvatarPreview from '../sections/engagement/avatar/AvatarPreview.jsx';
import { avatarFromProfile } from '../sections/engagementV2/avatar/avatarData.js';
import { AVATAR_SELECTION_DEFAULTS } from '../../providers/avatarSelectionContext.js';

/* The layered avatar for a saved profile `avatar`. Loaded lazily by SavedAvatar (the layer SVGs are heavy). */
const SavedAvatarFigure = ({ avatar, size, className }) => (
  <AvatarPreview
    size={size}
    className={className}
    selection={{ ...AVATAR_SELECTION_DEFAULTS, ...(avatarFromProfile(avatar) || {}) }}
  />
);

export default SavedAvatarFigure;
