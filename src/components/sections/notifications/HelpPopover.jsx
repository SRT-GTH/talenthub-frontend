import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import NotifButton from './NotifButton.jsx';
import { HELP_COPY as HELP_COPY_DEFAULT, HELP_COPY_PROFILE } from './notificationsData.js';
import { JobsHelpCopy } from '../talentJobs/talentJobsData.js';
import { STREAK_HELP_COPY } from '../talentStreak/talentStreakData.js';
import { SKILLS_LAB_HELP_COPY } from '../talentSkillsLab/skillsLabData.js';
import { ASSESSMENT_HELP_COPY } from '../talentAssessment/assessmentData.js';
import { MESSAGES_HELP_COPY } from '../talentMessages/messagesHelpData.js';
import rowHelp from '../../../assets/notifications/help/row-help.svg';
import rowShield from '../../../assets/notifications/help/row-shield.svg';
import rowInfo from '../../../assets/notifications/help/row-info.svg';
import rowVerified from '../../../assets/notifications/help/row-verified.svg';
import rowChevron from '../../../assets/notifications/help/row-chevron.svg';
import iconClose from '../../../assets/notifications/help/close.svg';
import iconSearch from '../../../assets/notifications/help/search.svg';
import iconBulb from '../../../assets/notifications/help/bulb.svg';
import iconWhatsapp from '../../../assets/notifications/help/whatsapp.svg';
import iconPlay from '../../../assets/notifications/help/play.svg';
import iconArrow from '../../../assets/notifications/help/arrow-right.svg';
// Talent Settings & Account · Help set (HP-01…HP-08): extra pop-over / modal states driven by `?help=<state>`.
import HelpPopoverFlow from '../talentSettings/HelpPopoverFlow.jsx';
import KeyboardShortcutsModal from '../talentSettings/KeyboardShortcutsModal.jsx';
import { HELP_ROUTE, searchHelp } from '../talentSettings/helpData.js';
import {
  POPULAR_ARTICLES,
  articleRows,
  helpPageFor,
  pageArticleRows,
  pageLabelFor,
  supportWhatsappUrl,
} from '../talentSettings/helpArticles.js';

const log = debug('HelpPopover');

// `?help=1` is the original pop-over (below, unchanged). These states are the extended Help set.
const HELP_FLOW_POPOVER = ['page', 'searching', 'none'];
const HELP_FLOW_MODAL = ['shortcuts'];
// Full-page / modal-over-page states live on /settings/help (HelpSupportPage).
const HELP_FLOW_PAGE = ['article', 'report', 'contact', 'sent'];

/*
 * HelpPopover — Figma "HP · Help pop-over overlay" (Playful 8376:10396, Focused 8376:10516;
 * component `GTH · Help pop-over` 8376:10399). 400px card, r20, p20/20/16/20, gap 24, anchored under
 * the top-nav Help button (top = nav bottom − 14, like the notification pop-up). The Figma frame
 * also draws an invisible full-viewport "Click outside to close" layer — implemented as a
 * transparent backdrop here. Opened by `?help=1`.
 *
 * Props: home (useTalentHomeState object), anchorRef (Help button wrapper ref).
 *
 * Actions: a question row runs that question through the help search (HP-02 results / HP-03 none, in this
 * pop-over; an article then opens on /settings/help); "Ask Career Buddy" opens Buddy with nothing typed;
 * "Help centre" opens /settings/help; "Replay the tour" opens the /home guided tour (NU-02). "WhatsApp us"
 * stays inert: the codebase has no GTH WhatsApp number yet (only a call line), so there is nothing to link.
 */
const ROW_ICONS = { help: rowHelp, shield: rowShield, info: rowInfo, verified: rowVerified };

// The shell's `home.helpPage` values, as helpArticles page keys.
const SHELL_HELP_PAGES = ['profile', 'jobs', 'streak', 'skills-lab', 'assessment', 'messages'];
// Help article rows in this pop-over's row shape: `article` is the id to open.
const asRows = (rows) => rows.map((r) => ({ label: r.title, icon: r.icon, article: r.article }));

const HelpRow = ({ label, icon, article, onOpen }) => (
  <button
    type="button"
    aria-label={label}
    onClick={() => onOpen({ label, article })}
    className="flex w-full items-center gap-[10px] rounded-[12px] border border-solid border-[#387440] bg-[#f7f8f4] py-[10px] pl-[12px] pr-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
  >
    <img src={ROW_ICONS[icon]} alt="" aria-hidden="true" className="size-[16px] shrink-0" />
    <span
      aria-hidden="true"
      data-count={label}
      className="min-w-0 flex-1 font-sans text-[14px] font-medium leading-[17px] text-[#1c2a21] after:content-[attr(data-count)]"
    />
    <img src={rowChevron} alt="" aria-hidden="true" className="size-[16px] shrink-0" />
  </button>
);

