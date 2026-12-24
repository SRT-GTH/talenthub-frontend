import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import {
  HelpContactChatIcon,
  HelpContactChevronRightIcon,
  HelpContactMailIcon,
  HelpContactPhoneIcon,
  HelpContactWhatsappIcon,
  HelpFaqChevronDownIcon,
  HelpFaqChevronUpIcon,
  HelpSafetyAlertIcon,
  HelpTopicLockIcon,
  HelpTopicMessageIcon,
  HelpTopicShieldIcon,
  HelpTopicSuitcaseIcon,
  HelpTopicUserIcon,
  HelpTopicUsersIcon,
} from '../../shared/assets.jsx';
import { FOCUS_RING, HEADING, HelpButton, HelpChip, PageHeader } from './helpUi.jsx';
import HelpArticleView from './HelpArticleView.jsx';
import HelpContactView from './HelpContactView.jsx';
import HelpConcernView from './HelpConcernView.jsx';
import HelpRequestView from './HelpRequestView.jsx';
import HelpRequestsList from './HelpRequests.jsx';
import { showSample } from '../../../utils/sampleMode.js';
import { useMyRequests } from './useMyRequests.js';
import {
  HS_REQUESTS,
  HP_DEFAULT_QUERY,
  HS_CONTACTS as HS_CONTACTS_TALENT,
  HS_COPY as HS_COPY_TALENT,
  HS_FAQ as HS_FAQ_TALENT,
  HS_SAFETY as HS_SAFETY_TALENT,
  HS_SEARCH_PLACEHOLDER as HS_SEARCH_PLACEHOLDER_TALENT,
  HS_TOPICS as HS_TOPICS_TALENT,
  searchHelp as searchHelpTalent,
} from './helpData.js';
import iconSearch from '../../../assets/notifications/help/search.svg';
import {
  BUDDY_ROUTE,
  FEE_ARTICLE_ID,
  SUPPORT_PHONE,
  helpArticle,
  supportWhatsappUrl,
} from './helpArticles.js';

const log = debug('HelpSupportPage');

/*
 * HelpSupportPage — `/settings/help`, HS-01 "Help and support" (Playful 7857:11670 / Focused 8110:38737).
 * One page, several URL states (Figma frames in wiki/talent-settings.md):
 *   /settings/help                 HS-01
 *   ?help=page|searching|none|shortcuts   HP-01/02/03/08 — the pop-over / modal is the shell's HelpPopover
 *   ?help=article                  HP-04 Help article · Recruiter asked for a fee
 *   ?help=report                   HP-07 Report a problem (modal over the article)
 *   ?help=contact                  HP-05 Contact support
 *   ?help=sent                     HP-06 Request sent (modal over the contact page)
 *   ?help=request&ref=SUP-…         one of my support requests (live: GET /api/support/cases/:ref)
 *   ?help=concern | concern-sent   Report a concern (safeguarding; POST /api/support/concerns) and its confirmation
 * “Your requests” is live (GET /api/support/cases).
 * Props: settings (useTalentSettingsState): { help, update(patch) }. Add-only (the recruiter Help set, `/recruiter/help`): `data` (replaces the talent
 * copy: { copy, searchPlaceholder, topics, faq, safety, contacts, search, defaultQuery, article, concernLink }), `requests` (own rows in the
 * useMyRequests() shape, so no /api/support call is made) and `ContactView` (replaces the live contact form).
 */
const TOPIC_ICONS = {
  user: HelpTopicUserIcon,
  shield: HelpTopicShieldIcon,
  suitcase: HelpTopicSuitcaseIcon,
  message: HelpTopicMessageIcon,
  users: HelpTopicUsersIcon,
  lock: HelpTopicLockIcon,
};
const CONTACT_ICONS = {
  chat: HelpContactChatIcon,
  whatsapp: HelpContactWhatsappIcon,
  mail: HelpContactMailIcon,
  phone: HelpContactPhoneIcon,
};

const CARD = 'rounded-[20px] border border-solid border-[rgba(28,42,33,0.1)] bg-white';

