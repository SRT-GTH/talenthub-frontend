import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { debug } from '../../../../utils/debug.js';
import { parentError, parentErrorCode } from '../../../../services/parent.api.js';
import {
  answerEvaluation,
  discardEvaluation,
  fetchEvaluation,
  fetchEvaluations,
  reviseEvaluationItem,
  startEvaluation,
  submitEvaluation,
} from '../../../../services/parentEvaluations.api.js';
import ParentButton from '../ParentButton.jsx';
import checkIcon from '../../../../assets/parent/eval-check-circle.svg';
import clockIcon from '../../../../assets/parent/eval-time-clock.svg';
import TabCard from '../wards/tabs/TabCard.jsx';
import { WardTabError, WardTabLoading } from '../wards/WardStates.jsx';

const log = debug('EvaluateLive');

/*
 * EvaluateLive — "Evaluate my child" for a signed-in parent with at least one ward, on the real API
 * (services/parentEvaluations.api.js). One page, the step is in the URL:
 *   /parent/evaluate              choose a child and the kind of evaluation; evaluations in progress and sent ones
 *   /parent/evaluate?ev=<id>      in progress: one question at a time (each answer is saved as the parent moves on),
 *                                 then "Send to <child>"; sent: what was published, what waits, answers sent back
 * The drawn frames (PE-01 … PE-13) stay the signed-out design frames; this uses the same card, type and buttons.
 * Question counts, kinds, wording and options all come from the API. The parent sees counts only for anything the
 * child flagged (never which answer or why).
 */
const NOTE_MAX = 200;
const BLOCKED = {
  adult: 'is 18 or over, so you can no longer evaluate them',
  paused: 'has a paused account',
  off: 'can’t be evaluated right now',
};
const H1 =
  'm-0 font-sans text-[clamp(26px,1.97vw,34px)] leading-[1.2] font-semibold tracking-[-0.68px] text-[#1c2a21]';
const TEXT = 'm-0 font-sans text-[14px] leading-[1.45] text-[#575755]';
const LABEL = 'font-sans text-[15px] leading-[22px] font-medium text-[#1c2a21]';
const LINK =
  'cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#2a5730] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';
const day = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

const H20 =
  'm-0 font-sans text-[20px] leading-[1.25] font-semibold tracking-[-0.1px] text-[#1c2a21]';

