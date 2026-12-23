/*
 * roleTutorials - content for the shared RoleTutorialModal, one config per role.
 *
 * Shape: { look, decor, sticker, duration, headerTitle, chapters }.
 *   look      'talent' | 'parent' | 'roles' - skin: the talent file's, the parents file's, or the talent skin with
 *             12px minimum text for roles that have no Figma tutorial (recruiter, institution, roleSelect, agency).
 *   chapter   { time?, title, desc, icon?, label?, heading?, intro?, bullets? }. The video view lists title + desc
 *             (the chapter list IS the step list); the step view shows `heading` (default `title`; "{word}" is
 *             drawn in brand green), `intro` (default `desc`) and optional `bullets` (string, or [lead, rest]).
 *   time      video timestamp, only where Figma draws it (talent, parent). Roles without a drawn video show none.
 *
 * Confidence: talent and parent chapter copy and the "Pick your role to get started" slide are drawn in Figma
 * (✅ VERIFIED). Everything marked ⚠️ ASSUMPTION below is NOT in Figma and only describes what the real sign-up
 * step asks the user to do. The video is a "coming soon" placeholder for every role.
 */

const ROLE_BULLETS = [
  'Student — discovering your strengths and finding opportunities',
  "Parent — supporting and tracking your child's progress",
  'Recruiter — finding and hiring Ghanaian talent',
];
const ROLE_INTRO =
  "GTH is built for everyone in Ghana's talent ecosystem. Choose the role that describes you best — you can always update it later.";