// A question's answer: its own text, or the help article it points to (the fee article opens as a page).
const answerOf = (item) =>
  item.answer ??
  (typeof item.article === 'string' && item.article !== FEE_ARTICLE_ID
    ? (helpArticle(item.article)?.answer ?? null)
    : null);

// "Report a problem" (talent): Contact support, started as a recruiter report, so it reaches the GTH team.
const REPORT_A_RECRUITER = {
  help: 'contact',
  type: 'employer',
  subject: 'Report a recruiter',
  q: null,
};

const HelpSupportPage = ({ settings, data, requests, ContactView }) => {
  const [params] = useSearchParams();
  const help = settings?.help ?? null;
  const q = params.get('q');
  const [openFaq, setOpenFaq] = useState(data?.faq?.find((i) => i.answer)?.id ?? 'fit-score');
  log('mount', { help, q });

  if (help === 'article' || help === 'report') {
    return <HelpArticleView settings={settings} reporting={help === 'report'} data={data} />;
  }
  if (help === 'contact' || help === 'sent') {
    const Contact = ContactView ?? HelpContactView;
    return <Contact settings={settings} sent={help === 'sent'} />;
  }
  if (!data && help === 'request') {
    return <HelpRequestView settings={settings} />;
  }
  if (!data && (help === 'concern' || help === 'concern-sent')) {
    return <HelpConcernView settings={settings} sent={help === 'concern-sent'} />;
  }
  return (
    <HelpCentre
      settings={settings}
      help={help}
      q={q}
      openFaq={openFaq}
      setOpenFaq={setOpenFaq}
      data={data}
      ownRequests={requests}
    />
  );
};

/* The Help centre itself (HS-01), split out so the live requests hook only runs here. */
/* The drawn request, for the sample page only: a signed-in talent sees their own cases. */
const sampleRequests = () => ({
  loading: false,
  error: null,
  rows: HS_REQUESTS.map((r) => ({
    ref: `#${r.id}`,
    subject: r.title,
    status: 'resolved',
    statusLabel: r.status,
    updatedAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  })),
});