const Section = ({ label, rows, onOpen }) => (
  <div className="flex flex-col gap-[8px]">
    <span className="font-sans text-[11px] font-semibold leading-[13px] tracking-[0.66px] text-[#387440] max-lg:text-[12px]">
      {label}
    </span>
    {rows.map((r) => (
      <HelpRow key={r.label} {...r} onOpen={onOpen} />
    ))}
  </div>
);

const HelpPopover = ({ home, anchorRef }) => {
  // Extended Help set (add-only): the raw `?help=` value, read from the URL.
  const [flowParams] = useSearchParams();
  const { pathname: flowPath } = useLocation();
  const navigate = useNavigate();
  const flowParam = flowParams.get('help');
  const flowQuery = flowParams.get('q');
  const flow = HELP_FLOW_POPOVER.includes(flowParam) ? flowParam : null;
  const flowModal = HELP_FLOW_MODAL.includes(flowParam) ? flowParam : null;
  const flowPage = HELP_FLOW_PAGE.includes(flowParam) ? flowParam : null;
  const open = Boolean(home?.helpOpen) || Boolean(flow);
  // /profile (Figma HP 8376:19219 / 8376:19339) swaps only the page section; `home.helpPage` is set by the shell.
  const HELP_COPY =
    home?.helpPage === 'profile'
      ? HELP_COPY_PROFILE
      : home?.helpPage === 'jobs'
        ? JobsHelpCopy
        : home?.helpPage === 'streak'
          ? STREAK_HELP_COPY
          : home?.helpPage === 'skills-lab'
            ? SKILLS_LAB_HELP_COPY
            : home?.helpPage === 'assessment'
              ? ASSESSMENT_HELP_COPY
              : home?.helpPage === 'messages'
                ? MESSAGES_HELP_COPY
                : HELP_COPY_DEFAULT;
  // "For this page" follows the page: the shell's `helpPage`, else the path.
  const helpPage = SHELL_HELP_PAGES.includes(home?.helpPage)
    ? home.helpPage
    : helpPageFor(flowPath);
  const pageRows = asRows(pageArticleRows(helpPage));
  // Popular rows that "For this page" already lists aren't repeated.
  const popularRows = asRows(articleRows(POPULAR_ARTICLES)).filter(
    (r) => !pageRows.some((p) => p.article === r.article)
  );
  const whatsapp = supportWhatsappUrl();
  const ref = useRef(null);
  const [pos, setPos] = useState({ top: 74, right: 24 });
  const close = () => {
    log('close');
    home.update({ help: null, q: null });
  };
  // Each row is a help article: it opens on the Help centre. (A row without one is searched for.)
  const openQuestion = ({ label, article }) => {
    if (article) {
      leave(`${HELP_ROUTE}?help=article&id=${encodeURIComponent(article)}`, `article ${article}`);
      return;
    }
    const next = searchHelp(label).length > 0 ? 'searching' : 'none';
    log('help row', label, '->', next);
    home.update({ help: next, q: label });
  };
  const leave = (to, why) => {
    log(why, '->', to);
    home.update({ help: null, q: null });
    navigate(to);
  };
  // The guided tour (NU-02) lives on /home.
  const replayTour = () => {
    if (flowPath !== '/home') return leave('/home?new=tour', 'replay tour');
    log('replay tour');
    return home.update({ help: null, q: null, new: 'tour' });
  };

  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const btn = anchorRef?.current?.getBoundingClientRect();
      const bar = anchorRef?.current?.closest('header')?.getBoundingClientRect();
      if (!btn || !bar) return;
      setPos({ top: bar.bottom - 14, right: Math.max(12, window.innerWidth - btn.right) });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return undefined;
    log('mount');
    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };
    // A click outside the card and its "?" button closes it (no full-screen backdrop, so the click still reaches
    // another top-bar button).
    const onDown = (e) => {
      if (ref.current?.contains(e.target) || anchorRef?.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Extended Help set: article / report / contact / sent are pages (with modals) of the Help centre.
  useEffect(() => {
    if (!flowPage || flowPath === HELP_ROUTE) return;
    log('redirect to the Help centre', flowPage);
    navigate(`${HELP_ROUTE}?help=${flowPage}`, { replace: true });
  }, [flowPage, flowPath, navigate]);

  // Extended Help set: "Press ? any time" opens the keyboard-shortcuts modal (HP-08).
  useEffect(() => {
    if (!home?.update) return undefined;
    const onKey = (e) => {
      if (e.key !== '?' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable)
        return;
      log('? pressed -> shortcuts');
      home.update({ help: 'shortcuts' });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [home]);

  if (flowModal) return <KeyboardShortcutsModal onClose={close} />;
  if (flowPage) return null;
  if (!open) return null;
  if (flow) {
    return (
      <HelpPopoverFlow
        home={home}
        flow={flow}
        q={flowQuery}
        pos={pos}
        cardRef={ref}
        anchorRef={anchorRef}
        close={close}
      />
    );
  }

  return (
    <>
      <div
        ref={ref}
        role="dialog"
        aria-label="Help"
        tabIndex={-1}
        className={classNames(
          'fixed z-50 flex w-[400px] outline-none max-lg:hidden max-w-[calc(100vw-24px)] flex-col gap-[24px] rounded-[20px] border border-solid border-[rgba(28,42,33,0.12)] bg-white pb-[16px] pl-[20px] pr-[20px] pt-[20px]',
          'shadow-[0_16px_40px_rgba(28,42,33,0.16),0_2px_6px_rgba(28,42,33,0.06)]'
        )}
        style={{ top: pos.top, right: pos.right }}
      >
        <div className="flex items-start gap-[12px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <h2 className="m-0 font-heading text-[22px] font-semibold leading-[26px] text-[#1c2a21]">
              {HELP_COPY.title}
            </h2>
            <p className="m-0 font-sans text-[13px] leading-[16px] text-[#595959]">
              {HELP_COPY.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close help"
            onClick={close}
            className="flex size-[34px] shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <img src={iconClose} alt="" aria-hidden="true" className="size-[18px]" />
          </button>
        </div>

        <label className="flex h-[48px] items-center gap-[12px] rounded-[8px] border border-solid border-[#dfdfdc] bg-white py-[10px] pl-[14px] pr-[12px] shadow-[0_1px_2px_rgba(28,42,33,0.04)]">
          <img src={iconSearch} alt="" aria-hidden="true" className="size-[20px] shrink-0" />
          <input
            type="search"
            placeholder={HELP_COPY.search}
            aria-label="Search help"
            onChange={(e) => {
              // Extended Help set: typing in the original pop-over hands over to HP-02 / HP-03.
              const v = e.target.value;
              if (!v.trim()) return;
              home.update({ help: searchHelp(v).length > 0 ? 'searching' : 'none', q: v });
            }}
            className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[14px] leading-[20px] tracking-[0.2px] text-[#1c2a21] outline-none placeholder:text-[#bfbfbf]"
          />
        </label>

        <Section label={pageLabelFor(helpPage)} rows={pageRows} onOpen={openQuestion} />
        <Section label={HELP_COPY.popularLabel} rows={popularRows} onOpen={openQuestion} />

        <div className="flex gap-[8px]">
          <NotifButton
            size="help"
            tone="primary"
            icon={iconBulb}
            className="flex-1"
            onClick={() => leave('/profile/filling/career-buddy', 'ask buddy')}
          >
            {HELP_COPY.buddy}
          </NotifButton>
          {/* Opens WhatsApp once a support number is configured (VITE_SUPPORT_WHATSAPP); until then it says why it can't. */}
          <NotifButton
            size="help"
            tone="secondary"
            icon={iconWhatsapp}
            className="flex-1"
            onClick={() => window.open(whatsapp, '_blank', 'noopener,noreferrer')}
            unavailable={whatsapp ? undefined : 'WhatsApp support isn’t available yet'}
          >
            {HELP_COPY.whatsapp}
          </NotifButton>
        </div>

        <div className="-mt-[8px] flex flex-wrap items-center justify-between gap-x-[8px] gap-y-[6px] border-t border-solid border-[rgba(28,42,33,0.08)] pt-[24px]">
          <button
            type="button"
            onClick={replayTour}
            className="inline-flex items-center gap-[6px] font-sans text-[13px] font-semibold leading-[16px] whitespace-nowrap text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <img src={iconPlay} alt="" aria-hidden="true" className="size-[16px]" />
            {HELP_COPY.replay}
          </button>
          <span className="inline-flex items-center gap-[6px] font-sans text-[13px] font-medium leading-[16px] text-[#595959]">
            {HELP_COPY.shortcuts}
            <kbd className="rounded-[6px] border border-solid border-[rgba(28,42,33,0.2)] bg-white px-[7px] py-[2px] font-sans text-[12px] font-semibold leading-[14px] text-[#1c2a21] shadow-[0_1.5px_0_rgba(28,42,33,0.18)]">
              ?
            </kbd>
          </span>
          <button
            type="button"
            onClick={() => leave(HELP_ROUTE, 'help centre')}
            className="inline-flex items-center gap-[4px] font-sans text-[13px] font-semibold leading-[16px] whitespace-nowrap text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            {HELP_COPY.help}
            <img src={iconArrow} alt="" aria-hidden="true" className="size-[14px]" />
          </button>
        </div>
      </div>
    </>
  );
};

export default HelpPopover;
