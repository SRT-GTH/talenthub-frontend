import { Suspense, lazy } from 'react';
import { useSavedAvatar } from '../../hooks/useSavedAvatar.js';

const SavedAvatarFigure = lazy(() => import('./SavedAvatarFigure.jsx'));

/*
 * SavedAvatar — the signed-in talent's own saved avatar as a round figure (`size`: px number or CSS length), or
 * `fallback` (the surface's initials / default illustration) when signed out, still loading, or none is saved.
 * `enabled={false}` always shows the fallback (someone else's profile, demo personas).
 */
const SavedAvatar = ({ size, className, fallback = null, enabled = true }) => {
  const avatar = useSavedAvatar({ enabled });
  if (!avatar) return fallback;
  return (
    <Suspense fallback={fallback}>
      <SavedAvatarFigure avatar={avatar} size={size} className={className} />
    </Suspense>
  );
};

export default SavedAvatar;