const HelpCentre = ({ settings, help, q, openFaq, setOpenFaq, data, ownRequests }) => {
  const navigate = useNavigate();
  const live = useMyRequests({ enabled: !ownRequests && !(!data && showSample()) });
  const sample = !data && !ownRequests && showSample();
  const requests = sample ? sampleRequests() : (ownRequests ?? live);
  const HS_COPY = data?.copy ?? HS_COPY_TALENT;
  const HS_SEARCH_PLACEHOLDER = data?.searchPlaceholder ?? HS_SEARCH_PLACEHOLDER_TALENT;
  const HS_TOPICS = data?.topics ?? HS_TOPICS_TALENT;
  const HS_FAQ = data?.faq ?? HS_FAQ_TALENT;
  const HS_SAFETY = data?.safety ?? HS_SAFETY_TALENT;
  const HS_CONTACTS = data?.contacts ?? HS_CONTACTS_TALENT;
  const searchHelp = data?.search ?? searchHelpTalent;
  const defaultQuery = data?.defaultQuery ?? HP_DEFAULT_QUERY;
  const concernLink = data ? Boolean(data.concernLink) : true;

  const searchValue = help === 'searching' || help === 'none' ? (q ?? defaultQuery[help]) : '';

  const onSearch = (value) => {
    if (!value.trim()) {
      log('search cleared');
      settings.update({ help: null, q: null });
      return;
    }
    const next = searchHelp(value).length > 0 ? 'searching' : 'none';
    log('search', { value, next });
    settings.update({ help: next, q: value });
  };

  const onFaq = (item) => {
    log('faq', item.id);
    if (item.article === true) {
      settings.update({ help: 'article', q: null });
    } else if (item.article === FEE_ARTICLE_ID) {
      settings.update({ help: 'article', id: FEE_ARTICLE_ID, q: null });
    } else if (answerOf(item)) {
      setOpenFaq((cur) => (cur === item.id ? null : item.id));
    } else {
      // No answer text is drawn for this question: show it as a search in the Help pop-over.
      settings.update({ help: 'searching', q: item.question });
    }
  };

  return (
    <div className="flex flex-col gap-[clamp(16px,1.39vw,24px)]">
      <PageHeader title={HS_COPY.title} subtitle={HS_COPY.subtitle} />

      <div className="flex flex-col gap-[clamp(16px,1.39vw,24px)]">
        <label className="flex h-[56px] w-full items-center gap-[12px] rounded-[8px] border border-solid border-[#dfdfdc] bg-white py-[10px] pl-[14px] pr-[12px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]">
          <span className="flex size-[28px] shrink-0 items-center justify-center">
            <img src={iconSearch} alt="" aria-hidden="true" className="size-[20px]" />
          </span>
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={HS_SEARCH_PLACEHOLDER}
            aria-label="Search help"
            className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[14px] leading-[20px] tracking-[0.2px] text-[#1c2a21] outline-none placeholder:text-[#bfbfbf]"
          />
        </label>

        <div className="flex flex-col gap-[clamp(16px,1.39vw,24px)] xl:flex-row xl:items-start">
          {/* left */}
          <div className="flex min-w-0 flex-1 flex-col gap-[clamp(16px,1.39vw,24px)]">
            <div className="@container">
              <div className="grid grid-cols-1 gap-[16px] @min-[480px]:grid-cols-2 @min-[780px]:grid-cols-3">
                {HS_TOPICS.map((t) => {
                  const Icon = TOPIC_ICONS[t.icon];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-label={`${t.title}. ${t.hint}`}
                      onClick={() => {
                        log('topic', t.id);
                        // Talent: the pop-over lists that topic's answers (`topic`).
                        settings.update({ help: 'page', topic: data ? null : t.id, q: null });
                      }}
                      className={classNames(
                        CARD,
                        'flex cursor-pointer flex-col items-start gap-[10px] p-[20px] text-left',
                        FOCUS_RING
                      )}
                    >
                      <span className="flex size-[40px] items-center justify-center rounded-[12px] bg-[#ebf1ec]">
                        <Icon className="size-[19px]" />
                      </span>
                      <span
                        className={classNames(
                          'text-[17px] leading-[1.25] tracking-[-0.17px] text-[#1c2a21]',
                          HEADING
                        )}
                      >
                        {t.title}
                      </span>
                      <span
                        aria-hidden="true"
                        data-count={t.hint}
                        className="font-sans text-[13.5px] leading-[1.2] text-[#595959] after:content-[attr(data-count)]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <section
              className={classNames(
                CARD,
                'flex flex-col p-[24px] max-sm:p-[16px] playful:gap-[8px]'
              )}
            >
              <h2
                className={classNames(
                  'm-0 text-[19px] leading-[1.25] tracking-[-0.19px] text-[#1c2a21]',
                  HEADING
                )}
              >
                {HS_COPY.popularTitle}
              </h2>
              {HS_FAQ.map((item) => {
                const answer = answerOf(item);
                const open = answer && openFaq === item.id;
                const Chevron = open ? HelpFaqChevronUpIcon : HelpFaqChevronDownIcon;
                return (
                  <div
                    key={item.id}
                    className={classNames(
                      'flex flex-col border-t border-solid border-[rgba(28,42,33,0.08)] py-[16px]',
                      open && 'gap-[8px]'
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={answer ? Boolean(open) : undefined}
                      onClick={() => onFaq(item)}
                      className={classNames(
                        'flex w-full cursor-pointer items-center gap-[12px] text-left',
                        FOCUS_RING
                      )}
                    >
                      <span className="min-w-0 flex-1 font-sans text-[15px] font-semibold leading-[1.2] text-[#1c2a21] max-sm:text-[14px]">
                        {item.question}
                      </span>
                      <Chevron className="size-[20px] shrink-0" />
                    </button>
                    {open && (
                      <p className="m-0 font-sans text-[14px] leading-[1.5] text-[#595959]">
                        {answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </section>

            <section className="flex flex-col items-start gap-[14px] rounded-[20px] bg-[#f9ebea] p-[20px] sm:flex-row sm:items-center">
              <HelpSafetyAlertIcon className="size-[22px] shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col gap-[2px] text-[#902b20]">
                <p className="m-0 font-sans text-[15px] font-semibold leading-[1.2]">
                  {HS_SAFETY.title}
                </p>
                <p className="m-0 font-sans text-[13.5px] leading-[1.45]">{HS_SAFETY.body}</p>
              </div>
              <div className="flex flex-col items-stretch gap-[8px]">
                <HelpButton
                  size="xl"
                  className="!px-[34px]"
                  onClick={() =>
                    settings.update(data ? { help: 'report', q: null } : REPORT_A_RECRUITER)
                  }
                >
                  {HS_SAFETY.action}
                </HelpButton>
                {concernLink && (
                  <button
                    type="button"
                    onClick={() => settings.update({ help: 'concern', q: null })}
                    className={classNames(
                      'cursor-pointer border-0 bg-transparent p-0 font-sans text-[13.5px] font-semibold text-[#902b20] underline',
                      FOCUS_RING
                    )}
                  >
                    Someone at risk? Report a concern
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* right */}
          <div className="flex w-full shrink-0 flex-col gap-[16px] xl:w-[340px]">
            <section className={classNames(CARD, 'flex flex-col gap-[16px] p-[22px]')}>
              <h2
                className={classNames(
                  'm-0 text-[18px] leading-[1.25] tracking-[-0.18px] text-[#1c2a21]',
                  HEADING
                )}
              >
                {HS_COPY.talkTitle}
              </h2>
              {HS_CONTACTS.filter((c) =>
                // Talent: WhatsApp and phone show only once a real number is configured (helpArticles.js).
                // The recruiter set (`data`) keeps its drawn rows.
                c.id === 'call'
                  ? Boolean(data || SUPPORT_PHONE)
                  : c.id === 'whatsapp' && !data
                    ? Boolean(supportWhatsappUrl())
                    : true
              ).map((c) => {
                const Icon = CONTACT_ICONS[c.icon];
                const href =
                  c.id === 'call'
                    ? `tel:${(SUPPORT_PHONE || c.hint).replace(/[^0-9+]/g, '')}`
                    : c.id === 'whatsapp' && !data
                      ? supportWhatsappUrl()
                      : undefined;
                const Tag = href ? 'a' : 'button';
                const hint = c.id === 'call' ? SUPPORT_PHONE || c.hint : c.hint;
                return (
                  <Tag
                    key={c.id}
                    {...(href ? { href } : { type: 'button' })}
                    {...(href && c.id === 'whatsapp'
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    onClick={() => {
                      log('contact', c.id);
                      if (data) {
                        data.onContact?.(c.id); // recruiter (add-only): routes a contact row
                        return;
                      }
                      if (c.id === 'buddy') navigate(BUDDY_ROUTE);
                      else if (c.id === 'email') settings.update({ help: 'contact', q: null });
                    }}
                    className={classNames(
                      'flex w-full cursor-pointer items-center gap-[12px] rounded-[14px] bg-[#f8f8f4] p-[12px] text-left no-underline',
                      FOCUS_RING
                    )}
                  >
                    <span className="flex size-[36px] shrink-0 items-center justify-center rounded-[11px] bg-[#ebf1ec]">
                      <Icon className="size-[17px]" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-px leading-[1.2]">
                      <span className="font-sans text-[14.5px] font-semibold text-[#1c2a21]">
                        {c.title}
                      </span>
                      <span className="font-sans text-[12.5px] text-[#595959]">{hint}</span>
                    </span>
                    <HelpContactChevronRightIcon className="size-[18px] shrink-0" />
                  </Tag>
                );
              })}
            </section>

            <section
              className={classNames(CARD, 'flex flex-col gap-[10px] p-[22px] playful:gap-[16px]')}
            >
              <h2
                className={classNames(
                  'm-0 text-[18px] leading-[1.25] tracking-[-0.18px] text-[#1c2a21]',
                  HEADING
                )}
              >
                {HS_COPY.requestsTitle}
              </h2>
              <HelpRequestsList
                requests={requests}
                onOpen={(ref) =>
                  data
                    ? log('request row (no request view drawn)', ref)
                    : settings.update(
                        sample ? { help: 'sent', q: null } : { help: 'request', ref, q: null }
                      )
                }
              />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupportPage;
