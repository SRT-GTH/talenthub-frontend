import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EngagementTopNav from '../engagement/EngagementTopNav.jsx';
import StyleSwitch from '../../ui/StyleSwitch.jsx';
import UiStyleScope from '../../shared/UiStyleScope.jsx';
import PickYourVibeModal from './PickYourVibeModal.jsx';
import { useUiStyle } from '../../../hooks/useUiStyle.js';
import EngagementTopBar from '../engagement/EngagementTopBar.jsx';
import ChatThread from '../../ui/ChatThread.jsx';
import Toast from '../../ui/Toast.jsx';
import TalentProfilePanel from './TalentProfilePanel.jsx';
import RecruiterPanel from './RecruiterPanel.jsx';
import CareerBuddyHistoryDrawer from './CareerBuddyHistoryDrawer.jsx';
import { BuddySettingsPopover, NewChatStart, SavedToast } from './CareerBuddyChatParts.jsx';
import { DEFAULT_BUDDY_SETTINGS } from './buddySettings.js';
import { FIGMA_CHATS } from './chatHistoryModel.js';
import { buddyDemoFrame, demoFrameMessages } from './buddyDemoFrames.js';
import { BUDDY_CHIP_EVENT } from './opportunityGuidance/opportunityEvents.js';
import {
  applyOpportunityPanel,
  opportunityDemoChips,
} from './opportunityGuidance/opportunityDemoFrames.jsx';
import GameStoreModal from './GameStoreModal.jsx';
import EscapeRoomGame from './EscapeRoomGame.jsx';
import JobPostFormModal from './JobPostFormModal.jsx';
import ConfirmJobPostModal from './ConfirmJobPostModal.jsx';
import WardReadyToast from './WardReadyToast.jsx';
import WardAccountSetupModal from './WardAccountSetupModal.jsx';
import CareerBuddyAvatar from '../../shared/CareerBuddyAvatar.jsx';
import useScopedRoundedFont from '../../../hooks/useScopedRoundedFont.js';
import CareerBuddyHero from './CareerBuddyHero.jsx';
import WelcomeBackToast from '../../ui/WelcomeBackToast.jsx';
import VoiceCallOverlay from './VoiceCallOverlay.jsx';
import VoiceSettingsOverlay from './VoiceSettingsOverlay.jsx';
import CareerBuddyOptOutModal from './CareerBuddyOptOutModal.jsx';
import ModePickerModal from '../engagementV2/journey/ModePickerModal.jsx';
import { useLiveJourney } from '../engagementShell/useLiveJourney.js';
import { JOURNEY_MAP_ROUTE, STAGE_BY_ID } from '../engagementShell/engagementShellData.js';
import MilestoneShareModal from '../talentCommunity/MilestoneShareModal.jsx';
import { DEFAULT_VOICE_ID } from './careerBuddyVoices.js';
import { useCareerBuddyLive } from './useCareerBuddyLive.jsx';
import { PIPELINE_CHIP, useRecruiterBuddyLive } from '../recruiterBuddy/useRecruiterBuddyLive.jsx';
import { useRecruiterChatHistory } from '../recruiterBuddy/useRecruiterChatHistory.js';
import useVoiceTurns from './voiceCaptions/useVoiceTurns.jsx';
import { lastBuddyText } from './voiceCaptions/voiceSpeech.js';
import { logoHomePath } from '../../../services/auth.api.js';
import {
  extractJobDocument,
  jdFileType,
  jobPostErrorText,
  postJobFromBuddy,
} from '../../../services/recruiterJobs.api.js';
import {
  companyErrorText,
  fetchCompany,
  kybErrorText,
  saveCompany,
  uploadKybDocument,
} from '../../../services/recruiterCompany.api.js';
import { currentUserLabel } from '../../../services/careerBuddy.api.js';
import {
  CAREER_BUDDY_NODES,
  FIRST_TIME_HERO,
  RETURNING_HERO,
  TALENT_NAME,
  EDUCATIONAL_BACKGROUND_FIELDS,
  PERSONAL_INFO_PREVIEW_FIELDS,
  CAREER_OPTIONS_PREVIEW_FIELDS,
  PERSONALITY_FIELDS,
  WORK_EXPERIENCE_ENTRIES,
  PERSONAL_INTERESTS_PREVIEW_FIELDS,
  toPlayfulCopy,
} from './careerBuddyScript.js';
import {
  RECRUITER_BUDDY_NODES,
  RECRUITER_BUDDY_STAGES,
  RECRUITER_FIRST_TIME_HERO,
  RECRUITER_NAME,
  recruiterTrailDoneCount,
  RECRUITER_JOB_CHAT_DONE_HINTS,
  RECRUITER_JOB_UPLOAD_DONE_HINTS,
  RECRUITER_UPLOADING_FILES,
  RECRUITER_WELCOME_NAME,
  RECRUITER_SETUP_CHIPS,
  RECRUITER_IDLE_COMPANY_COMPLETION_PCT,
  COMPANY_INFO_FIELDS,
  COMPANY_PANEL_PROGRESS,
  COMPANY_SAVE_META,
  listFromText,
  socialsFromText,
  KYB_UPLOAD_CTA,
  seedRecruiterJump,
  JOB_PANEL_PROGRESS,
  applyJobConvAnswer,
  buildJobsPanelFields,
} from './recruiterBuddyScript.js';
import {
  PARENT_BUDDY_NODES,
  PARENT_FIRST_TIME_HERO,
  PARENT_MY_PROFILE_STAGES,
  PARENT_PERSONA_LABEL,
  WARD_PERSONAL_INFO_FIELDS,
  PARENT_WARD_PROFILE_STAGES,
  PARENT_EMPTY_WARD_STAGES,
  PARENT_GUIDE_START_STAGES,
  PARENT_WARD_EDU_FIELDS,
  PARENT_WARD_INTERESTS_FIELDS,
  PARENT_STAGE_SAVE_META,
  PARENT_PANEL_TABS,
  PARENT_PANEL_SUBTITLE,
  PARENT_NAME,
  CAREER_BUDDY_WELCOME_TOAST,
  seedParentJump,
  PARENT_SETUP_CHIPS,
} from './parentBuddyScript.js';
import { WARD_SETUP_SUCCESS_TOAST } from './wardAccountSetupData.js';
import {
  JOB_POSTED_SUCCESS_TOAST,
  emptyJobPostForm,
  seedJobPostFromUpload,
  jobPostFromExtraction,
  JOB_FILE_REVIEW_CTA,
} from './jobPostFormData.js';
import {
  JOB_CONV_TITLE_FALLBACK,
  JOB_CONV_LOCATION_FALLBACK,
  JOB_CONV_TYPE_FALLBACK,
  JOB_CONV_RESP_FALLBACK,
  JOB_CONV_RESP_CONFIRM_FALLBACK,
  JOB_CONV_QUALS_FALLBACK,
  JOB_CONV_QUALS_CONFIRM_FALLBACK,
  JOB_CONV_SALARY_FALLBACK,
  JOB_CONV_BENEFITS_FALLBACK,
  JOB_CONV_DATES_FALLBACK,
} from './jobConversationData.js';
import { useCareerBuddyRole } from '../../../hooks/useCareerBuddyRole.js';
import { debug } from '../../../utils/debug.js';
import {
  AvatarStepIcon,
  WorkStepIcon,
  PortfolioStepIcon,
  CertsStepIcon,
  PanelPersonInfoIcon,
  PanelEducationIcon,
  PanelInterestsIcon,
  PanelPersonalityIcon,
  PanelSkillsIcon,
  PanelWorkExperienceIcon,
  PanelPortfolioIcon,
  PanelCertificationsIcon,
  PanelCareerOptionsIcon,
  PanelMicrophoneIcon,
  CareerBuddyBgEducationIcon,
  CareerBuddyBgSparkIcon,
  CareerBuddyBgChartIcon,
  PersonalityGamesIcon,
  PersonalityMcqIcon,
  PersonalityOpenChatIcon,
  RecruiterCompanyInfoIcon,
  JobFileUploadIcon,
  JobConversationIcon,
  JobManualCreationIcon,
} from '../../shared/assets.jsx';
// Page-level background glow ellipses — same 3 assets + pattern as
// InstitutionOnboardingLayout.jsx / ParentOnboardingLayout.jsx (Figma
// 5132:44957/44958/44959 match those files' insets exactly: -35.03% /
// -35.03% / -42.28%, green/red/gold — confirming shared assets, not new
// ones to extract).
import pageEllipseTl from '../../../assets/hero/page-ellipse-tl.svg';
import pageEllipseBr from '../../../assets/hero/page-ellipse-br.svg';
import pageEllipseCenter from '../../../assets/hero/page-ellipse-center.svg';
import careerBuddyBgGrid from '../../../assets/engagement/career-buddy-bg-grid.png';
// Playful page glows + doodle stars (Figma 7873:50489/50490/50491, 7878:85732-85734).
import pfEllipseTl from '../../../assets/playful/bg-ellipse-tl.svg';
import pfEllipseBr from '../../../assets/playful/bg-ellipse-br.svg';
import pfEllipseCenter from '../../../assets/playful/bg-ellipse-center.svg';
import pfSparkleGoldLg from '../../../assets/playful/sparkle-gold-lg.svg';
import pfSparkleGreenSm from '../../../assets/playful/sparkle-green-sm.svg';
import pfSparkleGoldSm from '../../../assets/playful/sparkle-gold-sm.svg';

const log = debug('CareerBuddySection');

const INERT_REASONS = {
  edit: 'Editing a sent message isn’t available yet',
  retry: 'Trying again isn’t available here',
};

/*
 * CareerBuddySection — full-page shell for /profile/filling/career-buddy.
 * Source: Figma file Bin8roWL8sloyc36IgFMuT, nodes 5132:43308-46274
 * ("AI ENGAGEMENT SCREENS — Welcome Phase and Miscellaneous Screens, Talent
 * Flow") plus the panel reference sheet at 4830:169704-194488 and
 * 5132:40348. See wiki/figma-node-map.md for the full node list.
 *
 * No careerBuddy.service.js exists yet (Engagement Batch 3, US-2.3.9-01 is
 * still a planned LLM integration) — the conversation is a deterministic
 * script (careerBuddyScript.js) walked by node id. Whatever the user types
 * during a free-text step is NOT parsed; the next scripted exchange plays
 * regardless, since there is no real NLP to process arbitrary input yet.
 * All state is local (useState) — no Redux, no persistence — consistent
 * with every other profileFilling section in this codebase.
 *
 * Layout (h-screen, overflow-hidden, flex-col), mirrors SkillsIntroSection:
 *   ┌─ EngagementTopNav  (bg-neutral, clamp 64-90px)
 *   ├─ EngagementTopBar  (11-stage trail, non-interactive — single-page flow)
 *   └─ main (flex-1, flex-row)
 *       ├─ LEFT: hero (first-time/returning) + ChatThread
 *       └─ RIGHT: TalentProfilePanel (talent) | RecruiterPanel (recruiter)
 *
 * Trail vs panel stage counts differ by design: the trail includes "Avatar"
 * (already done before this screen); the panel starts at "Personal Info."
 * (Figma 5132:43308 vs 4830:169800).
 *
 * KNOWN FIGMA DISCREPANCY (flagged, not silently resolved): the top-right
 * step counter reads "Step 1 of 9" in every captured screenshot, but the
 * breadcrumb itself renders 11 chips (Avatar..Pitch). EngagementProgressIndicator
 * computes its denominator from the actual stage count passed in, so this
 * build shows "Step N of 11" — internally consistent with what's really on
 * screen, rather than reproducing a numbers-don't-match Figma artifact.
 * Likewise "X% profile complete" is pinned at 0 here because every
 * captured screenshot shows 0% even while Personal Info (80%) and Skills
 * (48%) are already non-zero — treated as a static demo label in the
 * source file, not a computed weighted average.
 */

// Nodes whose footer suggestedReplies render as in-bubble chips in Playful.
const PLAYFUL_IN_BUBBLE_NODES = new Set([
  'post-personality-prompt',
  'guidance-intro',
  'guidance-intro-returning',
  'guidance-intro-section',
]);

const CAREER_BUDDY_STAGES = [
  { id: 'avatar', trailLabel: 'Avatar', Icon: AvatarStepIcon },
  {
    id: 'personal-info',
    trailLabel: 'Personal Info',
    panelLabel: 'Personal Info.',
    completionPct: 80,
    status: 'in-progress',
    Icon: PanelPersonInfoIcon,
  },
  {
    id: 'educational-background',
    trailLabel: 'Education',
    panelLabel: 'Educational Background',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelEducationIcon,
  },
  {
    id: 'personal-interests',
    trailLabel: 'Interests',
    panelLabel: 'Personal area of interest',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelInterestsIcon,
  },
  {
    id: 'personality',
    trailLabel: 'Personality',
    panelLabel: 'Personality',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelPersonalityIcon,
  },
  {
    id: 'skills',
    trailLabel: 'Skills',
    panelLabel: 'Skills (Competencies)',
    completionPct: 48,
    status: 'in-progress',
    Icon: PanelSkillsIcon,
  },
  {
    id: 'work-experience',
    trailLabel: 'Work',
    panelLabel: 'Work Experience',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelWorkExperienceIcon,
  },
  {
    id: 'project-portfolio',
    trailLabel: 'Portfolio',
    panelLabel: 'Project Portfolio',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelPortfolioIcon,
  },
  {
    id: 'certifications',
    trailLabel: 'Certs',
    panelLabel: 'Certifications',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelCertificationsIcon,
  },
  {
    id: 'desired-career',
    trailLabel: 'Goals',
    panelLabel: 'Career Options',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelCareerOptionsIcon,
  },
  {
    id: 'talent-pitch',
    trailLabel: 'Pitch',
    panelLabel: 'Career Pitch',
    completionPct: 0,
    status: 'not-started',
    Icon: PanelMicrophoneIcon,
  },
];

/** Stage icons shared by talent + parent panels (parent scripts are data-only). */
const PARENT_STAGE_ICONS = Object.fromEntries(
  CAREER_BUDDY_STAGES.filter((s) => s.Icon).map((s) => [s.id, s.Icon])
);

const withParentStageIcons = (list) =>
  list.map((stage) => ({ ...stage, Icon: PARENT_STAGE_ICONS[stage.id] ?? PanelPersonInfoIcon }));

// Educational Background + Personal Area of Interest fields are collected
// live through this build's chat (`confirmed: true` — Modify/Confirm
// actions apply). The rest carry Figma's reference-sheet data as a
// read-only PREVIEW (`confirmed: false` — no Modify/Confirm) since their
// own chat flows aren't built in this slice yet; see the NAMING NOTE in
// careerBuddyScript.js.
const STAGE_FIELD_DATA = {
  'personal-info': { fields: PERSONAL_INFO_PREVIEW_FIELDS, confirmed: false },
  'educational-background': { fields: EDUCATIONAL_BACKGROUND_FIELDS, confirmed: true },
  personality: { fields: PERSONALITY_FIELDS, confirmed: true },
  // Work Experience uses `entries` (a list of collapsible job sub-cards),
  // not the flat `fields` every other stage uses — see WORK_EXPERIENCE_
  // ENTRIES' own comment in careerBuddyScript.js for why (multi-entry
  // panel row, only Experience 1 has real Q&A-collected data).
  'work-experience': { entries: WORK_EXPERIENCE_ENTRIES, confirmed: true },
  'personal-interests': { fields: PERSONAL_INTERESTS_PREVIEW_FIELDS, confirmed: true },
  // Career Options is live-collected via Career Exposure guidance Q&A
  // (Figma 5132:52485 / 64380) — confirmed: true so Modify/Confirm apply
  // once the chat reaches exposure-confirm-*.
  'desired-career': { fields: CAREER_OPTIONS_PREVIEW_FIELDS, confirmed: true },
};

/** Demo skills extract when parent resume fills Elliot's panel. */
const WARD_RESUME_SKILLS_FIELDS = [
  { label: 'Technical Skills', value: 'JavaScript, React, Python, SQL' },
  { label: 'Soft Skills', value: 'Teamwork, Communication, Time Management' },
  { label: 'Tools', value: 'Git, Figma, VS Code' },
];

// Icon lookup for the personality mode-picker + post-personality
// section-picker cards — kept out of careerBuddyScript.js (data-only, no
// React/asset imports) and merged onto the script's plain
// {id,title,description} modeCards here at render time. The section-
// picker's 6 card ids match CAREER_BUDDY_STAGES ids exactly, so they reuse
// the exact same Icon components as those stages' own panel rows.
const MODE_CARD_ICONS = {
  games: PersonalityGamesIcon,
  mcq: PersonalityMcqIcon,
  'open-chat': PersonalityOpenChatIcon,
  skills: PanelSkillsIcon,
  'work-experience': PanelWorkExperienceIcon,
  'project-portfolio': PanelPortfolioIcon,
  certifications: PanelCertificationsIcon,
  'talent-pitch': PanelMicrophoneIcon,
  'desired-career': PanelCareerOptionsIcon,
  // Recruiter Post a Job mode cards (Figma 5132:69556 / 69569 / 69583)
  'file-upload': JobFileUploadIcon,
  'conversation-ai': JobConversationIcon,
  'manual-creation': JobManualCreationIcon,
};

// Nodes that render mode-card grids — Switch Modes returns here.
const MODE_LISTING_NODE_IDS = new Set([
  'personality-mode-picker',
  'section-picker-prompt',
  'section-picker-from-guidance',
  'post-a-job-options',
]);

