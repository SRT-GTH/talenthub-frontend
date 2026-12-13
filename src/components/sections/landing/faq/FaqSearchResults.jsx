import { useState } from 'react';
import { Link } from 'react-router-dom';
import LandingFaqItem from '../shared/LandingFaqItem.jsx';
import Button from '../../../ui/Button.jsx';
import SupportWhatsAppButton from '../../../shared/SupportWhatsAppButton.jsx';
import { searchFaq } from './FaqData.js';
import { SUPPORT_EMAIL } from '../../../../utils/supportWhatsapp.js';
import { debug } from '../../../../utils/debug.js';

const log = debug('FaqSearchResults');

/*
 * FaqSearchResults — what the FAQ shows while the search field has text: the matching questions as one list (the same accordion cards as the topic
 * groups, each with its topic above it), a count line, and a "no answers" card that points to email, WhatsApp and the contact page.
 * Not drawn in Figma; built from the FAQ list pattern. The count line is a live region so a screen reader hears the result count.
 */
const FaqSearchResults = ({ query, onClear }) => {
  const results = searchFaq(query);
  const [openId, setOpenId] = useState(null);
  log('render', { length: query.length, results: results.length });

  return (
    <div
      id="faq-results"
      tabIndex={-1}
      className="flex min-w-0 flex-1 flex-col gap-6 outline-none xl:max-w-[1000px]"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2
          role="status"
          className="m-0 font-heading text-[clamp(22px,calc(16px+0.7vw),28px)] font-semibold leading-[1.2] text-[#1c2a21]"
        >
          {results.length
            ? `${results.length} ${results.length === 1 ? 'answer' : 'answers'} for “${query.trim()}”`
            : `No answers for “${query.trim()}”`}
        </h2>
        <button
          type="button"
          onClick={() => {
            log('clear search');
            onClear();
          }}
          className="min-h-[24px] cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#387440] underline"
        >
          Clear search
        </button>
      </div>
      {results.length ? (
        <ul className="m-0 flex list-none flex-col gap-6 p-0">
          {results.map((item) => (
            <li key={item.id} className="flex flex-col gap-2">
              <span className="font-sans text-[13px] font-bold uppercase tracking-[0.04em] text-[#595959]">
                {item.groupTitle}
              </span>
              <LandingFaqItem
                id={`result-${item.id}`}
                question={item.q}
                answer={item.a}
                open={openId === item.id}
                onToggle={() => setOpenId(openId === item.id ? null : item.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-[26px] border-[1.4px] border-[#1c2a21]/[.32] bg-[#fffdf7] p-6 shadow-[5px_5px_0_rgba(28,42,33,0.2),0_10px_24px_rgba(28,42,33,0.06)]">
          <p className="m-0 font-sans text-[16px] leading-[24px] text-[#1c2a21]">
            We couldn’t find an answer that matches. Try fewer or different words, or ask us
            directly.
          </p>
          <div className="flex flex-wrap items-start gap-3">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="no-underline">
              <Button variant="tertiary-subtle" size="md" tabIndex={-1}>
                Email us
              </Button>
            </a>
            <SupportWhatsAppButton />
            <Link to="/contact" className="no-underline">
              <Button variant="tertiary-subtle" size="md" tabIndex={-1}>
                Contact page
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaqSearchResults;