export const ROLE_TUTORIALS = {
  // Talent: Figma-drawn copy, untouched. Steps 2-4 have no copy in Figma (chapter text reused;
  // ⚠️ ASSUMPTION: their emoji icons).
  talent: {
    look: 'talent',
    decor: true,
    sticker: 'WATCH ME · 3 MIN',
    stickerSteps: 'QUICK TOUR · 1 MIN',
    duration: '3:12',
    headerTitle: 'How to register on GTH',
    chapters: [
      {
        time: '0:00',
        title: 'Choose your role',
        desc: 'Student, Parent, or Recruiter picking the right one',
        icon: '🎓',
        heading: 'Pick your {role} to get started.',
        intro: ROLE_INTRO,
        bullets: ROLE_BULLETS,
      },
      {
        time: '0:42',
        title: 'Date of birth',
        desc: 'How age determines your experience on GTH',
        icon: '🎂',
      },
      {
        time: '1:15',
        title: 'Your details',
        desc: 'Name, contact, location, and education building your profile',
        icon: '📝',
      },
      {
        time: '2:10',
        title: "If you're under 18",
        desc: 'The parent contact step and why your account is still live straight away',
        icon: '👪',
      },
    ],
  },

  // Parent invited by their ward. Chapter titles/descriptions 1, 2, 4 and the "Your ward is already live" bullets
  // are Figma copy.
  parent: {
    look: 'parent',
    duration: '3:12',
    headerTitle: 'How to register on GTH',
    chapters: [
      {
        time: '0:00',
        title: "Kofi's account is already active.",
        desc: "He registered himself. You don't need to approve anything",
        label: 'Your ward is live',
        heading: 'Your ward is already {live}',
        bullets: [
          ['No approval needed', ' — Kofi is active whether or not you register'],
          // ⚠️ ASSUMPTION: Figma repeats the talent line "supporting and tracking your child's progress" here;
          // replaced with a line taken from the next chapter (remove his access from your parent dashboard).
          ['Opt out any time', ' — you can remove his access from your parent dashboard'],
          ['No action = stays active', ' — platform runs normally if you do nothing'],
        ],
      },
      {
        time: '0:42',
        title: 'If you have concerns, you can remove his access.',
        desc: 'One button in your parent dashboard — access removed in 60 seconds. Reversible any time.',
      },
      {
        time: '1:15',
        title: 'Your details',
        // ⚠️ ASSUMPTION: Figma's chapter text here is the talent profile copy; rewritten for the parent sign-up steps.
        desc: 'Your name, contact details and security, then linking your ward',
      },
      {
        time: '2:10',
        title: 'No action = Kofi stays active',
        desc: 'If you complete registration and do nothing, the platform continues running for him normally.',
      },
    ],
  },

  // ⚠️ ASSUMPTION (all copy): no recruiter tutorial is drawn. Built from the real recruiter steps
  // (profile + verify code, organisation type + find or create, plan + payment, preferences + review).
  recruiter: {
    look: 'roles',
    decor: true,
    sticker: 'WATCH ME',
    headerTitle: 'How to register as a recruiter',
    chapters: [
      {
        title: 'Your profile',
        desc: "Create your personal recruiter profile — you'll link it to your organisation next.",
        icon: '🧑‍💼',
        bullets: [
          'Your name, email and phone number, and a password',
          'A verification code confirms your contact details',
        ],
      },
      {
        title: 'Your organisation',
        desc: 'Tell us how you work, then find your organisation or create it.',
        icon: '🏢',
        bullets: [
          'Dedicated if your employer pays your salary, Freelance if you place talent for clients',
          'Pick an existing organisation, or create one with its industry, size, region and district',
        ],
      },
      {
        title: 'Plan and payment',
        desc: 'Pick your plan, then pay through Paystack.',
        icon: '💳',
      },
      {
        title: 'Preferences and review',
        desc: 'Tell us who you hire, then review and accept the required agreements.',
        icon: '✅',
        bullets: [
          'Hiring scope, experience level and industries — suggestions, not hard filters',
          'Both required agreements must be accepted to finish',
        ],
      },
    ],
  },

  // Chapters 1-3 descriptions are the Figma "what happens next" copy from the institution guidelines screen;
  // chapter 4 and all titles/bullets are ⚠️ ASSUMPTION (no tutorial drawn), derived from the real step pages.
  institution: {
    look: 'roles',
    decor: true,
    sticker: 'WATCH ME',
    headerTitle: 'How to register your institution',
    chapters: [
      {
        title: 'Your institution',
        desc: 'Legal name, institution type, region, and district to register the school.',
        icon: '🏫',
      },
      {
        title: 'Primary contact',
        desc: "Your name, role, email, and phone create your institution's admin account.",
        icon: '👤',
      },
      {
        title: 'Accept and go live',
        desc: 'Review your details, accept T&Cs, and activate your account immediately.',
        icon: '✅',
      },
      {
        title: 'Add your students',
        desc: 'Bring your student list in with the GTH template.',
        icon: '📋',
        bullets: [
          'Download the template and its guide, then fill it in',
          'Upload the file and check the validation results',
          'Confirm, then see the report of who was added',
        ],
      },
    ],
  },

  // The role-selection screen. Step 1 is the Figma "Pick your role to get started" slide (drawn in the parent
  // stepper); steps 2-4 are ⚠️ ASSUMPTION copy built from what each role's sign-up asks for.
  roleSelect: {
    look: 'roles',
    decor: true,
    sticker: 'WATCH ME',
    headerTitle: 'How to pick your role',
    chapters: [
      {
        title: 'Pick your role',
        desc: 'Student, Parent, or Recruiter — choose the one that describes you',
        icon: '🎓',
        heading: 'Pick your {role} to get started.',
        intro: ROLE_INTRO,
        bullets: ROLE_BULLETS,
      },
      {
        title: 'If you choose Student',
        desc: 'The student sign-up asks for these steps.',
        icon: '🎓',
        bullets: [
          'Your date of birth, which sets your experience on GTH',
          'Your name, contact, location, and education',
          "A parent contact, if you're under 18",
        ],
      },
      {
        title: 'If you choose Parent',
        desc: 'The parent sign-up asks for these steps.',
        icon: '👪',
        bullets: [
          'Your identity and contact details',
          'Security for your account',
          'Linking your ward, then reviewing and giving consent',
        ],
      },
      {
        title: 'If you choose Recruiter',
        desc: 'The recruiter sign-up asks for these steps.',
        icon: '🧑‍💼',
        bullets: [
          'Your profile, confirmed with a verification code',
          'Your organisation, then your plan and payment',
          'Your hiring preferences, then review and accept the agreements',
        ],
      },
    ],
  },

  // The config exists, but the Watch Tutorial button stays hidden on agency panels (hidden in Figma, not drawn).
  // ⚠️ ASSUMPTION: placeholder copy modelled on the institution flow, not reviewed.
  agency: {
    look: 'roles',
    decor: true,
    sticker: 'WATCH ME',
    headerTitle: 'How to register your agency',
    chapters: [
      { title: 'Your agency', desc: 'Details that identify your agency on GTH.', icon: '🏛️' },
      {
        title: 'Primary contact',
        desc: "Your name, role, email, and phone create your agency's admin account.",
        icon: '👤',
      },
      {
        title: 'Accept and go live',
        desc: 'Review your details, accept the terms, and activate your account.',
        icon: '✅',
      },
    ],
  },
};