// Per-stage metadata for the real async save round-trip (handleConfirmStage
// below) — generalises what was previously hardcoded to
// 'educational-background' only. Each entry:
//   autoMessageText  — the [Auto] chat bubble text on save success
//   toastLabel       — body of the "Success, {toastLabel}" toast
//   nextNodeId       — script node to transition into after success (the
//                      next stage's transition prompt), or null to stay put
const STAGE_SAVE_META = {
  'personal-info': {
    autoMessageText: 'Personal Info confirmed ✅',
    toastLabel: 'Personal info saved',
    nextNodeId: null,
  },
  'educational-background': {
    autoMessageText: 'Educational background confirmed ✅',
    toastLabel: 'Educational background saved',
    nextNodeId: 'interests-prompt',
  },
  'personal-interests': {
    autoMessageText: 'Personal Area of Interest confirmed ✅',
    toastLabel: 'Personal area of interest saved',
    nextNodeId: 'personality-prompt',
  },
  // nextNodeId now resolved — Figma 5132:64061 gives the real hand-off
  // ("Okay that's great. We've covered a lot...") that this was previously
  // left disconnected pending.
  personality: {
    autoMessageText: 'Personality confirmed ✅',
    toastLabel: 'Personality saved',
    nextNodeId: 'post-personality-prompt',
  },
  skills: {
    autoMessageText: 'Skills confirmed ✅',
    toastLabel: 'Skills saved',
    nextNodeId: null,
  },
  // nextNodeId stays null — the section-picker's other 5 cards are all
  // stubs (no built flow to hand off into), and picking a DIFFERENT card
  // after confirming Work Experience would need its own real Q&A, not a
  // fabricated one.
  'work-experience': {
    autoMessageText: 'Work Experience confirmed ✅',
    toastLabel: 'Work experience saved',
    nextNodeId: null,
  },
  // nextNodeId for the return-from-guidance path is set dynamically via
  // guidanceResumeNodeIdRef (section-picker-from-guidance). Continue-
  // exploring stays on exposure-confirm-continue (chips already showing).
  'desired-career': {
    autoMessageText: 'Career Options confirmed ✅',
    toastLabel: 'Career options saved',
    nextNodeId: null,
  },
};

// Milestone-share labels — feeds MilestoneShareModal's `stageLabel` prop
// after a talent stage is confirmed (see handleConfirmStage). Only
// Personality's wording is `✅ VERIFIED` (Figma 7025:89865 says "Personality
// Assessment" specifically, not just "Personality"); every other label here
// is `⚠️ ASSUMPTION` — Figma never designed a milestone screen for these
// stages, so these follow the one real example's naming style. Recruiter
// and parent-on-behalf-of-ward stages are deliberately excluded — sharing a
// ward's or a company's milestone into the TALENT community feed under the
// signed-in persona's name doesn't match what this feature is for.
const STAGE_MILESTONE_LABELS = {
  'personal-info': 'Personal Info',
  'educational-background': 'Educational Background',
  'personal-interests': 'Personal Area of Interest',
  personality: 'Personality Assessment',
  skills: 'Skills Assessment',
  'work-experience': 'Work Experience',
  'desired-career': 'Career Options',
};

// Overwrite the KYB/KYC Status field with session-time verification state
// so RecruiterPanel renders "Verified" / green once the user uploads a doc.
const buildCompanyInfoFields = (kybVerified) =>
  COMPANY_INFO_FIELDS.map((field) =>
    field.label === 'KYB/KYC Status'
      ? {
          ...field,
          value: kybVerified ? 'Verified' : 'Not verified',
          verified: Boolean(kybVerified),
        }
      : field
  );

// Live recruiter: the Company Info panel rows from GET /recruiter/company plus what the
// recruiter just said in chat (draft), never the Figma demo company.
const companyPanelFields = (view, draft = {}) => {
  const c = { ...(view?.company || {}), ...draft };
  const socials = { ...(view?.company?.socials || {}), ...(draft.socials || {}) };
  const links = [
    c.website,
    socials.linkedin,
    socials.facebook,
    socials.instagram,
    socials.x,
  ].filter(Boolean);
  const kyb = view?.kyb || {};
  return [
    { label: 'Name', value: c.name || '—', readOnly: true },
    { label: 'Bio', value: c.bio || 'Not added yet', kind: 'bio' },
    { label: 'Industry', value: c.industry || '—' },
    { label: 'Company size', value: c.size ? `${c.size} employees` : '—' },
    {
      label: 'Address',
      value: c.address || [c.district, c.region].filter(Boolean).join(', ') || '—',
    },
    { label: 'Culture & Values', value: (c.culture || []).join(', ') || 'Not added yet' },
    { label: 'Website & social links', value: links.join(' · ') || 'Not added yet' },
    {
      label: 'KYB/KYC Status',
      value: kyb.label || 'Not verified',
      verified: Boolean(kyb.verified),
      readOnly: true,
    },
  ];
};

// Values the recruiter changed in the panel (Modify) before Confirm. Rows that still show
// what the backend sent, or a placeholder, are left out so nothing derived gets saved.
const COMPANY_PLACEHOLDERS = ['Not added yet', '—', ''];
const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'];
const companyEditsFromPanel = (view, fields) => {
  if (!Array.isArray(fields)) return {};
  const base = companyPanelFields(view);
  const changed = (label) => {
    const now = fields.find((f) => f.label === label)?.value;
    const before = base.find((f) => f.label === label)?.value;
    const text = typeof now === 'string' ? now.trim() : '';
    return text !== String(before ?? '').trim() && !COMPANY_PLACEHOLDERS.includes(text)
      ? text
      : null;
  };
  const out = {};
  const bio = changed('Bio');
  if (bio) out.bio = bio;
  const industry = changed('Industry');
  if (industry) out.industry = industry.slice(0, 80);
  const size = (changed('Company size') || '').replace(/[–—]/g, '-').replace(/\s*employees?$/i, '');
  if (COMPANY_SIZES.includes(size)) out.size = size;
  const address = changed('Address');
  if (address) out.address = address;
  const culture = changed('Culture & Values');
  if (culture) out.culture = listFromText(culture);
  const links = changed('Website & social links');
  if (links) {
    const { website, socials } = socialsFromText(links);
    if (website) out.website = website;
    if (Object.values(socials).some(Boolean)) out.socials = socials;
  }
  return out;
};

// Chat answers that fill the live company draft: node the answer leads into → fields.
const COMPANY_ANSWER_FIELDS = {
  'company-bio-rewrite': (t) => ({ bio: t }),
  'company-culture-capture': (t) => ({ culture: listFromText(t) }),
  'company-location-capture': (t) => ({ address: t }),
  'company-complete': (t) => socialsFromText(t),
};

// Script node-id prefix → stage id, so `submit()` can flip a stage's panel
// row to 'in-progress' the moment its Q&A begins, regardless of which
// stage it is (see the in-progress transition comment at its usage below).
// Personality has two possible prefixes since it can be answered via either
// Open Chat or MCQ mode.
const STAGE_QA_NODE_PREFIX = {
  'edu-q': 'educational-background',
  'interests-q': 'personal-interests',
  // Parent Guide ward — Elliot's Educational Background / Interests Q&A.
  'parent-guide-edu': 'educational-background',
  'parent-interests-q': 'personal-interests',
  'parent-interests-confirm': 'personal-interests',
  'open-chat-q': 'personality',
  'mcq-q': 'personality',
  // Games mode has no Q&A nodes (the actual game is a separate React
  // component, not more script nodes) — 'games-intro' is the exact node
  // id `submit()` transitions to when the user picks the "Games" mode
  // card, so it works as a one-off "prefix" (a full match still satisfies
  // `nextId.startsWith(prefix)`).
  'games-intro': 'personality',
  'work-q': 'work-experience',
  'exposure-q': 'desired-career',
  // Confirm hand-off nodes also mark Career Options in-progress if the
  // user somehow lands here without walking exposure-q* (defensive).
  'exposure-confirm': 'desired-career',
};

// First-time welcome hero — Figma 5132:45003 ("Frame 13"): headline block
// (5132:45004/45005/45006) then a 28px gap then the Career Buddy intro card
// (5132:45007), card centred and 450px wide. Re-extracted 2026-07-24 via
// get_design_context — supersedes the earlier screenshot-only pass (wrong
// font sizes throughout, whole headline forced to display-serif instead of
// only "Ghana Talent AI", card was bg-white/shadow instead of the flat
// #f8f8f4 + border card Figma actually shows, avatar was a 36px placeholder
// icon instead of the real 80px CareerBuddyAvatar).
// Extracted 2026-08-10 to src/components/sections/profileFilling/CareerBuddyHero.jsx
// so the recruiter flow can render the identical hero with its own copy.
const FirstTimeHero = ({
  hero,
  playful = false,
  sansHeading = false,
  brandHeading = false,
  lowered = false,
}) => (
  <CareerBuddyHero
    hero={hero}
    playful={playful}
    sansHeading={sansHeading}
    brandHeading={brandHeading}
    lowered={lowered}
  />
);

const ReturningHero = ({ name }) => (
  <div className="flex flex-col items-center text-center px-10 pt-[clamp(3rem,8vh,5rem)] pb-4 gap-[14px] shrink-0 max-lg:min-h-0 max-lg:shrink max-lg:max-h-[34%] max-lg:overflow-y-auto max-lg:px-4 max-lg:pt-2 max-lg:pb-1 max-lg:gap-1">
    {/* Figma 5146:75802 — mixed styles: green Instrument Serif question, SF Pro Medium name */}
    <h1 className="text-center leading-[1.3] tracking-[0.1px] text-[clamp(1.5rem,2.5vw,2rem)] max-lg:text-[18px]">
      <span className="font-display font-normal text-brand-green">
        {RETURNING_HERO.headlineQuestion.replace(/\?$/, '')}
      </span>
      <span className="font-display font-normal text-[#404040]">?</span>{' '}
      <span className="font-sans font-medium text-[#404040]">{name}</span>
    </h1>
    <p className="font-sans font-normal text-content-secondary max-w-[40rem] text-[clamp(0.9375rem,1.4vw,1.125rem)] max-lg:text-[13px]">
      {RETURNING_HERO.subtitle}
    </p>
  </div>
);

