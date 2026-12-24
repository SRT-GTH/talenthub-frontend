import { useLocation, useNavigate } from 'react-router-dom';
import { isLoggedIn } from '../../../services/auth.api.js';
import { useSpaces } from '../../../services/spaces.api.js';
import { isSampleMode } from '../../../utils/sampleMode.js';

/*
 * talentSwitcher — the "Switch space" controls on the talent side (sidebar card chevron, "Parent view" link, top-bar "My career" chip, the
 * "You're in My career" banner), for the two kinds of account that get them:
 *   sample  `?as=emma` (Figma "Parent who is also a talent", emmaPersona.js): drawn copy, "Parent view" opens the sample /parent.
 *   live    a signed-in account that really holds a parent (or guardian) role AND a talent role (GET /users/me/entities): the same controls
 *           with true copy (no "4 to review" count, which the talent session cannot read), switching through PUT /users/me/entities/switch.
 * Everyone else gets null: a single-role talent sees no switch (nothing to switch to).
 */
export const LIVE_TALENT_SWITCH = {
  chip: 'My career',
  switchLink: 'Parent view →',
  parentChip: null,
  banner: {
    title: 'You’re in My career',
    body: 'Your wards and their data stay in Parent view. They can’t see this space.',
    back: 'Back to Parent view',
  },
};

export const useTalentSwitcher = (home) => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const persona = home?.persona ?? null;
  const live = Boolean(home) && !persona && isLoggedIn() && !isSampleMode(search);
  const spaces = useSpaces({ live });
  if (persona) {
    return {
      kind: 'sample',
      chip: persona.chip,
      switchLink: persona.switchLink,
      parentChip: persona.parentChip,
      banner: persona.banner,
      busy: false,
      goParent: () => navigate('/parent'),
    };
  }
  if (live && spaces.hasBoth) {
    return {
      kind: 'live',
      ...LIVE_TALENT_SWITCH,
      busy: spaces.switching,
      goParent: () => spaces.switchTo('parent'),
    };
  }
  return null;
};

/*
 * useTalentSpaceRows — the "Switch to …" rows of the talent profile menu and the phone menu, for a signed-in account that holds more than
 * the talent role: Parent view (a parent / guardian role) and Recruiter view (a recruiter role; D07 says "Switch roles from your profile menu").
 * Empty for a single-role talent, the samples and signed-out visitors (their drawn menus are unchanged).
 * Rows are { space, label, busy, go() }.
 */
export const useTalentSpaceRows = (home) => {
  const { search } = useLocation();
  const live = Boolean(home) && !home?.persona && isLoggedIn() && !isSampleMode(search);
  const spaces = useSpaces({ live });
  if (!live || !spaces.ready) return [];
  const rows = [];
  if (spaces.hasParent && spaces.hasCareer)
    rows.push({ space: 'parent', label: 'Switch to Parent view' });
  if (spaces.hasRecruiter && spaces.hasCareer)
    rows.push({ space: 'recruiter', label: 'Switch to Recruiter view' });
  return rows.map((r) => ({
    ...r,
    busy: spaces.switching,
    go: () => spaces.switchTo(r.space),
  }));
};
