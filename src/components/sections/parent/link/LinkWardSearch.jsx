import { useEffect, useRef, useState } from 'react';
import { debug } from '../../../../utils/debug.js';
import ParentButton from '../ParentButton.jsx';
import LinkField from './LinkField.jsx';
import LinkMatchRow from './LinkMatchRow.jsx';
import LinkNoMatch from './LinkNoMatch.jsx';
import RelationChips from './RelationChips.jsx';
import { RELATIONS, SEARCH_COPY, findMatch, formatDob } from './data/linkWardData.js';

const log = debug('LinkWardSearch');

/*
 * LinkWardSearch — the search card of "Link another ward" (Figma PW-07 10034:141501, PW-07c 10052:2534; card 10034:142080): white, r24, #e7e7e7 hairline, soft shadow 0 5 17 (ink 3 %), p22, gap14.
 * Two fields side by side (name, date of birth), the Relationship chips, then the result: "1 match" + the row, or "No match yet" + the empty block.
 * Props: link (the useLinkWardState value: name, dob, rel, result, update), onSend, onOpenCode.
 * The result is derived from the typed values: nothing until the name and all 8 digits of the date are in; then a match when the mock child is found (`?result=none` forces "No match yet").
 * ⚠️ ASSUMPTION: Figma draws no explicit search button; results still appear as the form completes, and a "Search" button (no frame) checks the form: an empty or incomplete one shows its field errors (`?check=1` shows them at once), a complete one moves focus to the result. Below md the two fields stack.
 */
// A real date: 8 digits DDMMYYYY, a day that exists in that month, not in the future.
const validDob = (digits) => {
  if (digits.length !== 8) return false;
  const d = Number(digits.slice(0, 2));
  const m = Number(digits.slice(2, 4));
  const y = Number(digits.slice(4));
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d &&
    date <= new Date()
  );
};

const LinkWardSearch = ({ link, onSend, onOpenCode }) => {
  const { name, dob, rel, result: forced, check, update } = link;
  const [tried, setTried] = useState(check);
  const resultRef = useRef(null);
  const nameRef = useRef(null);
  const dobRef = useRef(null);
  const nameBad = name.trim().length === 0;
  const dobBad = !validDob(dob);
  const ready = !nameBad && dob.length === 8;
  const match = ready && !forced ? findMatch(name, dob) : null;
  const outcome = !ready ? 'idle' : match ? 'match' : 'none';

  useEffect(() => {
    log('result', { ready, outcome, rel: rel || '(none)' });
  }, [ready, outcome, rel]);

  // The Search button: an incomplete form shows its errors and focuses the first one; a complete form brings the result into view (the result also appears as the form completes).
  const search = () => {
    setTried(true);
    log('search', { nameBad, dobBad });
    if (nameBad) nameRef.current?.focus();
    else if (dobBad) dobRef.current?.focus();
    else resultRef.current?.focus();
  };

  return (
    <section
      aria-label="Search for your ward"
      className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-black-light bg-white p-[22px] shadow-[0_5px_17px_rgba(28,42,33,0.03)]"
    >
      <div className="flex flex-col gap-[14px] md:flex-row">
        <LinkField
          className="md:flex-1"
          ref={nameRef}
          label={SEARCH_COPY.nameLabel}
          hint={SEARCH_COPY.nameHint}
          error={tried && nameBad ? SEARCH_COPY.nameError : undefined}
          value={name}
          autoComplete="off"
          onChange={(v) => update({ name: v }, { replace: true })}
        />
        <LinkField
          className="md:flex-1"
          ref={dobRef}
          label={SEARCH_COPY.dobLabel}
          hint={SEARCH_COPY.dobHint}
          error={tried && dobBad ? SEARCH_COPY.dobError : undefined}
          value={formatDob(dob)}
          placeholder="DD / MM / YYYY"
          inputMode="numeric"
          autoComplete="off"
          onChange={(v) => update({ dob: v.replace(/\D/g, '').slice(0, 8) }, { replace: true })}
        />
      </div>

      <div className="flex flex-col gap-[14px]">
        <p className="m-0 font-sans text-[13px] leading-normal font-semibold text-neutral-darker">
          {SEARCH_COPY.relationLabel}
        </p>
        <RelationChips
          items={RELATIONS}
          value={rel}
          onChange={(id) => update({ rel: id }, { replace: true })}
        />
      </div>

      <div>
        <ParentButton onClick={search}>{SEARCH_COPY.search}</ParentButton>
      </div>

      {outcome !== 'idle' ? (
        <div className="flex flex-col gap-[14px]" aria-live="polite">
          <h2
            ref={resultRef}
            tabIndex={-1}
            className="m-0 font-sans outline-none text-[20px] leading-[25px] font-semibold tracking-[-0.1px] text-[#1c2a21]"
          >
            {outcome === 'match' ? SEARCH_COPY.matchOne : SEARCH_COPY.matchNone}
          </h2>
          {outcome === 'match' ? (
            <LinkMatchRow onSend={onSend} />
          ) : (
            <LinkNoMatch name={name.trim()} dob={dob} onHaveCode={onOpenCode} />
          )}
        </div>
      ) : null}
    </section>
  );
};

export default LinkWardSearch;