// Playful display face (Bricolage Grotesque) is not in index.html (lead request) — load it
// once, only while a talent Playful screen is up. Falls back to the rounded body stack.
const PLAYFUL_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600&family=Instrument+Sans:wght@400;500;600;700&display=swap';
const ensurePlayfulFont = () => {
  if (document.querySelector('link[data-pf-font]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = PLAYFUL_FONT_HREF;
  link.setAttribute('data-pf-font', '');
  document.head.appendChild(link);
  log('playful font link added');
};

// Doodle stars on the chat pane (Figma 7878:85732-85734). Centre-point percentages of the
// 1112x893 pane + translate(-50%,-50%), like the other pane decor, so they stay proportional.
// Gentle twinkle is motion-safe only; decorative (aria-hidden).
const PLAYFUL_STARS = [
  {
    src: pfSparkleGoldLg,
    left: '43.87%',
    top: '2.41%',
    size: 34.35,
    rotate: '-rotate-12',
    delay: '0s',
  },
  {
    src: pfSparkleGreenSm,
    left: '46.73%',
    top: '6.06%',
    size: 22.35,
    rotate: 'rotate-8',
    delay: '0.9s',
  },
  {
    src: pfSparkleGoldSm,
    left: '3.25%',
    top: '77.6%',
    size: 26.35,
    rotate: '-rotate-6',
    delay: '1.7s',
  },
];

const PlayfulStars = () => (
  <>
    {PLAYFUL_STARS.map((star) => (
      <span
        key={star.src}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 hidden playful:block"
        style={{
          left: star.left,
          top: star.top,
          width: star.size,
          height: star.size,
          transform: 'translate(-50%,-50%)',
        }}
      >
        <img
          src={star.src}
          alt=""
          draggable={false}
          className={`size-full ${star.rotate} motion-safe:animate-[pf-twinkle_3.4s_ease-in-out_infinite]`}
          style={{ animationDelay: star.delay }}
        />
      </span>
    ))}
  </>
);

/*
 * `live` (2026-10-18): a logged-in talent gets the REAL Career Buddy (V2 turn
 * controller, useCareerBuddyLive) inside this screen's Focused / Playful
 * design. Only the data changes: chat, profile panel, stage trail, hero,
 * history, voice, toasts and Save & Exit come from the hook; the page chrome,
 * Playful decoration and "Pick your vibe" stay as designed. Without `live`
 * (recruiter, parent, DemoNavigator, logged out) the scripted demo runs as before.
 */
const CareerBuddySection = ({ live: liveMode = false, recruiterLive = false }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { role } = useCareerBuddyRole();
  // recruiterLive (2026-10-25): a signed-in recruiter, whatever the demo role switch says.
  const isRecruiter = role === 'recruiter' || recruiterLive;
  const isParent = role === 'parent';
  // The scripted (signed-out) recruiter screens, drawn in Figma 7958:160771 "Recruiter - AI Chat". The signed-in recruiter keeps the real data.
  const recruiterFrames = isRecruiter && !recruiterLive;
  // Figma draws these screens in SF Pro Rounded: the bundled face (styles/parent.css) while they are mounted.
  useScopedRoundedFont('data-recruiter-ui', recruiterFrames);
  useScopedRoundedFont('data-parent-ui', isParent);
  // The parent frames (Figma 7958:183942 …) draw the same shell as the scripted recruiter ones: 616px panel, muted trail, grouped chips.
  const framedShell = recruiterFrames || isParent;
  const setupChips = isParent ? PARENT_SETUP_CHIPS : RECRUITER_SETUP_CHIPS;
  // Playful appearance is talent-only; `playful` also needs the stored choice to be Playful.
  const { uiStyle, vibeChosen } = useUiStyle();
  const isTalent = !isRecruiter && !isParent;
  const playful = isTalent && uiStyle === 'playful';
  // ?cb= query param lets DemoNavigator jump into mid-flow recruiter/parent states.
  const demoHint = searchParams.get('cb') || 'welcome';

  const [nodeId, setNodeId] = useState('welcome');
  // The welcome step: its first chips sit under the bubble, the rest above the composer.
  const onSetupNode =
    framedShell && (nodeId === 'welcome' || (isParent && nodeId === 'welcome-uninitiated'));
  const [messages, setMessages] = useState(() => CAREER_BUDDY_NODES.welcome.seedMessages());
  const [stages, setStages] = useState(CAREER_BUDDY_STAGES);
  const [trailStageIndex, setTrailStageIndex] = useState(0);
  const [expandedPanelId, setExpandedPanelId] = useState(null);
  // Below lg only one pane is visible: the chat or the profile panel
  // (segmented "Chat | Profile" switch). >= lg shows both side by side.
  const [mobilePane, setMobilePane] = useState('chat');
  // Profile panel id the user has already seen while on the Profile pane —
  // drives the "new" dot on the Profile tab when the chat opens a section.
  const [seenPanelId, setSeenPanelId] = useState(null);
  const shellRef = useRef(null);
  // 21 Oct 2026 chat screens by URL (?chat=history, thinking, settings ...) on the scripted talent chat - see buddyDemoFrames.js.
  const demoFrame = !liveMode && isTalent ? buddyDemoFrame(searchParams.get('chat')) : null;
  // Demo frames: Stop / Continue / Try again move between the reply-in-progress frames (the URL is the state).
  const goDemoFrame = (name) => {
    log('branch', { demoFrame: name });
    setSearchParams((p) => {
      const next = new URLSearchParams(p);
      next.set('chat', name);
      return next;
    });
  };
  const demoReplying = ['working', 'writing', 'slow'].includes(demoFrame?.thinking);
  const [historyOpen, setHistoryOpen] = useState(Boolean(demoFrame?.historyOpen));
  const [settingsOpen, setSettingsOpen] = useState(Boolean(demoFrame?.settingsOpen));
  const [demoChats, setDemoChats] = useState(() => (demoFrame?.emptyHistory ? [] : FIGMA_CHATS));
  const [freshStart, setFreshStart] = useState(Boolean(demoFrame?.fresh));
  const [savedToastOpen, setSavedToastOpen] = useState(Boolean(demoFrame?.savedToast));
  // Buddy settings (Figma CS-01) are kept in this browser.
  const [buddySettings, setBuddySettings] = useState(() => {
    try {
      return {
        ...DEFAULT_BUDDY_SETTINGS,
        ...JSON.parse(window.localStorage.getItem('careerBuddy.settings') || '{}'),
      };
    } catch {
      return DEFAULT_BUDDY_SETTINGS;
    }
  });
  const updateBuddySettings = (patch) =>
    setBuddySettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem('careerBuddy.settings', JSON.stringify(next));
      } catch {
        /* private mode - the settings just do not persist */
      }
      return next;
    });
  const [toast, setToast] = useState(null);
  // The file chip shown above the composer while a recruiter upload is in progress (the uploading frames, Figma 7958:163808 / 7958:170187).
  const [uploadingFile, setUploadingFile] = useState(null);
  // The transcript frames show the long job conversation from its first line (Figma 7958:168475): the thread starts scrolled to the top.
  const [threadAtTop, setThreadAtTop] = useState(false);
  // The scrolled company-edit frame keeps the thread 170px above its last line (Figma 7958:162080).
  const [threadScrollUp, setThreadScrollUp] = useState(0);
  // Parent panel: My Profile vs Elliot's Profile (Figma 5132:77628).
  const [parentProfileTab, setParentProfileTab] = useState('mine');
  // Stage id currently mid-save (drives the Confirm button's spinner + a
  // simulated async round-trip) — see handleConfirmStage below.
  const [confirmingStageId, setConfirmingStageId] = useState(null);
  // Which stages have already had one Confirm attempt — the FIRST attempt
  // always simulates a flaky-network failure (Figma 5132:46267 "Error, No
  // internet connection"), the retry always succeeds. Demonstrates the
  // error+retry path deterministically without a real backend.
  const [retriedStages, setRetriedStages] = useState({});
  const [gameStoreOpen, setGameStoreOpen] = useState(false);
  const [playingEscapeRoom, setPlayingEscapeRoom] = useState(false);
  // Voice flow — Figma 5146:75750 / 75913 / 76230 / 76424
  const [voiceCallOpen, setVoiceCallOpen] = useState(Boolean(demoFrame?.voice?.scene));
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [voiceId, setVoiceId] = useState(DEFAULT_VOICE_ID);
  const [startDictation, setStartDictation] = useState(false);
  // Live talent conversation (inert unless liveMode).
  const L = useCareerBuddyLive({
    enabled: liveMode,
    voiceCallOpen,
    voiceId,
    readAloud: buddySettings.readAloud,
    onShowProfile: () => setMobilePane('profile'),
  });
  // Live recruiter agent inside this screen (pipeline, candidates, interviews); the scripted
  // Company / Job post / KYB flows stay as they are.
  // Buddy can open the screen's own guided flows (today: Post a Job). Bound once submit exists.
  const recruiterHandoffRef = useRef(null);
  const RB = useRecruiterBuddyLive({
    enabled: recruiterLive,
    setMessages,
    onHandoff: (flow) => recruiterHandoffRef.current?.(flow),
  });
  // Live job post: posting state for the Confirm modal (recruiterLive only).
  const [jobPostBusy, setJobPostBusy] = useState(false);
  const [jobPostError, setJobPostError] = useState('');
  // Live captions (Figma 9149:83053): saved voice turns (Edit, Play again, Did you mean...) and the "saved as text" toast.
  const voiceTurns = useVoiceTurns({
    voiceId,
    onResend: demoFrame?.voice
      ? undefined
      : (text) => (liveMode ? L.handleSend(text) : submit(text)),
    demo: demoFrame?.voice,
  });
  // Milestone-share — Figma 7025:89274, opened from handleConfirmStage on
  // any talent stage in STAGE_MILESTONE_LABELS. Null when closed; the
  // stage id when open, so MilestoneShareModal knows which label to show.
  const [milestoneStageId, setMilestoneStageId] = useState(null);
  // Opt-out flow — Figma 5146:74705 / 75029 / 75353 (Save & Exit)
  const [optOutOpen, setOptOutOpen] = useState(false);
  const [optOutStep, setOptOutStep] = useState('journey');
  // 2026-10-25: the gold "Change input mode" button on the live screen opens the same picker as the
  // profile stage pages (Figma J-03): fill it in myself / chat with Career Buddy / upload my CV.
  const [modePickerOpen, setModePickerOpen] = useState(false);
  const liveJourney = useLiveJourney();
  // Under-18 starters on the new-chat screen (JHS: school and subjects; SHS: internships).
  const ageBand = liveJourney?.jhs ? 'jhs' : liveJourney?.isMinor ? 'minor' : null;
  // Last mode-cards listing visited — Switch Modes / "Choose different mode"
  const [modeListingNodeId, setModeListingNodeId] = useState(null);
  const [jobPostFormOpen, setJobPostFormOpen] = useState(false);
  const [confirmJobPostOpen, setConfirmJobPostOpen] = useState(false);
  // Shared draft for Manual / Conversation AI / File Upload → form / Jobs panel.
  const [jobPostDraft, setJobPostDraft] = useState(emptyJobPostForm);
  // Header copy for JobPostFormModal: manual | upload | conversation
  const [jobPostFormMode, setJobPostFormMode] = useState('manual');
  // Bump only when clearing the draft (dismiss / success / fresh Fill Form).
  // Confirm step closes the form UI but must NOT clear the draft.
  const [jobPostFormResetKey, setJobPostFormResetKey] = useState(0);
  // Parent: ward account initiated? Demo + create flow (Figma 5132:80134).
  const [wardAccountReady, setWardAccountReady] = useState(true);
  // Landing (initialized) shows demo ward %; new create stays empty-not-started.
  const [wardHasDemoProgress, setWardHasDemoProgress] = useState(true);
  const [wardSetupOpen, setWardSetupOpen] = useState(false);
  const [wardSetupStep, setWardSetupStep] = useState('details');
  const [wardSetupResetKey, setWardSetupResetKey] = useState(0);
  // Tracks whether the recruiter has uploaded a KYB doc this session — used
  // to update the KYB/KYC Status field in RecruiterPanel's view-details.
  const [kybVerified, setKybVerified] = useState(false);
  // Live recruiter: GTH staff can switch KYB off (kyb.required false, ADR-05): then the chat never offers the KYB upload.
  const [kybRequired, setKybRequired] = useState(true);
  // Live recruiter: the real company profile (GET /recruiter/company) and the chat's answers.
  const [companyLive, setCompanyLive] = useState(null);
  const [companyDraft, setCompanyDraft] = useState({});
  useEffect(() => {
    if (!recruiterLive) return undefined;
    let cancelled = false;
    fetchCompany()
      .then((view) => {
        if (cancelled || !view) return;
        setCompanyLive(view);
        setKybVerified(Boolean(view.kyb?.verified));
        const kybOff = view.kyb?.required === false && !view.kyb?.verified;
        setKybRequired(!kybOff);
        setStages((prev) =>
          prev
            .filter((stage) => !(kybOff && stage.id === 'kyb'))
            .map((stage) => {
              if (stage.id === 'company-info') {
                return {
                  ...stage,
                  status:
                    view.completion >= 100
                      ? 'done'
                      : view.completion > 0
                        ? 'in-progress'
                        : 'not-started',
                  completionPct: view.completion || 0,
                  fields: companyPanelFields(view),
                };
              }
              if (stage.id === 'kyb') {
                if (view.kyb?.verified) return { ...stage, status: 'done', completionPct: 100 };
                if (view.kyb?.state === 'in_review' || view.kyb?.status === 'kyb_submitted')
                  return { ...stage, status: 'in-progress', completionPct: 60 };
              }
              return stage;
            })
        );
      })
      .catch((err) => log.error('company load failed', err?.response?.status || err?.message));
    return () => {
      cancelled = true;
    };
  }, [recruiterLive]);
  // After Career Options Confirm: 'section-picker-from-guidance' when the
  // user chose return-to-profile; null when they chose continue-exploring
  // (stay on exposure-confirm-continue so the next-area chips remain).
  // Ref (not state) so the simulated-save setTimeout always reads the
  // value set at wrap-up choice time, not a stale render closure.
  const guidanceResumeNodeIdRef = useRef(null);

  // Keyboard-aware shell height (< lg): `dvh` tracks the URL bar but not the
  // on-screen keyboard, so mirror the visual viewport into a CSS var the shell
  // uses for its height. The composer then stays pinned above the keyboard.
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const el = shellRef.current;
    if (!vv || !el) return undefined;
    const apply = () => {
      el.style.setProperty('--cb-vvh', `${Math.round(vv.height)}px`);
      if (vv.offsetTop > 0) window.scrollTo(0, 0);
      log('visualViewport', { height: Math.round(vv.height), offsetTop: vv.offsetTop });
    };
    apply();
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    return () => {
      vv.removeEventListener('resize', apply);
      vv.removeEventListener('scroll', apply);
    };
  }, []);
  useEffect(() => {
    log('playful', { isTalent, uiStyle, vibeChosen });
    if (playful) ensurePlayfulFont();
  }, [playful, isTalent, uiStyle, vibeChosen]);
  // Parent My/Ward tab swap replaces `stages` — keep the live ward snapshot
  // here so resume-filled Modify/Confirm data survives tab flips.
  const parentWardStagesRef = useRef(null);

  log('mount', { nodeId, stageCount: stages.length, role });

  // Recruiter stages with the RecruiterCompanyInfoIcon baked in — Icon
  // components can't live in the data-only script, merged here like MODE_CARD_ICONS.
  const recruiterStagesWithIcons = useMemo(
    () =>
      RECRUITER_BUDDY_STAGES.map((stage) => {
        if (stage.id === 'company-info')
          return {
            ...stage,
            Icon: RecruiterCompanyInfoIcon,
            // The recruiter frames (Figma 7958:160771) draw "Completion: 80%" on the idle panel and through the whole company Q&A.
            completionPct: recruiterFrames
              ? RECRUITER_IDLE_COMPANY_COMPLETION_PCT
              : stage.completionPct,
          };
        if (stage.id === 'jobs') return { ...stage, Icon: PanelWorkExperienceIcon };
        return stage;
      }),
    [recruiterFrames]
  );

  const parentMyStagesWithIcons = useMemo(() => withParentStageIcons(PARENT_MY_PROFILE_STAGES), []);
  const parentWardStagesWithIcons = useMemo(
    () => withParentStageIcons(PARENT_WARD_PROFILE_STAGES),
    []
  );
  const parentEmptyWardStagesWithIcons = useMemo(
    () => withParentStageIcons(PARENT_EMPTY_WARD_STAGES),
    []
  );
  const parentGuideStartStagesWithIcons = useMemo(
    () => withParentStageIcons(PARENT_GUIDE_START_STAGES),
    []
  );

  const wardPanelStages =
    wardAccountReady && wardHasDemoProgress
      ? parentWardStagesWithIcons
      : parentEmptyWardStagesWithIcons;

  // Script + trail selection — single source of truth for role.
  // Parent welcome/guide/resume live in PARENT_BUDDY_NODES; "Build my own"
  // continues through talent CAREER_BUDDY_NODES (edu → interests → …). Parent
  // keys override talent where both define the same id (welcome / FAQ).
  const scriptNodes = isRecruiter
    ? RECRUITER_BUDDY_NODES
    : isParent
      ? { ...CAREER_BUDDY_NODES, ...PARENT_BUDDY_NODES }
      : CAREER_BUDDY_NODES;
  const trailStages = isRecruiter
    ? // Figma 7958:160771 draws the talent trail (Avatar … Pitch) on every recruiter screen; the signed-in recruiter keeps the recruiter steps.
      recruiterFrames
      ? CAREER_BUDDY_STAGES
      : RECRUITER_BUDDY_STAGES
    : isParent
      ? // Figma (7958:183942): the parent's stage trail starts with the done "Avatar" step, like the talent's.
        [CAREER_BUDDY_STAGES[0], ...parentMyStagesWithIcons]
      : CAREER_BUDDY_STAGES;
  const firstTimeHero = isRecruiter
    ? RECRUITER_FIRST_TIME_HERO
    : isParent
      ? PARENT_FIRST_TIME_HERO
      : FIRST_TIME_HERO;
  // Live recruiter: the signed-in user's name, not the demo persona.
  const liveRecruiterName = recruiterLive ? currentUserLabel().name : null;
  const personaName = isRecruiter
    ? liveRecruiterName || RECRUITER_NAME
    : isParent
      ? PARENT_PERSONA_LABEL
      : TALENT_NAME;
  // Which trail steps the recruiter frames draw as done: Avatar alone, or Avatar + Personal Info + Education (varies per frame, see recruiterBuddyScript).
  const recruiterTrailStatuses = Object.fromEntries(
    CAREER_BUDDY_STAGES.slice(0, recruiterTrailDoneCount(demoHint)).map((stage) => [
      stage.id,
      'completed',
    ])
  );
  const withLiveName = (list) =>
    liveRecruiterName
      ? list.map((m) =>
          m.personaLabel === RECRUITER_NAME ? { ...m, personaLabel: liveRecruiterName } : m
        )
      : list;
  // Live recruiter: the history drawer lists the recruiter's real conversations with Buddy.
  const RH = useRecruiterChatHistory({ enabled: recruiterLive, personaLabel: personaName });
  useEffect(() => {
    if (recruiterLive && historyOpen) RH.reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recruiterLive, historyOpen]);
  // A recruiter who has talked to Buddy before opens on the returning view (with History),
  // not the first-visit welcome.
  useEffect(() => {
    if (!recruiterLive || RH.loading || RH.chats.length === 0) return;
    if (nodeId === 'welcome' && !messages.some((m) => m.sender === 'user')) {
      log('branch', { recruiterReturning: RH.chats.length });
      setNodeId('returning-prompt');
      setMessages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recruiterLive, RH.loading, RH.chats.length]);

  const selectParentProfileTab = (tabId) => {
    log('branch', { parentProfileTab: tabId, wardAccountReady });
    setParentProfileTab(tabId);
    if (tabId === 'mine') {
      // Snapshot current ward stages before leaving (preserves resume fill / edits).
      if (parentProfileTab === 'ward') {
        parentWardStagesRef.current = stages;
      }
      setStages(parentMyStagesWithIcons);
    } else {
      setStages(parentWardStagesRef.current ?? wardPanelStages);
    }
    setExpandedPanelId(null);
  };

  /** Parent resume → Elliot panel (awaiting-review so Modify/Confirm work like talent). */
  const applyWardResumeFill = () => {
    log('branch', { fillWardFromResume: true });
    setWardAccountReady(true);
    setWardHasDemoProgress(false);
    setParentProfileTab('ward');
    const next = parentEmptyWardStagesWithIcons.map((stage) => {
      if (stage.id === 'personal-info') {
        return {
          ...stage,
          status: 'awaiting-review',
          completionPct: 80,
          fields: PERSONAL_INFO_PREVIEW_FIELDS.map((f) => ({ ...f })),
        };
      }
      if (stage.id === 'educational-background') {
        return {
          ...stage,
          status: 'awaiting-review',
          completionPct: 100,
          fields: EDUCATIONAL_BACKGROUND_FIELDS.map((f) => ({ ...f })),
        };
      }
      if (stage.id === 'personal-interests') {
        return {
          ...stage,
          status: 'awaiting-review',
          completionPct: 40,
          fields: PERSONAL_INTERESTS_PREVIEW_FIELDS.map((f) => ({ ...f })),
        };
      }
      if (stage.id === 'skills') {
        return {
          ...stage,
          status: 'awaiting-review',
          completionPct: 48,
          fields: WARD_RESUME_SKILLS_FIELDS.map((f) => ({ ...f })),
        };
      }
      if (stage.id === 'work-experience') {
        return {
          ...stage,
          status: 'awaiting-review',
          completionPct: 60,
          entries: WORK_EXPERIENCE_ENTRIES.map((entry) => ({
            ...entry,
            fields: entry.fields ? entry.fields.map((f) => ({ ...f })) : null,
          })),
        };
      }
      return stage;
    });
    parentWardStagesRef.current = next;
    setStages(next);
    setExpandedPanelId('personal-info');
  };

  /**
   * Parent Guide ward start — Elliot tab + Personal Info done, Educational
   * Background not-started (Figma 5132:78578 NOT STARTED).
   */
  const applyWardGuideStart = (guideSeed = 'start') => {
    log('branch', { startWardGuide: true, guideSeed });
    setWardAccountReady(true);
    setWardHasDemoProgress(false);
    setParentProfileTab('ward');
    let next = parentGuideStartStagesWithIcons.map((stage) => ({ ...stage }));
    if (guideSeed === 'progress') {
      next = next.map((stage) =>
        stage.id === 'educational-background'
          ? { ...stage, status: 'in-progress', completionPct: 40 }
          : stage
      );
    }
    if (guideSeed === 'done') {
      next = next.map((stage) =>
        stage.id === 'educational-background'
          ? { ...stage, status: 'done', completionPct: 100 }
          : stage
      );
    }
    if (guideSeed === 'review') {
      next = next.map((stage) =>
        stage.id === 'educational-background'
          ? {
              ...stage,
              status: 'awaiting-review',
              completionPct: 100,
              fields: PARENT_WARD_EDU_FIELDS.map((f) => ({ ...f })),
            }
          : stage
      );
    }
    parentWardStagesRef.current = next;
    setStages(next);
    setExpandedPanelId(guideSeed === 'review' ? 'educational-background' : null);
  };

  /**
   * Parent Build-own — My Profile tab; talent-style stage baseline.
   * optional seed marks Educational Background in-progress / awaiting-review.
   */
  const applyOwnProfileStart = (ownSeed = 'start') => {
    log('branch', { startOwnProfile: true, ownSeed });
    setParentProfileTab('mine');
    let next = parentMyStagesWithIcons.map((stage) => ({ ...stage }));
    if (ownSeed === 'progress') {
      next = next.map((stage) =>
        stage.id === 'educational-background'
          ? { ...stage, status: 'in-progress', completionPct: 40 }
          : stage
      );
    }
    if (ownSeed === 'review') {
      next = next.map((stage) =>
        stage.id === 'educational-background'
          ? {
              ...stage,
              status: 'awaiting-review',
              completionPct: 100,
              fields: EDUCATIONAL_BACKGROUND_FIELDS.map((f) => ({ ...f })),
            }
          : stage
      );
    }
    setStages(next);
    setExpandedPanelId(ownSeed === 'review' ? 'educational-background' : null);
  };

  // Reset conversation + panel state whenever role or DemoNavigator hint changes.
  useEffect(() => {
    if (isRecruiter) {
      const { nodeId: seedId, messages: seedMsgs } = seedRecruiterJump(demoHint);
      setNodeId(seedId);
      // Once a chip has been chosen the recruiter frames show a fresh thread, without the welcome bubble.
      setMessages(
        recruiterFrames && seedId !== 'welcome'
          ? seedMsgs.filter((m) => !m.isWelcomeIntro)
          : seedMsgs
      );
      setTrailStageIndex(0);
      setConfirmingStageId(null);
      setRetriedStages({});
      guidanceResumeNodeIdRef.current = null;

      // Base recruiter stages (no KYB yet for most hints)
      let nextStages = recruiterStagesWithIcons;

      if (
        demoHint === 'company-review' ||
        demoHint === 'company-edit' ||
        demoHint === 'company-edit-continued' ||
        demoHint === 'company-edit-scrolled'
      ) {
        // Figma company-review frames show KYB already Verified on the panel.
        setKybVerified(true);
        nextStages = recruiterStagesWithIcons.map((stage) => {
          if (stage.id === 'kyb') return { ...stage, status: 'done', completionPct: 100 };
          if (stage.id === 'company-info') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 100,
              fields: buildCompanyInfoFields(true),
            };
          }
          return stage;
        });
        setExpandedPanelId('company-info');
      } else if (demoHint === 'company-confirmed') {
        setKybVerified(true);
        nextStages = recruiterStagesWithIcons.map((stage) => {
          if (stage.id === 'kyb') return { ...stage, status: 'done', completionPct: 100 };
          if (stage.id === 'company-info') {
            return {
              ...stage,
              status: 'done',
              completionPct: 100,
              fields: buildCompanyInfoFields(true),
            };
          }
          return stage;
        });
        setExpandedPanelId(null);
      } else if (demoHint === 'kyb-verified') {
        nextStages = recruiterStagesWithIcons.map((stage) => {
          if (stage.id === 'kyb') return { ...stage, status: 'done', completionPct: 100 };
          if (stage.id === 'company-info')
            return { ...stage, fields: buildCompanyInfoFields(true) };
          return stage;
        });
        setKybVerified(true);
        setExpandedPanelId(null);
      } else {
        setKybVerified(false);
        setExpandedPanelId(null);
      }

      setStages(nextStages);
      setUploadingFile(recruiterFrames ? (RECRUITER_UPLOADING_FILES[demoHint] ?? null) : null);
      setThreadScrollUp(recruiterFrames && demoHint === 'company-edit-scrolled' ? 170 : 0);
      setThreadAtTop(
        recruiterFrames &&
          (demoHint === 'post-job-chat-transcript' || demoHint === 'post-job-chat-fallback')
      );
      // Welcome toast only on landing — mid-flow demo jumps skip it.
      if (demoHint === 'welcome') {
        setToast({
          id: `recruiter-welcome-${Date.now()}`,
          variant: 'welcome',
          title: CAREER_BUDDY_WELCOME_TOAST.title,
          body: CAREER_BUDDY_WELCOME_TOAST.body,
        });
      } else {
        setToast(null);
      }

      // DemoNavigator Post-a-Job jumps — confirm alone (form not stacked under).
      if (demoHint === 'post-job-form') {
        setJobPostFormMode('manual');
        setJobPostDraft(emptyJobPostForm());
        setJobPostFormResetKey((k) => k + 1);
        setJobPostFormOpen(true);
        setConfirmJobPostOpen(false);
      } else if (demoHint === 'post-job-confirm') {
        setJobPostFormOpen(false);
        setConfirmJobPostOpen(true);
      } else if (demoHint === 'post-job-success') {
        setJobPostFormOpen(false);
        setConfirmJobPostOpen(false);
        setJobPostDraft(emptyJobPostForm());
        setJobPostFormResetKey((k) => k + 1);
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs' ? { ...stage, status: 'done', completionPct: 100 } : stage
          )
        );
        setExpandedPanelId('jobs');
        setToast({
          id: `job-posted-${Date.now()}`,
          variant: 'success',
          title: JOB_POSTED_SUCCESS_TOAST.title,
          body: JOB_POSTED_SUCCESS_TOAST.body,
        });
      } else if (demoHint === 'post-job-chat') {
        setJobPostFormMode('conversation');
        setJobPostDraft(emptyJobPostForm());
        setJobPostFormOpen(false);
        setConfirmJobPostOpen(false);
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs'
              ? {
                  ...stage,
                  status: 'in-progress',
                  completionPct: JOB_PANEL_PROGRESS['job-conv-start'] ?? 12,
                  fields: null,
                }
              : stage
          )
        );
        setExpandedPanelId('jobs');
      } else if (demoHint === 'post-job-upload') {
        setJobPostFormMode('upload');
        setJobPostDraft(emptyJobPostForm());
        setJobPostFormOpen(false);
        setConfirmJobPostOpen(false);
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs'
              ? { ...stage, status: 'in-progress', completionPct: 8, fields: null }
              : stage
          )
        );
        setExpandedPanelId('jobs');
      } else if (RECRUITER_JOB_UPLOAD_DONE_HINTS.includes(demoHint)) {
        const draft = seedJobPostFromUpload();
        setJobPostFormMode('upload');
        setJobPostDraft(draft);
        // Figma: the review modal (7958:170745) or the confirmation (7958:171927) over the chat; the plain chat frame has neither.
        setJobPostFormOpen(demoHint === 'post-job-upload-review');
        setConfirmJobPostOpen(demoHint === 'post-job-upload-confirm');
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs'
              ? {
                  ...stage,
                  status: 'in-progress',
                  completionPct: 92,
                  fields: buildJobsPanelFields(draft),
                }
              : stage
          )
        );
        setExpandedPanelId('jobs');
      } else if (RECRUITER_JOB_CHAT_DONE_HINTS.includes(demoHint)) {
        setJobPostFormMode(demoHint === 'post-job-chat-fallback' ? 'fallback' : 'conversation');
        let draft = emptyJobPostForm();
        const steps = [
          ['job-conv-title', JOB_CONV_TITLE_FALLBACK],
          ['job-conv-location', JOB_CONV_LOCATION_FALLBACK],
          ['job-conv-type', JOB_CONV_TYPE_FALLBACK],
          ['job-conv-resp', JOB_CONV_RESP_FALLBACK],
          ['job-conv-resp-confirm', JOB_CONV_RESP_CONFIRM_FALLBACK],
          ['job-conv-quals', JOB_CONV_QUALS_FALLBACK],
          ['job-conv-quals-confirm', JOB_CONV_QUALS_CONFIRM_FALLBACK],
          ['job-conv-salary', JOB_CONV_SALARY_FALLBACK],
          ['job-conv-benefits', JOB_CONV_BENEFITS_FALLBACK],
          ['job-conv-dates', JOB_CONV_DATES_FALLBACK],
        ];
        for (const [node, answer] of steps) {
          draft = applyJobConvAnswer(draft, node, answer);
        }
        // The fallback form opens blank: the chat could not read the last answer (Figma 7958:168809).
        setJobPostDraft(demoHint === 'post-job-chat-fallback' ? emptyJobPostForm() : draft);
        // Figma 7958:168809 opens the fallback form over the chat, 7958:169471 the confirmation; the transcript frame has neither.
        setJobPostFormOpen(demoHint === 'post-job-chat-fallback');
        setConfirmJobPostOpen(demoHint === 'post-job-chat-confirm');
        const reviewing =
          demoHint === 'post-job-chat-review' || demoHint === 'post-job-chat-confirm';
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs'
              ? {
                  ...stage,
                  status: reviewing ? 'awaiting-review' : 'in-progress',
                  completionPct: 100,
                  fields: buildJobsPanelFields(draft),
                }
              : stage
          )
        );
        setExpandedPanelId('jobs');
      } else {
        setJobPostFormOpen(false);
        setConfirmJobPostOpen(false);
      }
    } else if (isParent) {
      const {
        nodeId: seedId,
        messages: seedMsgs,
        wardReady,
        wardSetupStep: seedSetupStep,
        panelTab: seedPanelTab,
        fillWardFromResume: seedFillWard,
        startWardGuide: seedStartGuide,
        guideSeed,
        startOwnProfile: seedStartOwn,
        ownProfileSeed,
      } = seedParentJump(demoHint);
      setNodeId(seedId);
      setMessages(seedMsgs);
      setWardAccountReady(wardReady);
      setWardHasDemoProgress(
        wardReady &&
          seedSetupStep !== 'success' &&
          !seedFillWard &&
          !seedStartGuide &&
          !seedStartOwn
      );
      setTrailStageIndex(0);
      setExpandedPanelId(null);
      setConfirmingStageId(null);
      setRetriedStages({});
      setKybVerified(false);
      setJobPostFormOpen(false);
      setConfirmJobPostOpen(false);
      setWardSetupResetKey((k) => k + 1);
      guidanceResumeNodeIdRef.current = null;

      if (seedFillWard) {
        // Defer to same fill helper as chip path (sets ward tab + stages).
        setParentProfileTab('ward');
        const filled = parentEmptyWardStagesWithIcons.map((stage) => {
          if (stage.id === 'personal-info') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 80,
              fields: PERSONAL_INFO_PREVIEW_FIELDS.map((f) => ({ ...f })),
            };
          }
          if (stage.id === 'educational-background') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 100,
              fields: EDUCATIONAL_BACKGROUND_FIELDS.map((f) => ({ ...f })),
            };
          }
          if (stage.id === 'personal-interests') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 40,
              fields: PERSONAL_INTERESTS_PREVIEW_FIELDS.map((f) => ({ ...f })),
            };
          }
          if (stage.id === 'skills') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 48,
              fields: WARD_RESUME_SKILLS_FIELDS.map((f) => ({ ...f })),
            };
          }
          if (stage.id === 'work-experience') {
            return {
              ...stage,
              status: 'awaiting-review',
              completionPct: 60,
              entries: WORK_EXPERIENCE_ENTRIES.map((entry) => ({
                ...entry,
                fields: entry.fields ? entry.fields.map((f) => ({ ...f })) : null,
              })),
            };
          }
          return stage;
        });
        parentWardStagesRef.current = filled;
        setStages(filled);
        setExpandedPanelId('personal-info');
        setToast(null);
        log('branch', { parentResumeFilledSeed: true });
      } else if (seedStartOwn) {
        applyOwnProfileStart(ownProfileSeed || 'start');
        setToast(null);
        log('branch', { parentOwnProfileSeed: ownProfileSeed || 'start' });
      } else if (seedStartGuide) {
        applyWardGuideStart(guideSeed || 'start');
        setToast(null);
        log('branch', { parentGuideSeed: guideSeed || 'start' });
      } else if (seedPanelTab === 'ward') {
        setParentProfileTab('ward');
        parentWardStagesRef.current = parentEmptyWardStagesWithIcons;
        setStages(parentEmptyWardStagesWithIcons);
        setToast(null);
        log('branch', { parentResumeSeed: true });
      } else {
        setParentProfileTab('mine');
        parentWardStagesRef.current = wardReady
          ? parentWardStagesWithIcons
          : parentEmptyWardStagesWithIcons;
        setStages(parentMyStagesWithIcons);
      }

      if (seedSetupStep === 'details' || seedSetupStep === 'password') {
        setWardSetupStep(seedSetupStep);
        setWardSetupOpen(true);
        setToast(null);
        log('branch', { parentWardSetupOpen: seedSetupStep });
      } else if (seedSetupStep === 'success') {
        // Figma 7958:187028: Elliot's tab with Personal Info open (100 %, the sheet) and the rest as at the start of the guide.
        const wardNow = parentGuideStartStagesWithIcons.map((st) =>
          st.id === 'personal-info'
            ? {
                ...st,
                completionPct: 100,
                status: 'done',
                showPct: false,
                fields: WARD_PERSONAL_INFO_FIELDS.map((f) => ({ ...f })),
              }
            : st
        );
        setParentProfileTab('ward');
        parentWardStagesRef.current = wardNow;
        setStages(wardNow);
        setExpandedPanelId('personal-info');
        setWardSetupOpen(false);
        setToast({
          id: `parent-ward-success-${Date.now()}`,
          variant: 'success',
          title: WARD_SETUP_SUCCESS_TOAST.title,
        });
        log('branch', { parentWardSuccessSeed: true });
      } else if (demoHint === 'welcome') {
        setWardSetupOpen(false);
        setToast({
          id: `parent-welcome-${Date.now()}`,
          variant: 'welcome',
          title: CAREER_BUDDY_WELCOME_TOAST.title,
          body: CAREER_BUDDY_WELCOME_TOAST.body,
        });
      } else if (!seedFillWard && seedPanelTab !== 'ward') {
        setWardSetupOpen(false);
        setToast(null);
      } else {
        setWardSetupOpen(false);
      }
    } else {
      // Talent reset
      setNodeId('welcome');
      setMessages(CAREER_BUDDY_NODES.welcome.seedMessages());
      setStages(CAREER_BUDDY_STAGES);
      setTrailStageIndex(0);
      setExpandedPanelId(null);
      setConfirmingStageId(null);
      setRetriedStages({});
      setKybVerified(false);
      guidanceResumeNodeIdRef.current = null;
      setToast(null);
    }

    // Voice-flow demo seeds (all roles) — Figma 5146:75750 / 75913 / 76230 / 76424
    // (?chat=voice-<scene> frames start with the call open, see buddyDemoFrames.js)
    setVoiceCallOpen(Boolean(demoFrame?.voice?.scene));
    setVoiceSettingsOpen(false);
    setStartDictation(false);
    if (demoHint === 'new-chat') {
      setNodeId('returning-prompt');
      setMessages(
        isRecruiter || isParent ? [] : CAREER_BUDDY_NODES['returning-prompt'].seedMessages()
      );
      setToast(null);
      log('branch', { demoVoice: 'new-chat' });
    } else if (demoHint === 'voice-call') {
      setNodeId('returning-prompt');
      setMessages([
        {
          id: 'voice-demo-user',
          sender: 'user',
          personaLabel: isRecruiter ? RECRUITER_NAME : isParent ? PARENT_NAME : TALENT_NAME,
          text: 'Upload resume to automatically populate profile',
          auto: true,
          autoLabel: '[Auto]',
        },
        {
          id: 'voice-demo-bot',
          sender: 'bot',
          text: 'Awesome, Go ahead and upload your resume then.',
          linkButton: { label: 'Visit our About page' },
          options: [
            { id: 'a', label: 'A. I choose option A' },
            { id: 'b', label: 'B. I choose option B' },
            { id: 'c', label: 'C. I choose option C' },
            { id: 'd', label: 'D. I choose option D' },
          ],
        },
      ]);
      setVoiceCallOpen(true);
      setToast(null);
      log('branch', { demoVoice: 'voice-call' });
    } else if (demoHint === 'voice-settings') {
      setNodeId('returning-prompt');
      setMessages([]);
      setVoiceSettingsOpen(true);
      setToast(null);
      log('branch', { demoVoice: 'voice-settings' });
    } else if (demoHint === 'voice-dictation') {
      setNodeId('returning-prompt');
      setMessages([]);
      setStartDictation(true);
      setToast(null);
      log('branch', { demoVoice: 'voice-dictation' });
    }

    // Opt-out + Switch Modes demo seeds (all roles) — Figma 5146:74705 / 75029 / 75353
    setOptOutOpen(false);
    setOptOutStep('journey');
    setModeListingNodeId(null);
    if (demoHint === 'opt-out' || demoHint === 'opt-out-sorry' || demoHint === 'opt-out-schedule') {
      setNodeId('returning-prompt');
      setMessages(
        isRecruiter || isParent ? [] : CAREER_BUDDY_NODES['returning-prompt'].seedMessages()
      );
      setOptOutStep(
        demoHint === 'opt-out-schedule'
          ? 'schedule'
          : demoHint === 'opt-out-sorry'
            ? 'sorry'
            : 'journey'
      );
      setOptOutOpen(true);
      setToast(null);
      log('branch', { demoOptOut: demoHint });
    } else if (demoHint === 'switch-modes') {
      if (isRecruiter) {
        setNodeId('job-manual-prompt');
        setMessages([
          ...(RECRUITER_BUDDY_NODES['post-a-job-options'].reply?.() ?? []),
          ...(RECRUITER_BUDDY_NODES['job-manual-prompt'].reply?.() ?? []),
        ]);
        setModeListingNodeId('post-a-job-options');
      } else {
        setNodeId('games-intro');
        setMessages([
          ...(CAREER_BUDDY_NODES['personality-mode-picker'].reply?.() ?? []),
          ...(CAREER_BUDDY_NODES['games-intro'].reply?.() ?? []),
        ]);
        setModeListingNodeId('personality-mode-picker');
      }
      setToast(null);
      log('branch', { demoSwitchModes: true, role });
    }
    // demoHint and stage icon memos are stable across renders;
    // role drives the reset, demoHint drives the recruiter/parent jump target.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, recruiterStagesWithIcons, parentMyStagesWithIcons, demoHint]);

  const currentNode = scriptNodes[nodeId];
  const heroMode = currentNode?.hero ?? null;
  // Live recruiter: History is there once a conversation has started, even from the welcome.
  const showChrome =
    heroMode !== 'first-time' || (recruiterLive && messages.some((m) => m.sender === 'user'));
  // New Chat + History once past the first-time hero (talent + recruiter + parent).
  // Returning-talent hero keeps History but hides New Chat (already a fresh chat).
  const showNewChat = showChrome && heroMode !== 'returning';
  // Attach: recruiters anytime past first-time hero; parents anytime (resume → ward).
  const enableAttach = Boolean((isRecruiter && showChrome) || isParent);

  // Live Jobs panel preview whenever the shared draft changes (form edits,
  // conversation answers, and file-upload extract all share this path).
  const syncJobsPanelFromDraft = (draft, { pct, status } = {}) => {
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== 'jobs') return stage;
        if (stage.status === 'done' && status !== 'in-progress' && status !== 'awaiting-review') {
          return stage;
        }
        const nextStatus =
          status ??
          (stage.status === 'awaiting-review'
            ? 'awaiting-review'
            : stage.status === 'not-started' || stage.status === 'done'
              ? 'in-progress'
              : stage.status);
        return {
          ...stage,
          status: nextStatus,
          completionPct: pct ?? Math.max(stage.completionPct ?? 0, 40),
          fields: buildJobsPanelFields(draft),
        };
      })
    );
    setExpandedPanelId('jobs');
  };

  const handleJobDraftChange = (draft) => {
    setJobPostDraft(draft);
    syncJobsPanelFromDraft(draft);
  };

  // careerBuddyScript.js / recruiterBuddyScript.js are data-only (no React/
  // asset imports or callbacks), so anything a message needs at render time —
  // modeCards' Icon components (MODE_CARD_ICONS), the games-intro linkButton's
  // onClick (opens the Game Store modal) — gets merged in here.
  const inBubbleChoices = useMemo(
    () =>
      uiStyle === 'playful' && !isRecruiter && !isParent && PLAYFUL_IN_BUBBLE_NODES.has(nodeId)
        ? (currentNode?.suggestedReplies ?? [])
        : [],
    [uiStyle, isRecruiter, isParent, nodeId, currentNode]
  );
  const enrichedMessages = useMemo(
    () =>
      messages.map((message, messageIndex) => {
        let next = message;
        if (next.modeCards) {
          next = {
            ...next,
            modeCards: next.modeCards.map((card) => ({ ...card, Icon: MODE_CARD_ICONS[card.id] })),
          };
        }
        if (next.linkButton?.label === 'Open Game Store') {
          next = {
            ...next,
            linkButton: { ...next.linkButton, onClick: () => setGameStoreOpen(true) },
          };
        }
        if (next.linkButton?.label === 'Fill Form') {
          next = {
            ...next,
            linkButton: {
              ...next.linkButton,
              onClick: () => {
                log('branch', { openJobPostForm: true, fresh: true, mode: 'manual' });
                setJobPostFormMode('manual');
                setJobPostDraft(emptyJobPostForm());
                setJobPostFormResetKey((k) => k + 1);
                setConfirmJobPostOpen(false);
                setJobPostFormOpen(true);
                // Manual form open starts a Jobs add cycle (percent visible).
                setStages((prev) =>
                  prev.map((stage) =>
                    stage.id === 'jobs'
                      ? { ...stage, status: 'in-progress', completionPct: 8, fields: null }
                      : stage
                  )
                );
                setExpandedPanelId('jobs');
              },
            },
          };
        }
        if (next.linkButton?.label === JOB_FILE_REVIEW_CTA) {
          next = {
            ...next,
            linkButton: {
              ...next.linkButton,
              onClick: () => {
                log('branch', { openJobPostForm: true, mode: 'upload', fromFileReview: true });
                setJobPostFormMode('upload');
                setConfirmJobPostOpen(false);
                setJobPostFormOpen(true);
                setExpandedPanelId('jobs');
              },
            },
          };
        }
        // Parent Build-own reuses talent script nodes (Emma) — show parent persona
        // and swap the talent demo name in spoken copy while on My Profile.
        if (isParent && parentProfileTab === 'mine') {
          const remapped = {};
          if (next.sender === 'user' || next.auto) {
            remapped.personaLabel = personaName;
          }
          if (typeof next.text === 'string' && next.text.includes(TALENT_NAME)) {
            remapped.text = next.text.split(TALENT_NAME).join(PARENT_NAME);
          }
          if (Object.keys(remapped).length > 0) {
            next = { ...next, ...remapped };
          }
        }
        if (uiStyle === 'playful' && !isRecruiter && !isParent && typeof next.text === 'string') {
          const playfulText = toPlayfulCopy(next.text);
          if (playfulText !== next.text) next = { ...next, text: playfulText };
        }
        // Playful (Figma 7873:59686 etc.): the area / hand-off choices are ink chips INSIDE
        // the bot bubble; Focused keeps them as footer chips (see activeSuggestedReplies).
        if (
          uiStyle === 'playful' &&
          inBubbleChoices.length > 0 &&
          messageIndex === messages.length - 1 &&
          next.sender === 'bot'
        ) {
          next = { ...next, options: inBubbleChoices.map((label) => ({ id: label, label })) };
        }
        return next;
      }),
    [messages, isParent, isRecruiter, uiStyle, parentProfileTab, personaName, inBubbleChoices]
  );

  // After a successful job post, surface unfinished setup chips (Company / KYB).
  const activeSuggestedReplies = useMemo(() => {
    if (recruiterLive && RB.chips.length) return RB.chips;
    const scriptedBase = inBubbleChoices.length > 0 ? [] : (currentNode?.suggestedReplies ?? []);
    const withPipeline =
      recruiterLive && scriptedBase.length && !scriptedBase.includes(PIPELINE_CHIP)
        ? [PIPELINE_CHIP, ...scriptedBase]
        : scriptedBase;
    // Live recruiter: don't offer setup steps that are already finished.
    const companySaved =
      recruiterLive && stages.some((s) => s.id === 'company-info' && s.status === 'done');
    const base = recruiterLive
      ? withPipeline.filter(
          (c) =>
            !((kybVerified || !kybRequired) && c === KYB_UPLOAD_CTA) &&
            !(companySaved && c === 'Complete Company Profile')
        )
      : withPipeline;
    if (nodeId !== 'job-posted-success') return base;
    const companyDone = stages.some((s) => s.id === 'company-info' && s.status === 'done');
    const kybDone =
      kybVerified || !kybRequired || stages.some((s) => s.id === 'kyb' && s.status === 'done');
    const chips = [];
    if (!companyDone) chips.push('Complete Company Profile');
    if (!kybDone) chips.push(KYB_UPLOAD_CTA);
    chips.push('Tell me more about GTH');
    return chips;
  }, [
    currentNode?.suggestedReplies,
    inBubbleChoices,
    nodeId,
    stages,
    kybVerified,
    kybRequired,
    recruiterLive,
    RB.chips,
  ]);

  const panelStages = useMemo(
    () =>
      stages
        .filter((stage) => stage.id !== 'avatar')
        .map((stage) => {
          const fieldData = STAGE_FIELD_DATA[stage.id];
          // Live-collected fields (chat Q&A or parent resume fill) win when
          // the stage is awaiting review / done — enables Modify + Confirm.
          if (
            (stage.status === 'done' || stage.status === 'awaiting-review') &&
            (stage.fields || stage.entries)
          ) {
            return stage;
          }
          if (!fieldData) return stage;
          // Educational Background's real `fields` populate once the chat
          // has walked the questions (renders with Modify/Confirm) — first
          // in 'awaiting-review' (collected but not yet actually saved),
          // then 'done' once the panel's own Confirm click succeeds.
          // `stage.fields ?? fieldData.fields` prefers whatever the user
          // actually edited via Modify/Update over the static script
          // default, so a real edit survives the eventual save.
          // Everything else renders as `previewFields` — a read-only,
          // dimmed reference-sheet preview with no Modify/Confirm, shown
          // regardless of chat progress since no chat has collected it yet.
          if (fieldData.confirmed) {
            if (stage.status !== 'done' && stage.status !== 'awaiting-review') return stage;
            // Work Experience carries `entries` (a list of collapsible job
            // sub-cards) instead of the flat `fields` every other confirmed
            // stage uses — see STAGE_FIELD_DATA's comment above.
            return fieldData.entries
              ? { ...stage, entries: stage.entries ?? fieldData.entries }
              : { ...stage, fields: stage.fields ?? fieldData.fields };
          }
          return { ...stage, previewFields: fieldData.fields };
        }),
    [stages]
  );

  // Track the last mode-cards listing so Switch Modes can return there.
  useEffect(() => {
    if (MODE_LISTING_NODE_IDS.has(nodeId)) {
      setModeListingNodeId(nodeId);
    }
  }, [nodeId]);

  const closeTransientOverlays = () => {
    setVoiceCallOpen(false);
    setVoiceSettingsOpen(false);
    setStartDictation(false);
    setGameStoreOpen(false);
    setPlayingEscapeRoom(false);
    setJobPostFormOpen(false);
    setConfirmJobPostOpen(false);
    setWardSetupOpen(false);
    setMilestoneStageId(null);
  };

  const handleReturnToModeListing = () => {
    const listingId = modeListingNodeId;
    if (!listingId || !scriptNodes[listingId]) {
      log('branch', { switchModes: 'no-listing' });
      setOptOutOpen(false);
      return;
    }
    closeTransientOverlays();
    setOptOutOpen(false);
    const listingNode = scriptNodes[listingId];
    const listingMessages = listingNode.reply
      ? listingNode.reply()
      : (listingNode.seedMessages?.() ?? []);
    log('branch', { switchModes: listingId });
    setNodeId(listingId);
    setMessages((prev) => [...prev, ...listingMessages]);
  };

  const handleSaveExit = () => {
    log('branch', { openOptOut: true });
    closeTransientOverlays();
    setOptOutStep('journey');
    setOptOutOpen(true);
  };

  const handleSwitchModes = () => {
    log('branch', { navSwitchModes: true, live: liveMode });
    if (liveMode) {
      setModePickerOpen(true);
      return;
    }
    handleReturnToModeListing();
  };

  // Same choices as EngagementStageFrame / JourneyHub. "Chat" is this screen, so it just closes.
  const handlePickInputMode = (id) => {
    log('input mode picked', { id, nextStage: liveJourney?.nextId ?? null });
    setModePickerOpen(false);
    if (id === 'cv') navigate('/profile/filling/cv');
    else if (id === 'type') navigate(STAGE_BY_ID[liveJourney?.nextId]?.route || JOURNEY_MAP_ROUTE);
  };

  const handleOptOutClose = () => {
    log('branch', { optOutClose: true });
    setOptOutOpen(false);
    setOptOutStep('journey');
  };

  const handleGoToDashboard = () => {
    // The signed-in user's home (talent dashboard / recruiter home), or the landing page when signed out.
    const home = logoHomePath();
    log('branch', { goToDashboard: home });
    setOptOutOpen(false);
    navigate(home);
  };

  const handleConfirmSchedule = (date) => {
    const iso = date.toISOString();
    try {
      sessionStorage.setItem(
        'careerBuddyReturnSchedule',
        JSON.stringify({ iso, savedAt: new Date().toISOString(), role })
      );
    } catch {
      /* ignore quota / private mode */
    }
    log('branch', { confirmSchedule: iso, persist: 'sessionStorage' });
    setOptOutOpen(false);
    navigate(logoHomePath());
  };

  const applyStageConfirmations = (newMessages, jobDraftOverride, companyDraftOverride) => {
    const confirmedIds = newMessages.filter((m) => m.confirmsStageId).map((m) => m.confirmsStageId);
    if (confirmedIds.length === 0) return;

    // Reaching the script's own "please review and confirm" message means
    // the data has been COLLECTED, not yet SAVED — Figma's own state name
    // for this is "AWAITING REVIEW AND CONFIRMATION" (5132:46916), distinct
    // from "EDUCATIONAL BACKGROUND SAVED" (5132:47276). The real save (with
    // its own loading/error/success states) only happens once the user
    // actually clicks Confirm in the panel — see handleConfirmStage.
    log('dispatch', { stagesAwaitingReview: confirmedIds });
    const draftForJobs = jobDraftOverride ?? jobPostDraft;
    setStages((prev) =>
      prev.map((stage) => {
        if (!confirmedIds.includes(stage.id)) return stage;
        // company-info: also populate fields and pin 100% so RecruiterPanel
        // can render the view-details sheet immediately on expand.
        if (stage.id === 'company-info') {
          return {
            ...stage,
            status: 'awaiting-review',
            completionPct: 100,
            fields:
              recruiterLive && companyLive
                ? companyPanelFields(companyLive, companyDraftOverride ?? companyDraft)
                : buildCompanyInfoFields(kybVerified),
          };
        }
        if (stage.id === 'jobs') {
          return {
            ...stage,
            status: 'awaiting-review',
            completionPct: 100,
            fields: buildJobsPanelFields(draftForJobs),
          };
        }
        // Parent Guide ward — pin ward-specific field sets when chat confirms.
        if (isParent && parentProfileTab === 'ward' && stage.id === 'educational-background') {
          return {
            ...stage,
            status: 'awaiting-review',
            completionPct: 100,
            fields: stage.fields ?? PARENT_WARD_EDU_FIELDS.map((f) => ({ ...f })),
          };
        }
        if (isParent && parentProfileTab === 'ward' && stage.id === 'personal-interests') {
          return {
            ...stage,
            status: 'awaiting-review',
            completionPct: 100,
            fields: stage.fields ?? PARENT_WARD_INTERESTS_FIELDS.map((f) => ({ ...f })),
          };
        }
        return { ...stage, status: 'awaiting-review' };
      })
    );
    setExpandedPanelId(confirmedIds[0]);

    // Trail position once a stage's data is collected — index of the stage
    // itself within CAREER_BUDDY_STAGES, so everything up to and including
    // it reads as "reached" on the 11-chip breadcrumb.
    const STAGE_TRAIL_INDEX = {
      'educational-background': 2,
      'personal-interests': 3,
      personality: 4,
      'work-experience': 6,
      'desired-career': 9,
      jobs: 1,
    };
    const reachedIndex = Math.max(...confirmedIds.map((id) => STAGE_TRAIL_INDEX[id] ?? 0));
    if (reachedIndex > 0) setTrailStageIndex((prev) => Math.max(prev, reachedIndex));
  };

  // forcedNextId: open a node directly (Buddy handoff), whatever the current node is.
  const submit = (text, forcedNextId = null) => {
    setUploadingFile(null);
    setThreadAtTop(false);
    setThreadScrollUp(0);
    const node = scriptNodes[nodeId];
    if (!node && !forcedNextId) return;
    let nextId = forcedNextId ?? node.next?.[text] ?? node.next?.['*'] ?? node.freeTextNext;
    // Ward not initiated: Guide chip always opens setup (any FAQ return path).
    if (isParent && !wardAccountReady && nextId === 'parent-guide-ward') {
      nextId = 'parent-guide-ward-setup';
    }
    // After create: Guide uses the initialized path even if still on uninitiated node.
    if (isParent && wardAccountReady && nextId === 'parent-guide-ward-setup') {
      nextId = 'parent-guide-ward';
    }
    log('branch', { fromNode: nodeId, input: text, nextNode: nextId ?? '(terminal)' });
    if (!nextId) return;

    const nextNode = scriptNodes[nextId];
    // Pass the user's input so recruiter nodes can echo the real typed text
    // (e.g. company-bio-rewrite echoes the recruiter's own bio draft).
    const newMessages = nextNode.reply ? nextNode.reply(text) : (nextNode.seedMessages?.() ?? []);
    // The recruiter frames start a fresh thread once a chip is chosen: the welcome bubble is gone (Figma 7958:161456, 7958:164437).
    setMessages((prev) => [
      ...(recruiterFrames ? prev.filter((m) => !m.isWelcomeIntro) : prev),
      ...newMessages,
    ]);
    // A node may route the app after its reply (Opportunity Matching: "Apply with my GTH profile").
    if (nextNode.navigateTo) navigate(nextNode.navigateTo);
    // A footer chip answers the fresh-start screen too (otherwise its reply stays hidden behind the "Hi there" empty state).
    setFreshStart(false);

    // Conversation-with-AI: map answers into the shared job draft + Jobs panel.
    // Starting a new add after a prior post (status done) resets into in-progress.
    let nextJobDraft = jobPostDraft;
    if (isRecruiter && nextId.startsWith('job-conv-')) {
      if (nextId !== 'job-conv-start') {
        nextJobDraft = applyJobConvAnswer(jobPostDraft, nextId, text);
        setJobPostDraft(nextJobDraft);
        log('branch', { jobConvMapped: nextId, title: nextJobDraft.jobTitle });
      }
      const pct = JOB_PANEL_PROGRESS[nextId];
      if (pct !== undefined) {
        const previewFields = buildJobsPanelFields(nextJobDraft);
        setStages((prev) =>
          prev.map((stage) => {
            if (stage.id !== 'jobs') return stage;
            // New conversation after a posted job — begin a fresh add cycle.
            const startingFresh = stage.status === 'done' || stage.status === 'not-started';
            return {
              ...stage,
              status:
                stage.status === 'awaiting-review' && !startingFresh
                  ? 'awaiting-review'
                  : 'in-progress',
              completionPct: pct,
              fields:
                startingFresh && nextId === 'job-conv-start'
                  ? null
                  : previewFields || stage.fields || null,
            };
          })
        );
      }
    }

    // Manual Creation / File Upload / Conversation Post-a-Job entry — begin Jobs percent.
    if (
      isRecruiter &&
      (nextId === 'job-manual-prompt' ||
        nextId === 'post-a-job-options' ||
        nextId === 'job-conv-start' ||
        nextId === 'job-file-upload')
    ) {
      if (
        nextId === 'job-manual-prompt' ||
        nextId === 'job-conv-start' ||
        nextId === 'job-file-upload'
      ) {
        if (nextId === 'job-conv-start') setJobPostFormMode('conversation');
        if (nextId === 'job-manual-prompt') setJobPostFormMode('manual');
        if (nextId === 'job-file-upload') setJobPostFormMode('upload');
        setStages((prev) =>
          prev.map((stage) =>
            stage.id === 'jobs'
              ? {
                  ...stage,
                  status: 'in-progress',
                  completionPct:
                    nextId === 'job-conv-start' ? (JOB_PANEL_PROGRESS['job-conv-start'] ?? 6) : 8,
                  fields: stage.status === 'done' ? null : stage.fields,
                }
              : stage
          )
        );
      }
    }

    // Live recruiter: keep the company answers for the panel and the real save.
    let nextCompanyDraft = companyDraft;
    if (recruiterLive && COMPANY_ANSWER_FIELDS[nextId] && text?.trim()) {
      const add = COMPANY_ANSWER_FIELDS[nextId](text.trim());
      nextCompanyDraft = {
        ...companyDraft,
        ...add,
        ...(add.socials ? { socials: { ...(companyDraft.socials || {}), ...add.socials } } : {}),
      };
      setCompanyDraft(nextCompanyDraft);
      log('branch', { companyAnswer: nextId });
    }

    applyStageConfirmations(newMessages, nextJobDraft, nextCompanyDraft);

    // Parent: Build own / Guide ward chips flip the profile panel tab.
    if (isParent && nextNode?.panelTab) {
      selectParentProfileTab(nextNode.panelTab);
    }

    // Parent: Guide ward while uninitiated → open setup modal (Figma 5132:80134).
    if (isParent && nextNode?.openWardSetup) {
      setWardSetupStep('details');
      setWardSetupOpen(true);
      log('branch', { openWardSetup: true });
    }

    // Parent: "Of course" after resume → fill Elliot's panel (modifiable/saveable).
    if (isParent && nextNode?.fillWardFromResume) {
      applyWardResumeFill();
    }

    // Parent: Guide ward → Elliot tab + guide-start panel (edu not started).
    if (isParent && nextNode?.startWardGuide) {
      applyWardGuideStart('start');
    }

    // Parent: Build own → My Profile + talent edu FSM.
    if (isParent && nextNode?.startOwnProfile) {
      applyOwnProfileStart('start');
    }

    // Career Options confirm has two post-save destinations depending on
    // the wrap-up chip (continue exploring vs return to profile setup).
    if (nextId === 'exposure-confirm-return') {
      guidanceResumeNodeIdRef.current = 'section-picker-from-guidance';
      log('branch', { guidanceResume: 'section-picker-from-guidance' });
    } else if (nextId === 'exposure-confirm-continue') {
      guidanceResumeNodeIdRef.current = null;
      log('branch', { guidanceResume: null });
    }

    // Entering a stage's own Q&A flips its panel row from "Not Started" to
    // "In Progress" (Figma 5132:46736 / 48095) — first q* node of that
    // stage only, so a stage already awaiting-review/done never regresses
    // back to in-progress.
    const startedStageId = Object.entries(STAGE_QA_NODE_PREFIX).find(([prefix]) =>
      nextId.startsWith(prefix)
    )?.[1];
    if (startedStageId) {
      setStages((prev) =>
        prev.map((stage) =>
          stage.id === startedStageId && stage.status === 'not-started'
            ? { ...stage, status: 'in-progress' }
            : stage
        )
      );
    }

    // KYB flow: selecting the KYB chip marks the kyb panel row in-progress.
    if (isRecruiter && nextId === 'kyb-prompt') {
      setStages((prev) =>
        prev.map((stage) =>
          stage.id === 'kyb' && stage.status === 'not-started'
            ? { ...stage, status: 'in-progress', completionPct: 40 }
            : stage
        )
      );
    }

    // Company Q&A progress animation — animate company-info completionPct as
    // each Q&A node fires, giving the recruiter live panel feedback.
    if (isRecruiter && COMPANY_PANEL_PROGRESS[nextId] !== undefined) {
      const pct = COMPANY_PANEL_PROGRESS[nextId];
      setStages((prev) =>
        prev.map((stage) =>
          stage.id === 'company-info'
            ? // Never step back from "awaiting review" (the final answer just asked for Confirm).
              stage.status === 'awaiting-review'
              ? { ...stage, completionPct: Math.max(stage.completionPct || 0, pct) }
              : { ...stage, status: 'in-progress', completionPct: pct }
            : stage
        )
      );
    }

    setNodeId(nextId);
  };

  // Handles a confirmed file attachment from ChatThread.
  // KYB awaitFile → verify flow. Anything else (incl. mid Conversation) →
  // job JD extract + live Jobs panel (Figma 5132:75538 / 75730).
  // Live recruiter: read the uploaded job description (PDF / Word) into the job post form.
  const extractJobFromFile = async (file, fileMsg) => {
    // The JSON upload limit is 8 MB, so a base64 file must stay under about 6 MB.
    if (file?.size > 6 * 1024 * 1024) {
      setMessages((prev) => [
        ...prev,
        fileMsg,
        {
          id: `jd-too-big-${Date.now()}`,
          sender: 'bot',
          text: 'That file is a bit big for me to read. Please upload a job description under 6 MB.',
        },
      ]);
      return;
    }
    if (!jdFileType(file?.name)) {
      setMessages((prev) => [
        ...prev,
        fileMsg,
        {
          id: `jd-unsupported-${Date.now()}`,
          sender: 'bot',
          text: 'I can read PDF and Word (.docx) files. Please upload the job description in one of those.',
        },
      ]);
      return;
    }
    setMessages((prev) => [
      ...prev,
      fileMsg,
      {
        id: 'jd-reading',
        sender: 'bot',
        thinking: { phase: 'thinking', lookingAt: ['Your job description'] },
      },
    ]);
    let draft;
    try {
      draft = jobPostFromExtraction(await extractJobDocument(file));
    } catch (err) {
      log.error('jd extract failed', err?.response?.status || err?.message);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== 'jd-reading'),
        {
          id: `jd-failed-${Date.now()}`,
          sender: 'bot',
          text: 'I couldn’t read that file. You can try another one, or fill in the job details yourself.',
        },
      ]);
      return;
    }
    setJobPostFormMode('upload');
    setJobPostDraft(draft);
    setJobPostFormOpen(false);
    setConfirmJobPostOpen(false);
    const extractedMessages = RECRUITER_BUDDY_NODES['job-file-extracted'].reply();
    setMessages((prev) => [...prev.filter((m) => m.id !== 'jd-reading'), ...extractedMessages]);
    setNodeId('job-file-extracted');
    syncJobsPanelFromDraft(draft, { pct: 92, status: 'in-progress' });
  };

  const handleAttach = ({ name, size, sizeLabel, file }) => {
    setUploadingFile(null);
    const node = scriptNodes[nodeId];
    const displayName =
      name.length > 20 ? `${name.slice(0, 14)}... .${name.split('.').pop()}` : name;
    const fileMsg = {
      id: `file-msg-${nodeId}-${Date.now()}`,
      sender: 'user',
      personaLabel: personaName,
      file: { name, displayName, size, sizeLabel },
    };

    const isKybUpload = Boolean(node?.awaitFile && node.fileNext === 'kyb-verified');
    if (isKybUpload && recruiterLive) {
      log('branch', { attachFile: name, fromNode: nodeId, kind: 'kyb', live: true });
      setMessages((prev) => [
        ...prev,
        fileMsg,
        {
          id: 'kyb-uploading',
          sender: 'bot',
          thinking: { phase: 'thinking', lookingAt: ['Your document'] },
        },
      ]);
      // The chat doesn't ask which document this is: file it as the first one still missing (not always the registration certificate).
      const docId = companyLive?.kyb?.missing?.[0]?.id || 'registration';
      uploadKybDocument(file, docId)
        .then((out) => {
          // In review unless the organisation was already verified (then the file is just kept with its records).
          const inReview = out?.kybState
            ? out.kybState === 'in_review'
            : out?.affiliationRequest?.status === 'kyb_submitted';
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== 'kyb-uploading'),
            {
              id: `kyb-submitted-${Date.now()}`,
              sender: 'bot',
              text: inReview
                ? 'Thanks! Your document is uploaded. The GTH team will review it, and your verified badge appears once it\u2019s approved. You can keep posting jobs in the meantime.'
                : 'Thanks! Your document is saved with your company\u2019s records. Your company is already verified, so nothing else changes.',
            },
          ]);
          setNodeId('kyb-next-section');
          if (!inReview) return;
          setStages((prev) =>
            prev.map((stage) =>
              stage.id === 'kyb' ? { ...stage, status: 'in-progress', completionPct: 60 } : stage
            )
          );
          setCompanyLive((v) =>
            v
              ? {
                  ...v,
                  kyb: {
                    ...v.kyb,
                    state: 'in_review',
                    label: 'Documents in review',
                    missing: (v.kyb?.missing || []).filter((d) => d.id !== docId),
                  },
                }
              : v
          );
        })
        .catch((err) => {
          log.error('kyb upload failed', err?.response?.status || err?.message);
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== 'kyb-uploading'),
            {
              id: `kyb-failed-${Date.now()}`,
              sender: 'bot',
              // suspended account, not the organisation's owner (US-7.3-05), or a failed upload
              text: kybErrorText(err),
            },
          ]);
        });
      return;
    }
    if (isKybUpload) {
      log('branch', { attachFile: name, fromNode: nodeId, kind: 'kyb' });
      const nextId = node.fileNext;
      const nextNode = scriptNodes[nextId];
      const nextMessages = nextNode?.reply ? nextNode.reply() : (nextNode?.seedMessages?.() ?? []);
      setMessages((prev) => [...prev, fileMsg, ...nextMessages]);
      setNodeId(nextId);
      setKybVerified(true);
      setStages((prev) =>
        prev.map((stage) => {
          if (stage.id === 'kyb') return { ...stage, status: 'done', completionPct: 100 };
          if (stage.id === 'company-info' && stage.fields) {
            return { ...stage, fields: buildCompanyInfoFields(true) };
          }
          return stage;
        })
      );
      return;
    }

    // Parent resume upload anytime → ward evaluate prompt (Figma 5132:79750).
    if (isParent) {
      log('branch', { attachFile: name, fromNode: nodeId, kind: 'parent-resume' });
      const nextId = 'parent-upload-received';
      const nextNode = scriptNodes[nextId];
      const nextMessages = nextNode?.reply ? nextNode.reply() : [];
      setMessages((prev) => [...prev, fileMsg, ...nextMessages]);
      setNodeId(nextId);
      selectParentProfileTab('ward');
      return;
    }

    log('branch', { attachFile: name, fromNode: nodeId, kind: 'job-jd', live: recruiterLive });
    if (recruiterLive) {
      extractJobFromFile(file, fileMsg);
      return;
    }
    const draft = seedJobPostFromUpload();
    setJobPostFormMode('upload');
    setJobPostDraft(draft);
    setJobPostFormOpen(false);
    setConfirmJobPostOpen(false);
    const extractedMessages = RECRUITER_BUDDY_NODES['job-file-extracted'].reply();
    setMessages((prev) => [...prev, fileMsg, ...extractedMessages]);
    setNodeId('job-file-extracted');
    syncJobsPanelFromDraft(draft, { pct: 92, status: 'in-progress' });
  };

  const handleAttachRejected = (fileName) => {
    log('branch', { attachRejected: fileName });
    setToast({
      id: `attach-rejected-${Date.now()}`,
      variant: 'error',
      title: 'File too large',
      body: `${fileName} exceeds the 10 MB limit.`,
    });
  };

  const handleRequestJobPost = () => {
    log('branch', { requestJobPostConfirm: true, hideFormKeepDraft: true });
    // Confirm replaces the form (no stacked modals); draft stays in jobPostDraft.
    setJobPostFormOpen(false);
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === 'jobs'
          ? {
              ...stage,
              fields: buildJobsPanelFields(jobPostDraft),
              status:
                stage.status === 'done'
                  ? 'done'
                  : stage.status === 'awaiting-review'
                    ? 'awaiting-review'
                    : 'in-progress',
              completionPct: Math.max(stage.completionPct ?? 0, 40),
            }
          : stage
      )
    );
    setConfirmJobPostOpen(true);
  };

  const handleGoBackEditJobPost = () => {
    log('branch', { goBackEditJobPost: true });
    setJobPostError('');
    setConfirmJobPostOpen(false);
    setJobPostFormOpen(true);
  };

  const handleConfirmJobPost = async () => {
    log('branch', { confirmJobPost: true, live: recruiterLive });
    // Live recruiter: post it for real first; the modal stays open with the reason if it fails.
    let savedAsDraft = false;
    if (recruiterLive) {
      if (jobPostBusy) return;
      setJobPostBusy(true);
      setJobPostError('');
      try {
        const out = await postJobFromBuddy(jobPostDraft);
        // Organisation hasn't approved this recruiter yet: kept as a private draft (not live).
        savedAsDraft =
          out?.reason === 'org_pending' || out?.reason === 'needs_review' ? out.reason : false;
        log('branch', { jobPosted: out?.opportunity?.id, savedAsDraft });
      } catch (err) {
        log.error('job post failed', err?.response?.status || err?.message);
        setJobPostError(jobPostErrorText(err));
        return;
      } finally {
        setJobPostBusy(false);
      }
    }
    setConfirmJobPostOpen(false);
    setJobPostFormOpen(false);
    setJobPostDraft(emptyJobPostForm());
    setJobPostFormResetKey((k) => k + 1);
    // Posted successfully — Jobs stays at 100% until the recruiter starts another add.
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === 'jobs' ? { ...stage, status: 'done', completionPct: 100 } : stage
      )
    );
    setExpandedPanelId('jobs');
    if (savedAsDraft) {
      setMessages((prev) => [
        ...prev,
        {
          id: `job-draft-${Date.now()}`,
          sender: 'bot',
          text:
            savedAsDraft === 'needs_review'
              ? 'Saved as a draft. Our team will check it before it goes live. Only you can see it until then.'
              : 'Saved as a draft. It goes live once your organisation approves your recruiter account. Only you can see it until then.',
        },
      ]);
      setToast({
        id: `job-draft-${Date.now()}`,
        variant: 'success',
        title: 'Saved as a draft',
        body:
          savedAsDraft === 'needs_review'
            ? 'Our team will check it before it goes live.'
            : 'It goes live once your organisation approves your account.',
      });
      return;
    }
    const successNode = RECRUITER_BUDDY_NODES['job-posted-success'];
    setMessages((prev) => [...prev, ...successNode.reply()]);
    setNodeId('job-posted-success');
    setToast({
      id: `job-posted-${Date.now()}`,
      variant: 'success',
      title: JOB_POSTED_SUCCESS_TOAST.title,
      body: JOB_POSTED_SUCCESS_TOAST.body,
    });
  };

  const handleCloseJobPostForm = () => {
    log('branch', { closeJobPostForm: true });
    setJobPostFormOpen(false);
    setConfirmJobPostOpen(false);
    // Keep draft; refresh Jobs preview so panel matches last form edits.
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === 'jobs' && stage.status !== 'not-started' && stage.status !== 'done'
          ? { ...stage, fields: buildJobsPanelFields(jobPostDraft) }
          : stage
      )
    );
  };

  const handleOpenJobForm = (stageId) => {
    log('branch', { openJobFormFromPanel: stageId, mode: jobPostFormMode });
    setConfirmJobPostOpen(false);
    setJobPostFormOpen(true);
    // Opening the form after a prior post starts a new Jobs add cycle.
    if (stageId === 'jobs') {
      setStages((prev) =>
        prev.map((stage) =>
          stage.id === 'jobs' && stage.status === 'done'
            ? { ...stage, status: 'in-progress', completionPct: 8 }
            : stage
        )
      );
    }
  };

  const handleNewChat = () => {
    log('branch', { newChat: true, role });
    setVoiceCallOpen(false);
    setVoiceSettingsOpen(false);
    setStartDictation(false);
    // All roles: New Chat → returning hero (Figma 5146:75750), not first-time welcome.
    if (isRecruiter) {
      setNodeId('returning-prompt');
      setMessages([]);
      setExpandedPanelId(null);
      setJobPostFormOpen(false);
      setConfirmJobPostOpen(false);
      setToast(null);
      return;
    }
    if (isParent) {
      setNodeId('returning-prompt');
      setMessages([]);
      setParentProfileTab('mine');
      setWardSetupOpen(false);
      setExpandedPanelId(null);
      setToast(null);
      return;
    }
    // Talent: the start screen of a fresh chat (Figma NC-01), with "saved to History" for the chat left behind.
    if (!liveMode) {
      setSavedToastOpen(true);
      setFreshStart(true);
    }
    setNodeId('returning-prompt');
    setMessages(CAREER_BUDDY_NODES['returning-prompt'].seedMessages());
  };

  // Simulated network latency for the Confirm save round-trip (Figma has no
  // distinct "saving" frame of its own, but the toast variants — success/
  // error — only make sense with a real async gap to land in).
  const SIMULATED_SAVE_MS = 900;

  // `fieldsOrEntries` is whichever shape this stage uses (see
  // STAGE_FIELD_DATA) — TalentProfilePanel passes back `entries` for
  // Work Experience, `fields` for every other confirmed stage.
  const handleConfirmStage = (stageId, fieldsOrEntries) => {
    // Jobs Confirm → same ConfirmJobPostModal as the form's Post Job CTA.
    if (stageId === 'jobs') {
      log('branch', { jobsPanelConfirm: true });
      setJobPostFormOpen(false);
      setConfirmJobPostOpen(true);
      return;
    }

    // Live recruiter: Company Info really saves (PUT /recruiter/company); no simulated round-trip.
    if (stageId === 'company-info' && recruiterLive) {
      setConfirmingStageId(stageId);
      const d = { ...companyDraft, ...companyEditsFromPanel(companyLive, fieldsOrEntries) };
      saveCompany({
        ...(d.bio ? { bio: d.bio } : {}),
        ...(d.industry ? { industry: d.industry } : {}),
        ...(d.size ? { size: d.size } : {}),
        ...(d.culture?.length ? { culture: d.culture } : {}),
        ...(d.address ? { address: d.address } : {}),
        ...(d.website ? { website: d.website } : {}),
        ...(d.socials ? { socials: d.socials } : {}),
      })
        .then((view) => {
          setCompanyLive(view);
          setCompanyDraft({});
          setConfirmingStageId(null);
          setExpandedPanelId(null);
          setStages((prev) =>
            prev.map((stage) =>
              stage.id === 'company-info'
                ? {
                    ...stage,
                    status: 'done',
                    completionPct: Math.max(view?.completion || 0, 100),
                    fields: companyPanelFields(view),
                  }
                : stage
            )
          );
          setToast({
            id: 'company-info-saved',
            variant: 'success',
            title: 'Success',
            body: COMPANY_SAVE_META.toastLabel,
          });
          const nextNode = RECRUITER_BUDDY_NODES[COMPANY_SAVE_META.nextNodeId];
          setMessages((prev) => [
            ...prev,
            {
              id: 'auto-company-info-confirmed',
              sender: 'user',
              personaLabel: personaName,
              auto: true,
              autoLabel: '[Auto]',
              text: COMPANY_SAVE_META.autoMessageText,
            },
            ...(nextNode?.reply ? nextNode.reply() : []),
          ]);
          setNodeId(COMPANY_SAVE_META.nextNodeId);
        })
        .catch((err) => {
          log.error('company save failed', err?.response?.status || err?.message);
          setConfirmingStageId(null);
          setToast({
            id: `company-info-error-${Date.now()}`,
            variant: 'error',
            title: 'Not saved',
            body: companyErrorText(err),
          });
        });
      return;
    }

    log('dispatch', {
      stageConfirmedFromPanel: stageId,
      hasRetried: Boolean(retriedStages[stageId]),
    });
    setConfirmingStageId(stageId);
    // company-info never uses entries; for talent/parent, check STAGE_FIELD_DATA
    // or live stage.entries (parent resume fill on work-experience).
    const usesEntries =
      stageId === 'company-info'
        ? false
        : Boolean(
            STAGE_FIELD_DATA[stageId]?.entries || stages.find((s) => s.id === stageId)?.entries
          );
    // Recruiter company-info uses COMPANY_SAVE_META; talent/parent stages use STAGE_SAVE_META.
    // Parent ward Confirm chains via PARENT_STAGE_SAVE_META (ward-specific next nodes).
    const saveMeta =
      stageId === 'company-info'
        ? COMPANY_SAVE_META
        : isParent && parentProfileTab === 'ward' && PARENT_STAGE_SAVE_META[stageId]
          ? PARENT_STAGE_SAVE_META[stageId]
          : STAGE_SAVE_META[stageId];

    setTimeout(() => {
      if (!retriedStages[stageId]) {
        log('branch', { saveResult: 'error', stageId });
        setRetriedStages((prev) => ({ ...prev, [stageId]: true }));
        setConfirmingStageId(null);
        setToast({
          id: `${stageId}-error`,
          variant: 'error',
          title: 'Error',
          body: 'No internet connection',
        });
        return;
      }

      log('branch', { saveResult: 'success', stageId });
      setConfirmingStageId(null);
      setExpandedPanelId(null);
      setStages((prev) => {
        const next = prev.map((stage) =>
          stage.id === stageId
            ? {
                ...stage,
                status: 'done',
                completionPct: 100,
                ...(usesEntries ? { entries: fieldsOrEntries } : { fields: fieldsOrEntries }),
              }
            : stage
        );
        if (isParent && parentProfileTab === 'ward') {
          parentWardStagesRef.current = next;
        }
        return next;
      });
      setToast({
        id: `${stageId}-saved`,
        variant: 'success',
        title: 'Success',
        body: saveMeta?.toastLabel ?? 'Saved',
      });

      // Milestone-share — Figma 7025:89274 shows this firing right after a
      // stage's Confirm succeeds, on the plain talent flow only (see
      // STAGE_MILESTONE_LABELS' comment for why recruiter/parent-ward are
      // excluded).
      if (!isRecruiter && !isParent && STAGE_MILESTONE_LABELS[stageId]) {
        log('branch', { milestoneShareOpened: stageId });
        setMilestoneStageId(stageId);
      }

      if (saveMeta) {
        // System-generated confirmation bubble (Figma 5132:47342/47617 for
        // Educational Background, 5132:63972 for Personal Area of Interest)
        // — right-aligned like a user message via ChatThread's `auto` flag,
        // not real chat input.
        setMessages((prev) => [
          ...prev,
          {
            id: `auto-${stageId}-confirmed`,
            sender: 'user',
            personaLabel: personaName,
            auto: true,
            autoLabel: '[Auto]',
            text: saveMeta.autoMessageText,
          },
        ]);

        // Chain into the next stage's transition prompt (e.g. edu-confirm's
        // save leads into "Ready to move on to your personal area of
        // interest?") the same way `submit()` walks the script — just
        // triggered from this async success instead of user free-text.
        // Career Options: prefer guidanceResumeNodeIdRef (return → section
        // picker; continue → null so chips on exposure-confirm-continue stay).
        const nextNodeId =
          stageId === 'desired-career' ? guidanceResumeNodeIdRef.current : saveMeta.nextNodeId;
        // Parent: ward Confirm uses PARENT_BUDDY_NODES; My Profile fill reuses
        // talent CAREER_BUDDY_NODES (merged into scriptNodes). Prefer scriptNodes.
        if (nextNodeId) {
          if (isParent) {
            const nextNode = scriptNodes[nextNodeId] ?? PARENT_BUDDY_NODES[nextNodeId];
            const transitionMessages = nextNode?.reply
              ? nextNode.reply()
              : (nextNode?.seedMessages?.() ?? []);
            setMessages((prev) => [...prev, ...transitionMessages]);
            setNodeId(nextNodeId);
            log('branch', { parentSaveChainedTo: nextNodeId });
          } else {
            // Recruiter company-info hands off via RECRUITER_BUDDY_NODES;
            // all talent stages use CAREER_BUDDY_NODES.
            const nodeSet = stageId === 'company-info' ? RECRUITER_BUDDY_NODES : CAREER_BUDDY_NODES;
            const nextNode = nodeSet[nextNodeId];
            const transitionMessages = nextNode?.reply
              ? nextNode.reply()
              : (nextNode?.seedMessages?.() ?? []);
            setMessages((prev) => [...prev, ...transitionMessages]);
            setNodeId(nextNodeId);
            if (stageId === 'desired-career') {
              guidanceResumeNodeIdRef.current = null;
              log('branch', { guidanceResumedTo: nextNodeId });
            }
          }
        }
      }
    }, SIMULATED_SAVE_MS);
  };

  const handleModifyStage = (stageId) => {
    log('dispatch', { stageModifyRequested: stageId });
    if (stageId === 'jobs') handleOpenJobForm(stageId);
  };

  // "Let's Play →" inside the Game Store's details view. Only The Escape
  // Room (Figma 5132:61730-62816) has real gameplay built — the other 6
  // games still surface the same warning-toast stub the whole Games mode
  // used to, since no Figma content exists for their actual gameplay yet.
  const handlePlayGame = (game) => {
    if (game.id === 'escape-room') {
      log('branch', { playGame: game.id, real: true });
      setPlayingEscapeRoom(true);
      return;
    }
    log('branch', { playGameStub: game.id });
    setToast({
      id: `play-stub-${game.id}`,
      variant: 'warning',
      title: 'Coming soon',
      body: `${game.title}'s full gameplay isn't built yet.`,
    });
  };

  // "Save & Exit" (or the completion screen's Close) inside the Escape
  // Room — closes the game AND the Game Store modal underneath it, back
  // to the chat, rather than just returning to the store grid.
  const handleExitEscapeRoom = () => {
    log('dispatch', { exitEscapeRoom: true });
    setPlayingEscapeRoom(false);
    setGameStoreOpen(false);
  };

  // Mode-picker card click (Figma 5132:55202-55205) — the card's `id`
  // ('games' | 'mcq' | 'open-chat') is exactly the key personality-mode-
  // picker's own `next` map uses, so this is `submit()` verbatim; a
  // separate prop only so ChatThread doesn't need to know cards and
  // suggested-reply chips share a lookup mechanism.
  const handleSelectModeCard = (cardId) => {
    log('branch', { modeCardSelected: cardId });
    submit(cardId);
  };

  // MCQ answer click (Figma 5132:58211) — inserts the `[Auto] Option X`
  // echo bubble Figma shows (not the literal option text — see the
  // `options` comment in careerBuddyScript.js), then advances via the
  // current node's `next['*']`. Reuses `submit()` for that lookup: MCQ
  // nodes only ever define a wildcard `next`, so any optionId that doesn't
  // literally match a key (it never does) falls through to `next['*']`
  // exactly like free-text input does.
  const handleSelectMcqOption = (optionId) => {
    if (PLAYFUL_IN_BUBBLE_NODES.has(nodeId)) {
      log('branch', { inBubbleChoice: optionId, fromNode: nodeId });
      submit(optionId);
      return;
    }
    log('branch', { mcqOptionSelected: optionId, fromNode: nodeId });
    setMessages((prev) => [
      ...prev,
      {
        id: `mcq-option-${nodeId}`,
        sender: 'user',
        personaLabel: personaName,
        auto: true,
        autoLabel: '[Auto]',
        text: `Option ${optionId}`,
      },
    ]);
    submit(optionId);
  };

  // Opportunity Matching (Figma 9053:80188): chips/cards rendered inside the thread answer through this bridge
  // (opportunityGuidance/opportunityEvents.js). Scripted chat only; the live chat has its own wiring.
  // Recruiter live: scripted chips and scripted free-text steps stay scripted; the agent's own
  // chips, the pipeline chip and anything else the script has no answer for go to the agent.
  const sendRecruiter = (text) => {
    const chipAction = RB.chipActionFor(text);
    const node = scriptNodes[nodeId];
    const scripted =
      !chipAction && Boolean(node?.next?.[text] ?? node?.next?.['*'] ?? node?.freeTextNext);
    log('branch', { recruiterLive: true, scripted, agentChip: Boolean(chipAction) });
    if (scripted) {
      RB.clearChips();
      submit(text);
      return;
    }
    setFreshStart(false);
    RB.send(text, chipAction);
  };
  const onSendText = recruiterLive ? sendRecruiter : submit;
  recruiterHandoffRef.current = (flow) => {
    log('branch', { recruiterHandoff: flow });
    if (flow === 'post_job') submit('Post Your First Job', 'post-a-job-options');
  };

  const submitRef = useRef(submit);
  submitRef.current = onSendText;
  useEffect(() => {
    if (liveMode) return undefined;
    const onChip = (event) => {
      log('branch', { threadChip: event.detail });
      submitRef.current(event.detail);
    };
    window.addEventListener(BUDDY_CHIP_EVENT, onChip);
    return () => window.removeEventListener(BUDDY_CHIP_EVENT, onChip);
  }, [liveMode]);
  // Opportunity demo frames (?chat=opp-*) draw the profile panel in that frame's state (Education done, Career Options awaiting).
  useEffect(() => {
    const scene = demoFrame?.opportunity;
    if (!scene) return;
    log('branch', { opportunityPanel: scene });
    setStages((prev) => applyOpportunityPanel(prev, scene));
    if (scene === 'why') setExpandedPanelId('desired-career');
  }, [demoFrame?.opportunity]);

  // Live talent screen: same layout, real data. Hero shows only on a first visit.
  const viewHeroMode = liveMode ? (L.showHero ? 'first-time' : null) : heroMode;
  const viewToast = liveMode ? L.toast : toast;
  const dismissToast = () => (liveMode ? L.setToast(null) : setToast(null));
  const viewPersonaName = liveMode ? L.me.name : personaName;

  if (liveMode && !L.loggedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral p-6 text-center font-sans">
        <CareerBuddyAvatar size={80} />
        <p className="text-[16px] text-[#595959]">Log in to talk to Career Buddy.</p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="cursor-pointer rounded-full bg-brand-green px-6 py-2 text-white"
        >
          Log in
        </button>
      </div>
    );
  }

  return (
    <div
      ref={shellRef}
      data-testid={liveMode ? 'career-buddy-live' : undefined}
      className="flex flex-col h-screen overflow-hidden bg-white playful:bg-[#f8f8f4] max-lg:h-[var(--cb-vvh,100dvh)]"
    >
      {/* Playful appearance is talent-only (Figma "Playful mode" is the talent flow). */}
      <UiStyleScope enabled={!isRecruiter && !isParent} />
      <div className="shrink-0 h-[clamp(64px,5.2vw,90px)] flex items-stretch max-lg:h-auto">
        <EngagementTopNav
          styleSwitch={!isRecruiter && !isParent ? <StyleSwitch /> : null}
          bgClass="bg-neutral"
          userName={liveMode ? L.me.name : recruiterLive ? currentUserLabel().name : undefined}
          userInitials={
            liveMode ? L.me.initials : recruiterLive ? currentUserLabel().initials : undefined
          }
          onSaveExit={handleSaveExit}
          showSwitchModes={
            liveMode
              ? // 2026-10-25: was hidden on the live screen; Figma shows it for talents.
                !isRecruiter && !isParent
              : Boolean(demoFrame) ||
                Boolean(showChrome && modeListingNodeId && nodeId !== modeListingNodeId) ||
                // Figma Playful Welcome frames show the gold button on the first screen too (⚠️ ASSUMPTION: inert until a mode picker exists)
                (playful && heroMode === 'first-time') ||
                // The parent frames (Figma 7958:183942) and the recruiter frames (7958:160771) draw the gold "Switch Modes" button on every screen.
                isParent ||
                recruiterFrames
          }
          onSwitchModes={handleSwitchModes}
          switchModesLabel={isParent || recruiterFrames ? 'Switch Modes' : 'Change input mode'}
          className="w-full h-full"
        />
      </div>

      <div className="shrink-0 h-[clamp(60px,4.46vw,77px)] flex items-stretch max-lg:h-auto playful:lg:h-[clamp(60px,4.69vw,81px)]">
        {liveMode ? (
          <EngagementTopBar
            stages={L.stages}
            currentStageIndex={L.trailIndex}
            completionPct={L.pct}
            stageStatuses={L.stageStatuses}
            trackPct={L.pct}
            progressWidthClass="w-[380px]"
            interactive={false}
            className="w-full h-full"
          />
        ) : (
          <EngagementTopBar
            stages={trailStages}
            currentStageIndex={trailStageIndex}
            completionPct={isRecruiter && !recruiterFrames ? 16 : 0}
            trailLook={recruiterFrames ? 'muted-checks' : isParent ? 'grey-checks' : undefined}
            progressWidthClass={framedShell ? 'w-[360px]' : undefined}
            stageStatuses={recruiterFrames ? recruiterTrailStatuses : undefined}
            interactive={false}
            className="w-full h-full"
          />
        )}
      </div>

      {/* Chat | Profile switch — below lg only one pane shows at a time. */}
      <div
        role="region"
        aria-label="Chat or profile"
        className="lg:hidden shrink-0 border-b border-border-default bg-white px-4 py-1.5"
      >
        <div
          role="group"
          aria-label="Career Buddy view"
          className="grid grid-cols-2 gap-1 rounded-[10px] bg-neutral p-0.5"
        >
          {[
            { id: 'chat', label: 'Chat' },
            { id: 'profile', label: 'Profile' },
          ].map((tab) => {
            const selected = mobilePane === tab.id;
            const showDot =
              tab.id === 'profile' &&
              mobilePane === 'chat' &&
              (liveMode
                ? L.pendingCard
                : Boolean(expandedPanelId) && expandedPanelId !== seenPanelId);
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  log('branch', { mobilePane: tab.id });
                  setMobilePane(tab.id);
                  if (tab.id === 'profile') setSeenPanelId(expandedPanelId);
                }}
                className={`relative inline-flex min-h-8 items-center justify-center gap-2 rounded-[8px] font-sans text-[14px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
                  selected
                    ? 'bg-white text-brand-green shadow-sm'
                    : 'text-content-secondary hover:text-content-primary'
                }`}
              >
                {tab.label}
                {showDot && (
                  <span aria-label="New update" className="size-2 rounded-full bg-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {viewToast && framedShell && viewToast.variant === 'welcome' ? (
        <WelcomeBackToast
          key={viewToast.id}
          name={isParent ? PARENT_NAME : RECRUITER_WELCOME_NAME}
          onClose={dismissToast}
        />
      ) : null}
      {viewToast && isParent && String(viewToast.id ?? '').startsWith('parent-ward-success') ? (
        <WardReadyToast key={viewToast.id} onClose={dismissToast} />
      ) : viewToast && !(framedShell && viewToast.variant === 'welcome') ? (
        <Toast
          key={viewToast.id}
          compact={viewToast.variant !== 'welcome'}
          position="top-center"
          variant={viewToast.variant}
          title={viewToast.title}
          body={viewToast.body}
          xpBadge={
            // Live: no "+20 XP" (Career Buddy never awards XP); the scripted demo keeps the drawn badge.
            !liveMode && String(viewToast.id ?? '').endsWith('-saved') ? '+20 XP' : undefined
          }
          duration={viewToast.variant === 'welcome' ? 5000 : 4000}
          onDismiss={dismissToast}
        />
      ) : null}

      {/* z-0 is load-bearing, not decorative: `relative` alone does NOT
          establish a stacking context (only position + an explicit
          z-index does) — without it, the ellipses' z-index:-1 below
          escapes past <main> and renders behind the whole page instead of
          just behind <main>'s own children, making them invisible.
          overflow-clip (not overflow-hidden) is ALSO load-bearing: hidden
          still permits *programmatic* scrollLeft/scrollTop (just hides the
          bar) — a real bug hit here where a focus-driven browser
          scroll-into-view silently shifted this whole column sideways with
          no visible scrollbar to reveal why. clip blocks scrolling outright,
          which is correct since this row was never meant to scroll. */}
      <main className="relative z-0 flex-1 min-h-0 overflow-clip flex">
        {/* Once the hero heading is gone the page would have no level-one heading. */}
        {!viewHeroMode && (
          <h1 className="sr-only">
            {isRecruiter
              ? 'Recruiter Career Buddy'
              : isParent
                ? 'Parent Career Buddy'
                : 'Career Buddy'}
          </h1>
        )}
        {/* Page-level background glow ellipses — fixed regardless of chat
            scroll (siblings of the scrolling column, not inside it), same
            pattern as InstitutionOnboardingLayout/ParentOnboardingLayout.
            Figma 5132:44956 ("Hovered States", 1728x893 reference for this
            <main> — the 1117-tall canvas minus the 224px nav/breadcrumb
            offset above it). Positioned as a CENTRE-point percentage of
            this container + translate(-50%,-50%) — same technique already
            used for the institution right-panel photo cards — so the glow
            stays proportionally placed at any viewport width instead of
            drifting at fixed px (each ellipse's own size is still a fixed
            px diameter per Figma; only the anchor point is percentage-based). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: '5.99%',
            top: '-22.23%' /* fixed 2026-07-24: was 0.17% from an arithmetic slip — correct centre-y = (-484 + 571/2) / 893 */,
            transform: 'translate(-50%,-50%)',
            width: '571px',
            height: '571px',
            zIndex: -1,
          }}
        >
          <img
            src={pageEllipseTl}
            alt=""
            className="absolute block max-w-none playful:hidden"
            style={{
              inset: '-35.03%',
              width: 'calc(100% + 70.06%)',
              height: 'calc(100% + 70.06%)',
            }}
            draggable={false}
          />
          <img
            src={pfEllipseTl}
            alt=""
            className="absolute hidden max-w-none playful:block"
            style={{
              inset: '-35.03%',
              width: 'calc(100% + 70.06%)',
              height: 'calc(100% + 70.06%)',
            }}
            draggable={false}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: '98.93%',
            top: '93.1%',
            transform: 'translate(-50%,-50%)',
            width: '571px',
            height: '571px',
            zIndex: -1,
          }}
        >
          <img
            src={pageEllipseBr}
            alt=""
            className="absolute block max-w-none playful:hidden"
            style={{
              inset: '-35.03%',
              width: 'calc(100% + 70.06%)',
              height: 'calc(100% + 70.06%)',
            }}
            draggable={false}
          />
          <img
            src={pfEllipseBr}
            alt=""
            className="absolute hidden max-w-none playful:block"
            style={{
              inset: '-35.03%',
              width: 'calc(100% + 70.06%)',
              height: 'calc(100% + 70.06%)',
            }}
            draggable={false}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: '52.8%',
            top: '12.9%',
            transform: 'translate(-50%,-50%)',
            width: '473px',
            height: '473px',
            zIndex: -1,
          }}
        >
          <img
            src={pageEllipseCenter}
            alt=""
            className="absolute block max-w-none playful:hidden"
            style={{
              inset: '-42.28%',
              width: 'calc(100% + 84.56%)',
              height: 'calc(100% + 84.56%)',
            }}
            draggable={false}
          />
          <img
            src={pfEllipseCenter}
            alt=""
            className="absolute hidden max-w-none playful:block"
            style={{
              inset: '-42.28%',
              width: 'calc(100% + 84.56%)',
              height: 'calc(100% + 84.56%)',
            }}
            draggable={false}
          />
        </div>

        {/* LEFT — hero + chat, on a soft green-to-cream gradient (Figma 5132:43308).
            No `z-index` set here alongside `relative` is DELIBERATE: it keeps this
            wrapper from forming its own stacking context, so the gradient div below
            (z:-2) and the page-level ellipses above (z:-1) both resolve directly in
            <main>'s shared stacking context instead of the ellipses getting trapped
            underneath this wrapper as an opaque sibling. overflow-clip, not
            overflow-hidden, for the same scrollLeft-corruption reason as
            <main> above — this pane's own grid-texture decoration (below)
            deliberately bleeds past its right edge, which is exactly the
            kind of overflow that can get silently scrolled into view. */}
        <div
          className={`relative flex-1 min-h-0 min-w-0 flex flex-col overflow-clip ${
            mobilePane === 'profile' ? 'max-lg:hidden' : ''
          }`}
        >
          {/* Gradient backdrop as its own layer (z:-2, behind the page-level
              ellipses at z:-1) rather than a `background` set directly on this
              wrapper — a background painted on the wrapper itself sits at the
              wrapper's own (auto/0) paint level, which is ABOVE the ellipses'
              z:-1 and was fully hiding them underneath this opaque box. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none playful:hidden"
            style={{
              // Parent: the 10 % grey veil over white as drawn (Figma 7958:183992).
              background: isParent
                ? 'linear-gradient(180deg, rgba(69,66,66,0.1) 0%, rgba(171,166,166,0.1) 100%), #ffffff'
                : 'linear-gradient(160deg, #ebf1ec 0%, #fdfdfc 55%, #ffffff 100%)',
              zIndex: -2,
            }}
          />
          {/* Fixed background decorations, scoped to the chat pane (Figma
              5132:44995, 1112x893 reference — pane's own overflow-hidden
              clips them at the edges exactly like Figma). Positioned as a
              centre-point percentage of the pane + translate(-50%,-50%),
              same reasoning as the page-level ellipses above: stays
              proportionally placed at any pane width instead of drifting
              at fixed px. Sit behind everything else via negative z-index;
              pointer-events-none so they never intercept clicks. */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute z-0 ${viewHeroMode === 'first-time' ? '' : 'playful:hidden'}`}
            style={{
              left: '20.32%',
              top: '14.4%',
              transform: 'translate(-50%,-50%)',
              width: '100px',
              height: '97px',
            }}
          >
            <CareerBuddyBgSparkIcon className="size-full" />
          </span>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute z-0 ${viewHeroMode === 'first-time' ? '' : 'playful:hidden'}`}
            style={{
              left: '91.7%',
              top: '23.6%',
              transform: 'translate(-50%,-50%)',
              width: '90px',
              height: '90px',
            }}
          >
            <CareerBuddyBgEducationIcon className="size-full" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-0"
            style={{
              left: '2.65%',
              top: '50.92%',
              transform: 'translate(-50%,-50%)',
              width: '78px',
              height: '97px',
            }}
          >
            <CareerBuddyBgChartIcon className="size-full" />
          </span>
          {playful && <PlayfulStars />}
          {/* Grid texture (Figma 5132:45036). Figma's own node metadata places
              this literally at x:1112-1470 of the 1728px full-width reference
              frame — i.e. entirely inside the RIGHT PANEL's own horizontal
              range (panel starts at x:1112 too), not the chat pane. Confirmed
              via get_screenshot on 5132:44956: the reference render shows no
              visible grid there either, since the panel's own opaque bg-white
              legitimately paints over it — this node is inert in Figma, not a
              rendering bug on our side. Since the user explicitly asked for
              this as a visible background texture IN the chat pane (supplied
              the PNG for exactly that), it's repositioned here to the pane's
              own bottom-right corner instead — the one corner not already
              claimed by the spark/education/chart decorations above — rather
              than reproducing a position that can never show anything.
              The source PNG's own alpha tops out around 21% (most pixels far
              fainter still) — nearly invisible against this pane's near-white
              gradient, and CSS opacity/filters can only ever REDUCE that
              further, never boost it. Rendered as a mask instead: the PNG
              supplies the grid-line shape, a solid colour + independently-
              chosen opacity supplies the actual visibility. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden z-0"
            style={{
              left: '95%',
              top: '90%',
              transform: 'translate(-50%,-50%)',
              width: '358px',
              height: '405px',
            }}
          >
            <div
              className="absolute block"
              style={{
                left: '-90.11%',
                top: 0,
                width: '280.22%',
                height: '124.47%',
                backgroundColor: '#94a3b8',
                opacity: 1,
                WebkitMaskImage: `url(${careerBuddyBgGrid})`,
                maskImage: `url(${careerBuddyBgGrid})`,
                WebkitMaskSize: '100% 100%',
                maskSize: '100% 100%',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
              }}
            />
          </div>

          <CareerBuddyHistoryDrawer
            open={liveMode ? L.historyOpen : historyOpen}
            onClose={() => (liveMode ? L.setHistoryOpen(false) : setHistoryOpen(false))}
            chats={liveMode ? L.historyChats : recruiterLive ? RH.chats : demoChats}
            loading={
              liveMode
                ? L.historyLoading
                : recruiterLive
                  ? RH.loading
                  : Boolean(demoFrame?.loadingHistory)
            }
            initial={demoFrame?.drawer}
            onSelect={
              liveMode
                ? L.handleSelectHistory
                : recruiterLive
                  ? (chat) => {
                      // Read a past conversation back into the chat; typing carries on with Buddy.
                      const past = RH.messagesFor(chat.id);
                      log('branch', { recruiterHistoryOpened: chat.id, turns: past?.length });
                      if (past) {
                        setMessages(past);
                        setNodeId('returning-prompt');
                        setExpandedPanelId(null);
                      }
                      setHistoryOpen(false);
                    }
                  : (chat) => {
                      log('branch', { historyEntryClicked: chat.id });
                      setHistoryOpen(false);
                    }
            }
            onNewChat={
              liveMode
                ? L.handleNewChat
                : () => {
                    if (recruiterLive) RH.clearActive();
                    handleNewChat();
                  }
            }
            onRename={
              liveMode
                ? L.handleRenameChat
                : recruiterLive
                  ? RH.rename
                  : (id, title) =>
                      setDemoChats((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)))
            }
            onTogglePin={
              liveMode
                ? L.handleTogglePin
                : recruiterLive
                  ? RH.togglePin
                  : (id) =>
                      setDemoChats((prev) =>
                        prev.map((c) => {
                          if (c.id !== id) return c;
                          const pinned = !c.pinned;
                          return {
                            ...c,
                            pinned,
                            group: pinned ? 'pinned' : (c.homeGroup ?? c.group),
                            homeGroup: c.homeGroup ?? c.group,
                          };
                        })
                      )
            }
            onDelete={
              liveMode
                ? L.handleDeleteChat
                : recruiterLive
                  ? RH.remove
                  : (id) => setDemoChats((prev) => prev.filter((c) => c.id !== id))
            }
            onAskBuddy={
              liveMode
                ? L.askBuddyAbout
                : (query) => {
                    log('branch', { askBuddyAbout: query });
                    setHistoryOpen(false);
                    handleNewChat();
                  }
            }
          />
          {isTalent && (
            <BuddySettingsPopover
              open={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              settings={buddySettings}
              onChange={updateBuddySettings}
              voiceId={voiceId}
              onOpenVoice={() => {
                setSettingsOpen(false);
                setVoiceSettingsOpen(true);
              }}
              chatCount={(liveMode ? L.historyChats : demoChats).length}
              onClearAll={
                liveMode
                  ? L.handleClearAllChats
                  : () => {
                      setDemoChats([]);
                      handleNewChat();
                    }
              }
              onPrivacy={() => navigate('/settings')}
              initial={demoFrame}
            />
          )}
          {isTalent && (liveMode ? L.savedToast : savedToastOpen) ? (
            <SavedToast
              onView={() => {
                if (liveMode) {
                  L.setSavedToast(false);
                  L.setHistoryOpen(true);
                } else {
                  setSavedToastOpen(false);
                  setHistoryOpen(true);
                }
              }}
              onDismiss={() => (liveMode ? L.setSavedToast(false) : setSavedToastOpen(false))}
            />
          ) : null}
          <GameStoreModal
            open={gameStoreOpen}
            onClose={() => setGameStoreOpen(false)}
            onPlayGame={handlePlayGame}
          />
          <EscapeRoomGame open={playingEscapeRoom} onExit={handleExitEscapeRoom} />
          <JobPostFormModal
            open={jobPostFormOpen}
            onClose={handleCloseJobPostForm}
            onRequestPost={handleRequestJobPost}
            resetKey={jobPostFormResetKey}
            mode={jobPostFormMode}
            value={jobPostDraft}
            onChange={handleJobDraftChange}
          />
          <ConfirmJobPostModal
            open={confirmJobPostOpen}
            onClose={handleGoBackEditJobPost}
            onConfirm={handleConfirmJobPost}
            busy={jobPostBusy}
            error={jobPostError}
          />
          <WardAccountSetupModal
            open={wardSetupOpen}
            step={wardSetupStep}
            resetKey={wardSetupResetKey}
            onStepChange={(nextStep) => {
              log('branch', { wardSetupStep: nextStep });
              setWardSetupStep(nextStep);
            }}
            onClose={() => {
              log('branch', { wardSetupClose: true, step: wardSetupStep });
              setWardSetupOpen(false);
              setWardSetupStep('details');
            }}
            onLater={() => {
              // Stay on Career Buddy with incomplete ward (Figma "I'll do this later").
              log('branch', { wardSetupLater: true });
              setWardSetupOpen(false);
              setWardSetupStep('details');
            }}
            onCreate={() => {
              log('branch', { wardAccountCreated: true });
              setWardAccountReady(true);
              setWardHasDemoProgress(false);
              setWardSetupOpen(false);
              setWardSetupStep('details');
              setParentProfileTab('ward');
              setStages(parentEmptyWardStagesWithIcons);
              setToast({
                id: `parent-ward-success-${Date.now()}`,
                variant: 'success',
                title: WARD_SETUP_SUCCESS_TOAST.title,
              });
            }}
          />

          {modePickerOpen ? (
            <ModePickerModal
              onClose={() => setModePickerOpen(false)}
              onPick={handlePickInputMode}
            />
          ) : null}

          <CareerBuddyOptOutModal
            open={optOutOpen}
            initialStep={optOutStep}
            onClose={handleOptOutClose}
            onChooseDifferentMode={
              liveMode
                ? () => {
                    handleOptOutClose();
                    setModePickerOpen(true);
                  }
                : handleReturnToModeListing
            }
            onGoToDashboard={liveMode ? () => navigate('/home') : handleGoToDashboard}
            onConfirmSchedule={
              liveMode
                ? (date) => {
                    setOptOutOpen(false);
                    L.handleConfirmSchedule(date);
                  }
                : handleConfirmSchedule
            }
          />

          {/* First-visit "Pick your vibe" (Figma 7883:86839) — talent only, until answered */}
          {isTalent && <PickYourVibeModal open={!vibeChosen} />}

          <MilestoneShareModal
            key={milestoneStageId ?? 'closed'}
            isOpen={Boolean(milestoneStageId)}
            stageLabel={milestoneStageId ? STAGE_MILESTONE_LABELS[milestoneStageId] : undefined}
            authorName={viewPersonaName}
            showXp={!liveMode /* Career Buddy never awards XP; the demo keeps the drawn "+50 XP" */}
            onClose={() => setMilestoneStageId(null)}
            onShare={(payload) => {
              // No share endpoint yet: close like the Community version of this dialog does.
              log('milestone share acknowledged (no backend):', payload);
              setMilestoneStageId(null);
            }}
            onDecline={() => {
              log('milestone share declined');
              setMilestoneStageId(null);
            }}
          />

          {/* Hero collapses away below lg while a full-pane voice overlay is up. */}
          <div
            className={
              voiceCallOpen || voiceSettingsOpen
                ? 'contents max-lg:hidden playful:hidden'
                : 'contents'
            }
          >
            {liveMode ? (
              viewHeroMode === 'first-time' && (
                <FirstTimeHero hero={L.hero} playful={playful} brandHeading={isTalent} />
              )
            ) : (
              <>
                {heroMode === 'first-time' && !demoFrame && (
                  <FirstTimeHero
                    hero={firstTimeHero}
                    playful={playful}
                    sansHeading={recruiterFrames}
                    brandHeading={isTalent || isParent}
                    lowered={isParent}
                  />
                )}
                {heroMode === 'returning' && !isTalent && <ReturningHero name={personaName} />}
              </>
            )}
          </div>

          <div className="relative flex flex-1 min-h-0 flex-col">
            {liveMode ? (
              <ChatThread
                messages={voiceTurns.decorate(L.enrichedMessages)}
                {...voiceTurns.chatProps}
                plainBotBubbles={!playful}
                placeholder="Write a message…"
                onSend={L.handleSend}
                suggestedReplies={L.suggestedReplies}
                disabled={L.busy}
                onNewChat={L.handleNewChat}
                newChatDisabled={L.freshChat}
                emptyState={
                  L.freshChat ? (
                    <NewChatStart name={L.firstName} onPick={L.handleSend} band={ageBand} />
                  ) : null
                }
                historyOpen={L.historyOpen}
                settingsOpen={settingsOpen}
                onStop={L.handleStop}
                onOpenHistory={() => L.setHistoryOpen(true)}
                onOpenVoiceSettings={() => setSettingsOpen(true)}
                onOpenVoiceCall={() => setVoiceCallOpen(true)}
                enableAttach
                onAttach={L.handleAttach}
                onAttachRejected={L.handleAttachRejected}
                onFeedback={L.handleFeedback}
                onRegenerate={L.handleRegenerate}
                inertReasons={isTalent ? INERT_REASONS : undefined}
                className="min-h-0 flex-1"
              />
            ) : (
              <ChatThread
                messages={voiceTurns.decorate(
                  demoFrame
                    ? demoFrameMessages(demoFrame, {
                        onContinue: () => goDemoFrame('writing'),
                        onTryAgain: () => goDemoFrame('thinking'),
                      })
                    : recruiterLive
                      ? RB.decorate(withLiveName(enrichedMessages))
                      : enrichedMessages
                )}
                {...voiceTurns.chatProps}
                wideBubbles={framedShell}
                plainBotBubbles={framedShell || (isTalent && !playful)}
                alignTop={Boolean(demoFrame?.voice) || (recruiterFrames && nodeId !== 'welcome')}
                modeCardTitleFont={isParent || recruiterLive ? 'display' : 'heading'}
                uploadingFile={uploadingFile}
                scrollToTop={threadAtTop}
                scrollUpBy={threadScrollUp}
                onCancelUpload={() => setUploadingFile(null)}
                placeholder={recruiterLive ? undefined : 'Write a message…'}
                onSend={onSendText}
                suggestedReplies={
                  demoFrame
                    ? opportunityDemoChips(demoFrame.opportunity)
                    : onSetupNode
                      ? activeSuggestedReplies.filter((reply) => !setupChips.includes(reply))
                      : activeSuggestedReplies
                }
                inlineSuggestedReplies={
                  onSetupNode
                    ? activeSuggestedReplies.filter((reply) => setupChips.includes(reply))
                    : undefined
                }
                inertReasons={isTalent ? INERT_REASONS : undefined}
                onSelectOption={handleSelectMcqOption}
                onSelectModeCard={handleSelectModeCard}
                onNewChat={showNewChat || demoFrame ? handleNewChat : undefined}
                newChatDisabled={isTalent && freshStart}
                showNewChatTip={Boolean(demoFrame?.tooltip)}
                emptyState={
                  isTalent && freshStart ? (
                    <NewChatStart
                      name={demoFrame ? 'Ama' : undefined}
                      band={demoFrame ? null : ageBand}
                      onPick={(prompt) => {
                        setFreshStart(false);
                        submit(prompt);
                      }}
                    />
                  ) : null
                }
                historyOpen={historyOpen}
                settingsOpen={settingsOpen}
                onStop={demoReplying ? () => goDemoFrame('stopped') : undefined}
                onOpenHistory={showChrome || demoFrame ? () => setHistoryOpen(true) : undefined}
                onOpenVoiceSettings={
                  // The Buddy settings popover is talent-only; no dead button for recruiters / parents.
                  isTalent && (showChrome || demoFrame)
                    ? () => {
                        log('branch', { openBuddySettings: true });
                        setSettingsOpen(true);
                      }
                    : undefined
                }
                onOpenVoiceCall={
                  showChrome
                    ? () => {
                        log('branch', { openVoiceCall: true });
                        setVoiceCallOpen(true);
                      }
                    : undefined
                }
                startDictation={startDictation}
                enableAttach={enableAttach}
                onAttach={handleAttach}
                onAttachRejected={handleAttachRejected}
              />
            )}

            <VoiceCallOverlay
              open={voiceCallOpen && !voiceSettingsOpen}
              voiceId={voiceId}
              userName={viewPersonaName}
              captionScene={demoFrame?.voice?.scene}
              {...(demoFrame?.voice?.scene
                ? {}
                : {
                    captionsOn: buddySettings.liveCaptions !== false,
                    onToggleCaptions: () =>
                      updateBuddySettings({ liveCaptions: buddySettings.liveCaptions === false }),
                  })}
              {...(liveMode
                ? {
                    onUtterance: (text, meta) => {
                      voiceTurns.recordUtterance(text, meta);
                      L.handleUtterance(text);
                    },
                    buddySpeaking: L.speaking,
                    buddyText: L.speaking ? lastBuddyText(L.enrichedMessages) : '',
                    onStopSpeaking: L.stopSpeaking,
                    pauseMs: L.practiceActive ? 3500 : 1500,
                    paused: L.busy || L.speaking,
                    status: L.busy
                      ? 'Career Buddy is thinking…'
                      : L.speaking
                        ? 'Career Buddy is speaking…'
                        : '',
                  }
                : {})}
              onHangUp={() => {
                log('branch', { hangUpVoiceCall: true });
                if (liveMode) L.stopSpeaking();
                setVoiceCallOpen(false);
                voiceTurns.noteCallEnded();
              }}
              onOpenSettings={() => {
                log('branch', { voiceSettingsFromCall: true });
                setVoiceSettingsOpen(true);
              }}
            />

            <VoiceSettingsOverlay
              open={voiceSettingsOpen}
              voiceId={voiceId}
              onDone={(id) => {
                log('branch', { voiceSettingsDone: id });
                setVoiceId(id);
                setVoiceSettingsOpen(false);
              }}
              onCancel={() => {
                log('branch', { voiceSettingsCancel: true });
                setVoiceSettingsOpen(false);
              }}
            />
          </div>
        </div>

        {/* RIGHT — role-specific panel */}
        {isRecruiter ? (
          <RecruiterPanel
            jobsRowOnlyWhenStarted={recruiterFrames}
            initialEditingId={
              recruiterFrames &&
              (demoHint === 'company-edit' ||
                demoHint === 'company-edit-continued' ||
                demoHint === 'company-edit-scrolled')
                ? 'company-info'
                : null
            }
            className={`${recruiterFrames ? 'w-[clamp(300px,35.6vw,616px)]' : 'w-[clamp(300px,26vw,500px)]'} shrink-0 border-l border-border-default max-lg:min-h-0 max-lg:w-full max-lg:flex-1 max-lg:border-l-0 max-lg:px-4 ${
              mobilePane === 'chat' ? 'max-lg:hidden' : ''
            }`}
            stages={stages}
            expandedId={expandedPanelId}
            onToggleExpand={(id) => setExpandedPanelId((prev) => (prev === id ? null : id))}
            onConfirm={handleConfirmStage}
            onModify={handleModifyStage}
            onOpenForm={handleOpenJobForm}
            confirming={confirmingStageId}
          />
        ) : (
          <TalentProfilePanel
            className={`${isParent ? 'w-[clamp(300px,35.6vw,616px)]' : 'w-[clamp(300px,26vw,500px)]'} shrink-0 border-l border-border-default max-lg:min-h-0 max-lg:w-full max-lg:flex-1 max-lg:border-l-0 max-lg:px-4 ${
              mobilePane === 'chat' ? 'max-lg:hidden' : ''
            }`}
            stages={liveMode ? L.panelStages : panelStages}
            expandedId={liveMode ? L.expandedPanelId : expandedPanelId}
            onToggleExpand={(id) =>
              (liveMode ? L.setExpandedPanelId : setExpandedPanelId)((prev) =>
                prev === id ? null : id
              )
            }
            onConfirm={liveMode ? L.handleConfirmStage : handleConfirmStage}
            onModify={liveMode ? (id) => log('modify', id) : handleModifyStage}
            confirming={liveMode ? L.confirming : confirmingStageId}
            title={isParent ? 'Talent Profile Panel' : undefined}
            subtitle={isParent ? PARENT_PANEL_SUBTITLE : undefined}
            ariaLabel={isParent ? 'Parent talent profile panel' : undefined}
            tabs={isParent ? PARENT_PANEL_TABS : undefined}
            activeTabId={isParent ? parentProfileTab : undefined}
            onSelectTab={isParent ? selectParentProfileTab : undefined}
            compactRows={isParent}
          />
        )}
      </main>
    </div>
  );
};

export default CareerBuddySection;
