import { useState } from 'react';
import { Link } from 'react-router-dom';
import LandingShell from '../shared/LandingShell.jsx';
import PageHero from '../shared/PageHero.jsx';
import Button from '../../../ui/Button.jsx';
import SupportWhatsAppButton from '../../../shared/SupportWhatsAppButton.jsx';
import { CONTENT_PAGES, HELP_EMAIL } from './ContentPagesData.js';
import { SUPPORT_HOURS } from '../../../../utils/supportWhatsapp.js';
import { debug } from '../../../../utils/debug.js';

const log = debug('LandingContentPage');

/*
 * LandingContentPage — one template for the footer pages (About us, Blog, Careers, Press, Contact, Privacy policy, Cookie policy, Child safety,
 * Accessibility statement). Landing nav + PageHero + a cream article column of cards (the FAQ card look) + the shared final call-to-action and footer.
 * Copy lives in ContentPagesData.js. Not drawn in Figma; built from the landing pattern. The Contact page adds the "Reach us" cards and a small
 * message form that opens the visitor's own email app (no backend endpoint exists for contact messages yet).
 */
const CARD =
  'flex flex-col gap-4 rounded-[26px] border-[1.4px] border-[#1c2a21]/[.32] bg-[#fffdf7] p-6 shadow-[5px_5px_0_rgba(28,42,33,0.2),0_10px_24px_rgba(28,42,33,0.06)] md:p-8';
const H2 =
  'm-0 font-heading text-[clamp(22px,calc(16px+0.7vw),28px)] font-semibold leading-[1.2] text-[#1c2a21]';
const P = 'm-0 font-sans text-[16px] leading-[26px] text-[#3f4a43]';

const Actions = ({ actions }) =>
  actions?.length ? (
    <div className="flex flex-wrap items-start gap-3">
      {actions.map((a) =>
        a.href ? (
          <a
            key={a.label}
            href={a.href}
            onClick={() => log('action ->', a.label)}
            className="no-underline"
          >
            <Button variant="tertiary-subtle" size="md" tabIndex={-1}>
              {a.label}
            </Button>
          </a>
        ) : (
          <Link
            key={a.label}
            to={a.to}
            onClick={() => log('action ->', a.label, a.to)}
            className="no-underline"
          >
            <Button variant="tertiary-subtle" size="md" tabIndex={-1}>
              {a.label}
            </Button>
          </Link>
        )
      )}
    </div>
  ) : null;

const FIELD =
  'w-full rounded-[12px] border border-solid border-[#c7c9c4] bg-white px-[14px] font-sans text-[16px] text-[#1c2a21] focus-visible:outline-2 focus-visible:outline-[#387440]';

/* Opens the visitor's email app with the message filled in. */
const MessageForm = () => {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const subject = encodeURIComponent(`Message from ${name.trim() || 'a visitor'}`);
    const body = encodeURIComponent(message.trim());
    log('contact form -> mailto', { hasName: Boolean(name.trim()), length: message.length });
    window.location.href = `mailto:${HELP_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <h3 className="m-0 font-heading text-[20px] font-semibold text-[#1c2a21]">Write to us</h3>
      <label className="flex flex-col gap-[6px] font-sans text-[14px] font-semibold text-[#1c2a21]">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          className={`${FIELD} h-[48px]`}
        />
      </label>
      <label className="flex flex-col gap-[6px] font-sans text-[14px] font-semibold text-[#1c2a21]">
        Your message
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className={`${FIELD} py-[12px]`}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="md" disabled={!message.trim()}>
          Send by email
        </Button>
        <span role="status" className="font-sans text-[14px] text-[#595959]">
          {sent ? 'Your email app should open with the message ready to send.' : ''}
        </span>
      </div>
    </form>
  );
};

const ReachUs = () => (
  <div className="flex flex-col gap-6">
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
      <li className="flex flex-col items-start gap-2 rounded-[18px] bg-[#f1ede2] p-4">
        <h3 className="m-0 font-heading text-[19px] font-semibold text-[#1c2a21]">Email</h3>
        <p className={P}>
          <a href={`mailto:${HELP_EMAIL}`} className="font-semibold text-[#387440]">
            {HELP_EMAIL}
          </a>
          <br />
          Replies within 1 working day.
        </p>
      </li>
      <li className="flex flex-col items-start gap-2 rounded-[18px] bg-[#f1ede2] p-4">
        <h3 className="m-0 font-heading text-[19px] font-semibold text-[#1c2a21]">WhatsApp</h3>
        <p className={P}>{SUPPORT_HOURS}</p>
        <SupportWhatsAppButton size="sm" />
      </li>
      <li className="flex flex-col items-start gap-2 rounded-[18px] bg-[#f1ede2] p-4">
        <h3 className="m-0 font-heading text-[19px] font-semibold text-[#1c2a21]">Help centre</h3>
        <p className={P}>Quick answers about profiles, assessments, privacy and parents.</p>
        <Link to="/faq" className="font-sans text-[15px] font-semibold text-[#387440]">
          Open the FAQ
        </Link>
      </li>
    </ul>
    <MessageForm />
    <p className={P}>Accra, Ghana</p>
  </div>
);

const LandingContentPage = ({ page }) => {
  const c = CONTENT_PAGES[page];
  log('mount', page);
  if (!c) return null;
  return (
    <LandingShell>
      <PageHero
        crumb={c.crumb}
        chip={{ label: c.chip }}
        title={c.title}
        accent={c.accent}
        goldGlowY={340}
        subtitle={c.subtitle}
      />
      <section className="bg-[linear-gradient(180deg,#fbf3e4_0%,#f1ede2_100%)] px-5 py-14 md:px-10 md:py-[72px] xl:px-24 xl:py-[100px]">
        <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6">
          {c.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={CARD}>
              <h2 id={`${s.id}-title`} className={H2}>
                {s.title}
              </h2>
              {s.contact ? <ReachUs /> : null}
              {s.body?.map((t) => (
                <p key={t} className={P}>
                  {t}
                </p>
              ))}
              {s.items ? (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {s.items.map((it) => (
                    <li key={it.title} className="flex flex-col gap-1">
                      <span className="font-sans text-[16px] font-bold text-[#1c2a21]">
                        {it.title}
                      </span>
                      <span className={P}>{it.text}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <Actions actions={s.actions} />
            </section>
          ))}
        </div>
      </section>
    </LandingShell>
  );
};

export default LandingContentPage;