/* Round avatar: the child's photo when the API sends one, else their initials. */
const Initials = ({ name, photo, size }) =>
  photo ? (
    <img
      src={photo}
      alt=""
      draggable="false"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-[#dfeadf] font-sans text-[13px] font-semibold text-[#2a5730]"
    >
      {String(name || '?')
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </span>
  );

const ErrorLine = ({ children }) =>
  children ? (
    <p role="alert" className="m-0 font-sans text-[14px] leading-[20px] text-[#b42318]">
      {children}
    </p>
  ) : null;

/* One radio row (a child, a kind of evaluation, an answer). */
const Choice = ({ name, checked, onChange, disabled, children, hint }) => (
  <label
    className={`flex items-center gap-[12px] rounded-[14px] border border-solid px-[16px] py-[12px] ${
      checked ? 'border-[#387440] bg-[#ebf1ec]' : 'border-[#e7e7e7] bg-white'
    } ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
  >
    <input
      type="radio"
      name={name}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      className="size-[16px] accent-[#387440]"
    />
    <span className="flex min-w-0 flex-col">
      <span className={LABEL}>{children}</span>
      {hint ? (
        <span className="font-sans text-[13px] leading-[19px] text-[#575755]">{hint}</span>
      ) : null}
    </span>
  </label>
);

/* ── Start: choose a child and a kind; lists what is in progress and what was sent ── */
const Start = ({ onOpen }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [wardId, setWardId] = useState('');
  const [kind, setKind] = useState('general');
  const [busy, setBusy] = useState(false);
  const [discarding, setDiscarding] = useState('');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    setError('');
    fetchEvaluations()
      .then((out) => {
        if (!alive) return;
        log('loaded', { wards: out?.wards?.length, evaluations: out?.evaluations?.length });
        setData(out);
        const first = (out?.wards || []).find((w) => w.eligible);
        if (first) setWardId(first.wardId);
      })
      .catch(
        (err) =>
          alive && setError(parentError(err, 'We couldn’t load evaluations. Refresh to try again.'))
      );
    return () => {
      alive = false;
    };
  }, [tries]);

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      const out = await startEvaluation({ wardId, kind });
      onOpen(out.evaluation.id);
    } catch (err) {
      // One open evaluation per child: carry on with it.
      const openId = err?.response?.data?.data?.evaluationId;
      if (parentErrorCode(err) === 'EVALUATION_ALREADY_PENDING' && openId) onOpen(openId);
      else setError(parentError(err, 'We couldn’t start the evaluation. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const discard = async (id) => {
    setBusy(true);
    setError('');
    try {
      await discardEvaluation(id);
      setData((d) => ({ ...d, evaluations: (d.evaluations || []).filter((x) => x.id !== id) }));
      setDiscarding('');
    } catch (err) {
      setError(parentError(err, 'We couldn’t discard the evaluation. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  if (!data)
    return error ? (
      <WardTabError
        title="We couldn’t load evaluations"
        message={error}
        onRetry={() => setTries((n) => n + 1)}
      />
    ) : (
      <WardTabLoading label="Loading evaluations" />
    );
  const wards = data.wards || [];
  const open = (data.evaluations || []).filter((e) => e.status === 'pending');
  const sent = (data.evaluations || []).filter((e) => e.status !== 'pending');
  const anyEligible = wards.some((w) => w.eligible);
  // Two children with the same first name: say which is which by age ("Ama, 13" / "Ama, 16").
  const label = wardLabels(wards);
  const nameOf = (e) => label[e.wardId] || e.wardFirstName || 'Your ward';
  return (
    <>
      {open.length ? (
        <section
          aria-label="Continue where you left off"
          className="flex flex-col gap-[14px] overflow-clip rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[24px] shadow-[0_5px_17px_rgba(28,42,33,0.03)]"
        >
          <p className="m-0 font-sans text-[10px] leading-[normal] font-bold tracking-[0.8px] text-[#387440] uppercase max-lg:text-[12px]">
            Continue where you left off
          </p>
          {open.map((e) => (
            <div key={e.id} className="flex flex-col gap-[10px]">
              <div className="flex min-h-[70px] items-center gap-[14px] max-md:flex-wrap">
                <Initials name={nameOf(e)} size={48} />
                <div className="flex min-w-0 flex-1 flex-col gap-[6px] max-md:basis-[calc(100%-62px)]">
                  <p className="m-0 font-sans text-[17px] leading-[normal] font-semibold text-[#1c2a21]">
                    {e.kindLabel} evaluation · {nameOf(e)}
                  </p>
                  <p className="m-0 font-sans text-[12.5px] leading-[normal] text-[#575755]">
                    {e.answered} of {e.total} answered
                    {e.expiresAt ? ` · kept until ${day(e.expiresAt)}` : ''}
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Evaluation progress"
                    aria-valuemin={0}
                    aria-valuemax={e.total}
                    aria-valuenow={e.answered}
                    className="h-[6px] w-full overflow-clip rounded-[3px] bg-[#ebf1ec]"
                  >
                    <div
                      className="h-[6px] rounded-[3px] bg-[#387440]"
                      style={{
                        width: `${e.total ? Math.round((e.answered / e.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
                {discarding === e.id ? (
                  <>
                    <span className="font-sans text-[14px] font-semibold text-[#1c2a21]">
                      Discard this evaluation?
                    </span>
                    <ParentButton variant="secondary" onClick={() => setDiscarding('')}>
                      Keep going
                    </ParentButton>
                    <ParentButton onClick={() => discard(e.id)} disabled={busy}>
                      {busy ? 'Discarding…' : 'Discard'}
                    </ParentButton>
                  </>
                ) : (
                  <>
                    <ParentButton variant="secondary" onClick={() => setDiscarding(e.id)}>
                      Discard
                    </ParentButton>
                    <ParentButton onClick={() => onOpen(e.id)}>Continue</ParentButton>
                  </>
                )}
              </div>
              <p className="m-0 font-sans text-[12px] leading-[normal] text-[#575755]">
                You can have one evaluation going per ward. Finish or discard this one to start a
                new one for {nameOf(e)}.
              </p>
            </div>
          ))}
        </section>
      ) : null}
      <section
        aria-label="Start an evaluation"
        className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[22px] shadow-[0_5px_17px_rgba(28,42,33,0.03)]"
      >
        <fieldset className="m-0 flex min-w-0 flex-col gap-[14px] border-0 p-0">
          <legend className={`${H20} mb-[14px] p-0`}>Who are you evaluating?</legend>
          <div className="flex flex-wrap items-start gap-[12px]">
            {wards.map((w) => (
              <label
                key={w.wardId}
                className={`flex items-center gap-[10px] rounded-[16px] border border-solid p-[14px] ${
                  wardId === w.wardId
                    ? 'border-[#387440] bg-[#ebf1ec]'
                    : 'border-[#e7e7e7] bg-white'
                } ${w.eligible ? 'cursor-pointer' : 'opacity-60'} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#387440]`}
              >
                <input
                  type="radio"
                  name="ward"
                  checked={wardId === w.wardId}
                  disabled={!w.eligible}
                  onChange={() => setWardId(w.wardId)}
                  className="sr-only"
                />
                <Initials name={w.name || w.firstName} photo={w.photo} size={36} />
                <span className="flex flex-col">
                  <span className="font-sans text-[15px] leading-[normal] font-semibold whitespace-nowrap text-[#1c2a21]">
                    {w.firstName}
                    {w.age != null ? ` · ${w.age}` : ''}
                  </span>
                  {w.eligible ? null : (
                    <span className="font-sans text-[12px] text-[#575755]">
                      {w.firstName} {BLOCKED[w.blockedReason] || BLOCKED.off}.
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 flex min-w-0 flex-col gap-[10px] border-0 p-0">
          <legend className={`${H20} mb-[14px] p-0`}>What kind of evaluation?</legend>
          {(data.kinds || []).map((k) => (
            <label
              key={k.key}
              className={`flex w-full cursor-pointer flex-col gap-[2px] rounded-[16px] border border-solid p-[16px] leading-[normal] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#387440] ${
                kind === k.key ? 'border-[#387440] bg-[#ebf1ec]' : 'border-[#e7e7e7] bg-white'
              }`}
            >
              <input
                type="radio"
                name="kind"
                checked={kind === k.key}
                onChange={() => setKind(k.key)}
                className="sr-only"
              />
              <span className="font-sans text-[15px] font-semibold text-[#1c2a21]">{k.label}</span>
              <span className="font-sans text-[13px] text-[#575755]">{k.count} questions</span>
            </label>
          ))}
        </fieldset>
        <ErrorLine>{error}</ErrorLine>
        <div>
          <ParentButton onClick={start} disabled={busy || !wardId || !anyEligible}>
            {busy ? 'Starting…' : 'Start evaluation'}
          </ParentButton>
        </div>
      </section>
      {sent.length ? (
        <TabCard title="Evaluations you sent" gap={12}>
          {sent.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-[12px]">
              <span className={TEXT}>
                {nameOf(e)} · {e.kindLabel} · {e.statusLabel}
                {e.submittedAt ? ` · sent ${day(e.submittedAt)}` : ''}
              </span>
              <button type="button" className={LINK} onClick={() => onOpen(e.id)}>
                See result
              </button>
            </div>
          ))}
        </TabCard>
      ) : null}
    </>
  );
};

/* One question: the options and an optional note. `onSave(value, comment)` resolves when stored. */
const AnswerForm = ({ question, initial, saveLabel, busy, name, onSave, onBack, footer }) => {
  const [value, setValue] = useState(initial?.value || '');
  const [comment, setComment] = useState(initial?.comment || '');
  return (
    <>
      {question.short ? (
        <p className="m-0 font-sans text-[10px] leading-[normal] font-bold tracking-[0.8px] text-[#387440] uppercase max-lg:text-[12px]">
          {question.short}
        </p>
      ) : null}
      <fieldset className="m-0 flex min-w-0 flex-col gap-[8px] border-0 p-0">
        <legend className="m-0 mb-[12px] p-0 font-sans text-[22px] leading-[28px] font-semibold tracking-[-0.1px] text-[#1c2a21]">
          {question.question}
        </legend>
        {(question.options || []).map((o) => (
          <Choice
            key={o.key}
            name={`q-${question.id}`}
            checked={value === String(o.key)}
            onChange={() => setValue(String(o.key))}
          >
            {o.label}
          </Choice>
        ))}
      </fieldset>
      <label className="flex flex-col gap-[6px]">
        <span className="font-sans text-[13px] leading-[normal] font-semibold text-[#1c2a21]">
          Add a note <span className="font-normal text-[#575755]">(optional)</span>
        </span>
        <textarea
          rows={2}
          maxLength={NOTE_MAX}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full resize-none rounded-[10px] border border-solid border-[#cccccc] bg-white px-[16px] py-[12px] font-sans text-[14px] leading-[20px] text-[#1c2a21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440] md:max-w-[520px]"
        />
        <span className="font-sans text-[12px] leading-[normal] text-[#575755]">
          Up to {NOTE_MAX} characters ({comment.length} used). {name} and recruiters can see notes.
        </span>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <div className="min-w-0">{footer}</div>
        <div className="flex flex-wrap items-center gap-[12px]">
          {onBack ? (
            <ParentButton variant="secondary" onClick={onBack} disabled={busy}>
              Back
            </ParentButton>
          ) : null}
          <ParentButton onClick={() => onSave(value, comment.trim())} disabled={busy || !value}>
            {busy ? 'Saving…' : saveLabel}
          </ParentButton>
        </div>
      </div>
    </>
  );
};

/* ── In progress: one question at a time, then send ── */
const Questions = ({ evaluation, questions, onSent, onLeave }) => {
  const [answers, setAnswers] = useState(evaluation.answers || {});
  const firstOpen = questions.findIndex((q) => !evaluation.answers?.[q.id]?.value);
  const [index, setIndex] = useState(firstOpen < 0 ? questions.length - 1 : firstOpen);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const q = questions[index];
  const last = index === questions.length - 1;
  const name = evaluation.wardFirstName || 'your child';

  const save = async (value, comment) => {
    setBusy(true);
    setError('');
    try {
      await answerEvaluation(evaluation.id, { questionId: q.id, value, comment });
      setAnswers((a) => ({ ...a, [q.id]: { value, comment } }));
      if (!last) setIndex(index + 1);
      else {
        const out = await submitEvaluation(evaluation.id);
        log('sent', out?.evaluation?.id);
        onSent();
      }
    } catch (err) {
      setError(parentError(err, 'We couldn’t save that answer. Try again.'));
    } finally {
      setBusy(false);
    }
  };
  const discard = async () => {
    setBusy(true);
    try {
      await discardEvaluation(evaluation.id);
      onLeave();
    } catch (err) {
      setError(parentError(err, 'We couldn’t discard the evaluation. Try again.'));
      setBusy(false);
    }
  };

  const footer = confirmDiscard ? (
    <span className="flex flex-wrap items-center gap-[14px]">
      <span className={TEXT}>Delete this evaluation and every answer in it?</span>
      <button type="button" className={`${LINK} !text-[#902b20]`} onClick={discard} disabled={busy}>
        Yes, discard it
      </button>
      <button type="button" className={LINK} onClick={() => setConfirmDiscard(false)}>
        Keep it
      </button>
    </span>
  ) : (
    <span className="flex flex-wrap items-center gap-[8px] font-sans text-[12px] text-[#575755]">
      Your answers save as you go
      <span aria-hidden="true">·</span>
      <button type="button" className={LINK} onClick={onLeave}>
        Save and finish later
      </button>
      <span aria-hidden="true">·</span>
      <button
        type="button"
        className={`${LINK} !text-[#902b20]`}
        onClick={() => setConfirmDiscard(true)}
      >
        Discard evaluation
      </button>
    </span>
  );

  return (
    <>
      <div className="flex flex-col gap-[3px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          <h1 className={H1}>Evaluating {name}</h1>
          <span className="rounded-full bg-[#ebf1ec] px-[10px] py-[4px] font-sans text-[12px] leading-[normal] font-semibold text-[#2a5730]">
            Question {index + 1} of {questions.length}
          </span>
        </div>
        <p className="m-0 font-sans text-[14px] leading-[22px] text-[#999]">
          {evaluation.kindLabel} evaluation · your answers save automatically
        </p>
      </div>
      <section className="flex flex-col gap-[18px] overflow-clip rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[24px] shadow-[0_5px_17px_rgba(28,42,33,0.03)]">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={index}
          aria-label="Questions answered"
          className="h-[6px] overflow-clip rounded-[3px] bg-[#ebf1ec]"
        >
          <span
            className="block h-[6px] rounded-[3px] bg-[#387440]"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>
        <AnswerForm
          key={q.id}
          question={q}
          initial={answers[q.id]}
          busy={busy}
          name={name}
          saveLabel={last ? `Send to ${name}` : 'Next question'}
          onSave={save}
          onBack={index > 0 ? () => setIndex(index - 1) : null}
          footer={footer}
        />
        <ErrorLine>{error}</ErrorLine>
        {last ? (
          <p className={TEXT}>
            Once sent, your answers can’t be changed. {name} sees them first and decides what shows
            on their profile.
          </p>
        ) : null}
      </section>
    </>
  );
};

/* ── Sent: counts, what was published, answers a moderator sent back ── */
const Result = ({ evaluation, otherWards, onChanged, onLeave }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const c = evaluation.counts || {};
  const name = evaluation.wardFirstName || 'Your child';
  const revise = async (itemId, value, comment) => {
    setBusy(true);
    setError('');
    try {
      await reviseEvaluationItem(evaluation.id, itemId, { value, comment });
      onChanged();
    } catch (err) {
      setError(parentError(err, 'We couldn’t save that change. Try again.'));
    } finally {
      setBusy(false);
    }
  };
  const rows = [
    ...(evaluation.published || []).map((p) => ({
      key: p.itemId,
      icon: checkIcon,
      title: p.short || p.question,
      sub: 'Published',
      pill: 'On profile',
    })),
    ...Array.from({ length: c.underReview || 0 }, (_, i) => ({
      key: `review-${i}`,
      icon: clockIcon,
      title: 'Item under review',
      sub: `Flagged by ${name} · with moderation`,
      pill: 'Under review',
    })),
  ];
  const when = day(evaluation.reviewedAt || evaluation.submittedAt);
  const heading =
    c.published || c.underReview
      ? `${c.published || 0} ${c.published === 1 ? 'item' : 'items'} published, ${c.underReview || 0} under review`
      : `${evaluation.kindLabel} · ${evaluation.statusLabel}`;
  return (
    <>
      <section className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[24px] shadow-[0_5px_17px_rgba(28,42,33,0.03)]">
        <span className="self-start rounded-full bg-[#ebf1ec] px-[12px] py-[5px] font-sans text-[12px] leading-[normal] font-semibold text-[#2a5730]">
          {evaluation.status === 'reviewed'
            ? `${name} reviewed your evaluation · ${when}`
            : `${evaluation.kindLabel} · sent ${when}`}
        </span>
        <h2 className="m-0 font-sans text-[24px] leading-[1.25] font-semibold tracking-[-0.2px] text-[#1c2a21]">
          {heading}
        </h2>
        <p className={TEXT}>
          {name} reviews each answer. Accepted items show on their profile as “Parent evaluation”.
          {c.underReview
            ? ` ${c.underReview} ${c.underReview === 1 ? 'item is' : 'items are'} with our team because ${name} flagged ${c.underReview === 1 ? 'it' : 'them'}. We don’t share their reasons, to protect their privacy. You’ll hear the outcome.`
            : ''}
          {evaluation.status === 'submitted' && evaluation.autoPublishScheduledFor
            ? ` Answers they haven’t reviewed by ${day(evaluation.autoPublishScheduledFor)} go on their profile.`
            : ''}
          {c.pending ? ` ${c.pending} waiting for ${name}.` : ''}
          {c.removed ? ` ${c.removed} removed.` : ''}
        </p>
        {rows.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {rows.map((r) => (
              <li
                key={r.key}
                className="flex items-center gap-[14px] border-0 border-t border-solid border-[#e7e7e7] py-[14px]"
              >
                <span className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#ebf1ec]">
                  <img src={r.icon} alt="" draggable="false" className="size-[18px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className="font-sans text-[14px] leading-[normal] font-semibold text-[#1c2a21]">
                    {r.title}
                  </span>
                  <span className="font-sans text-[12px] leading-[normal] text-[#575755]">
                    {r.sub}
                  </span>
                </span>
                <span className="shrink-0 rounded-full border border-solid border-[#d6e2d7] bg-[#ebf1ec] px-[12px] py-[5px] font-sans text-[12px] font-semibold text-[#2a5730]">
                  {r.pill}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      {(evaluation.revisions || []).map((r) => (
        <TabCard key={r.itemId} title="Please change this answer" gap={14}>
          {r.noteToParent ? <p className={TEXT}>Note from GTH: {r.noteToParent}</p> : null}
          <AnswerForm
            question={r.question}
            name={name}
            initial={r.answer}
            busy={busy}
            saveLabel="Send the new answer"
            onSave={(value, comment) => revise(r.itemId, value, comment)}
          />
        </TabCard>
      ))}
      <ErrorLine>{error}</ErrorLine>
      {(evaluation.published || []).length ? (
        <TabCard title="On their profile" gap={12}>
          {evaluation.published.map((p) => (
            <div key={p.itemId} className="flex flex-col gap-[2px]">
              <span className="font-sans text-[13px] leading-[19px] text-[#575755]">
                {p.question}
              </span>
              <span className={LABEL}>{p.answer}</span>
              {p.comment ? <span className={TEXT}>“{p.comment}”</span> : null}
            </div>
          ))}
        </TabCard>
      ) : null}
      <div className="flex flex-wrap gap-[12px]">
        <ParentButton variant="secondary" onClick={onLeave}>
          {(otherWards || []).length ? 'Evaluate another child' : 'Back to Evaluate my child'}
        </ParentButton>
      </div>
    </>
  );
};

/*
 * What to call each ward in a list: the first name, plus the age when another ward has the same first name
 * (⚠️ ASSUMPTION: age is the only other fact the evaluations API gives about a ward; same name and same age stay alike).
 */
const wardLabels = (wards = []) => {
  const count = {};
  wards.forEach((w) => {
    const k = String(w.firstName || '')
      .trim()
      .toLowerCase();
    count[k] = (count[k] || 0) + 1;
  });
  return Object.fromEntries(
    wards.map((w) => {
      const shared =
        count[
          String(w.firstName || '')
            .trim()
            .toLowerCase()
        ] > 1;
      return [w.wardId, shared && w.age != null ? `${w.firstName}, ${w.age}` : w.firstName];
    })
  );
};

const EvaluateLive = () => {
  const [params, setParams] = useSearchParams();
  const evId = params.get('ev');
  const [one, setOne] = useState(null); // { evaluation, questions, otherWards } for ?ev
  const [error, setError] = useState('');
  const open = useCallback((id) => setParams(id ? { ev: id } : {}), [setParams]);

  const load = useCallback(() => {
    if (!evId) return undefined;
    let alive = true;
    setOne(null);
    setError('');
    fetchEvaluation(evId)
      .then((out) => alive && setOne(out))
      .catch((err) => {
        if (!alive) return;
        log.error('load failed:', err?.response?.status || err?.message);
        setError(
          err?.response?.status === 410
            ? 'This evaluation was left too long and has been deleted. You can start a new one.'
            : parentError(err, 'We couldn’t load this evaluation.')
        );
      });
    return () => {
      alive = false;
    };
  }, [evId]);
  useEffect(() => load(), [load]);

  const inQuestions =
    Boolean(evId && one && !error) &&
    one.evaluation.status === 'pending' &&
    (one.questions || []).length > 0;
  let body;
  if (!evId) body = <Start onOpen={open} />;
  else if (error)
    body = (
      <TabCard gap={14}>
        <ErrorLine>{error}</ErrorLine>
        <div>
          <ParentButton variant="secondary" onClick={() => open(null)}>
            Back to Evaluate my child
          </ParentButton>
        </div>
      </TabCard>
    );
  else if (!one) body = <WardTabLoading label="Loading the evaluation" />;
  else if (one.evaluation.status === 'pending' && (one.questions || []).length)
    body = (
      <Questions
        key={one.evaluation.id}
        evaluation={one.evaluation}
        questions={one.questions}
        onSent={load}
        onLeave={() => open(null)}
      />
    );
  else
    body = (
      <Result
        evaluation={one.evaluation}
        otherWards={one.otherWards}
        onChanged={load}
        onLeave={() => open(null)}
      />
    );

  return (
    <div className="mx-auto flex w-full max-w-[1329px] flex-col gap-[24px]">
      {inQuestions ? null : (
        <div className="flex flex-col gap-[3px]">
          <h1 className={H1}>Evaluate my child</h1>
          <p className="m-0 font-sans text-[16px] leading-[24px] tracking-[0.2px] text-[#999]">
            Add a parent’s view to your ward’s profile. They review it before it shows.
          </p>
        </div>
      )}
      {body}
    </div>
  );
};

export default EvaluateLive;
