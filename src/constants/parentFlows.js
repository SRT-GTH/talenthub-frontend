/*
 * parentFlows — the two parent onboarding entry flows, kept explicit so the
 * routing and layout can branch on them.
 *
 *   A — self-serve: the parent signs up on their own and links a ward manually.
 *       Entry: /onboarding/parent-welcome   (photo right panel)
 *   B — ward-invited (pre-filled): the child registered first and provided the
 *       parent's contact, so the parent's details are pre-filled and the ward is
 *       auto-linked. The parent is invited to claim the account.
 *       Entry: /onboarding/parent-invited   (same finished screens as A)
 *
 * Both flows converge on the shared sign-up step screens
 * (identity → verification → contact → security → link-ward → review → done).
 */
export const PARENT_FLOWS = {
  selfServe: {
    id: 'A',
    welcome: '/onboarding/parent-welcome',
    firstStep: '/onboarding/parent-identity',
  },
  wardInvited: {
    id: 'B',
    welcome: '/onboarding/parent-invited',
    firstStep: '/onboarding/parent-invited-identity',
  },
};

// First sign-up step for the self-serve flow (kept for back-compat).
export const PARENT_FIRST_STEP = PARENT_FLOWS.selfServe.firstStep;

// Ghana Card step in the invited flow (B). Off until identity can be checked
// with NIA: set VITE_PARENT_ID_VERIFICATION=true to show it again. The screen
// itself (ParentInviteVerificationSection) does not upload anything yet; it
// needs a backend endpoint and a private store for ID images first.
export const PARENT_ID_VERIFICATION = import.meta.env.VITE_PARENT_ID_VERIFICATION === 'true';

// Breadcrumb labels for the self-serve flow (A): the longer names its Figma frames draw.
export const SELF_SERVE_STEPS = [
  'Parent Identity',
  'Verification',
  'Contact',
  'Security',
  'Link Ward',
  'Review & consent',
  'Done',
];

// Breadcrumb labels for the invited flow (B).
export const INVITED_STEPS = PARENT_ID_VERIFICATION
  ? SELF_SERVE_STEPS
  : SELF_SERVE_STEPS.filter((s) => s !== 'Verification');

// Screen that follows identity in the invited flow.
export const INVITED_AFTER_IDENTITY = PARENT_ID_VERIFICATION
  ? '/onboarding/parent-invited-verification'
  : '/onboarding/parent-invited-contact';

// The invited steps in order, by route slug: they drive the breadcrumb and the number on each step's badge.
export const INVITED_STEP_PATHS = [
  '/onboarding/parent-invited-identity',
  ...(PARENT_ID_VERIFICATION ? ['/onboarding/parent-invited-verification'] : []),
  '/onboarding/parent-invited-contact',
  '/onboarding/parent-invited-security',
  '/onboarding/parent-invited-link-ward',
  '/onboarding/parent-invited-consent',
];

const INVITED_KEYS = {
  contact: 'contact',
  security: 'security',
  ward: 'link-ward',
  consent: 'consent',
};
/** "02" for the contact step (or "03" when the ID step is on). */
export const invitedStepNumber = (key) =>
  String(
    INVITED_STEP_PATHS.indexOf(`/onboarding/parent-invited-${INVITED_KEYS[key]}`) + 1
  ).padStart(2, '0');
