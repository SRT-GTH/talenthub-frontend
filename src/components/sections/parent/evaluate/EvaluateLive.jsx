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
import TabCard from '../wards/tabs/TabCard.jsx';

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

const ErrorLine = ({ children }) =>
  children ? (
    <p role="alert" className="m-0 font-sans text-[14px] leading-[20px] text-[#b42318]">
      {children}
    </p>
  ) : null;

/* One radio row (a child, a kind of evaluation, an answer). */
const Choice = ({ name, checked, onChange, disabled, children, hint }) => (
  <label
    className={`flex items-start gap-[12px] rounded-[14px] border border-solid px-[16px] py-[12px] ${
      checked ? 'border-[#387440] bg-[#f5f9f5]' : 'border-[#e7e7e7] bg-white'
    } ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
  >
    <input
      type="radio"
      name={name}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      className="mt-[4px] size-[16px] accent-[#387440]"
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

  useEffect(() => {
    let alive = true;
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
  }, []);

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

  if (!data) return error ? <ErrorLine>{error}</ErrorLine> : <p className={TEXT}>Loading…</p>;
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
        <TabCard title="Continue where you left off" gap={12}>
          {open.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-[12px]">
              <span className={TEXT}>
                {nameOf(e)} · {e.kindLabel} · {e.answered} of {e.total} answered
                {e.expiresAt ? ` · kept until ${day(e.expiresAt)}` : ''}
              </span>
              <button type="button" className={LINK} onClick={() => onOpen(e.id)}>
                Continue
              </button>
            </div>
          ))}
        </TabCard>
      ) : null}
      <TabCard title="Start an evaluation" gap={16}>
        <p className={TEXT}>
          Answer a short set of questions about your child. They see every answer first and can
          accept it or ask for a review before anything shows on their profile.
        </p>
        <fieldset className="m-0 flex min-w-0 flex-col gap-[8px] border-0 p-0">
          <legend className={`${LABEL} mb-[8px] p-0`}>Who are you evaluating?</legend>
          {wards.map((w) => (
            <Choice
              key={w.wardId}
              name="ward"
              checked={wardId === w.wardId}
              disabled={!w.eligible}
              onChange={() => setWardId(w.wardId)}
              hint={
                w.eligible ? null : `${w.firstName} ${BLOCKED[w.blockedReason] || BLOCKED.off}.`
              }
            >
              {label[w.wardId] || w.firstName}
            </Choice>
          ))}
        </fieldset>
        <fieldset className="m-0 flex min-w-0 flex-col gap-[8px] border-0 p-0">
          <legend className={`${LABEL} mb-[8px] p-0`}>What kind of evaluation?</legend>
          {(data.kinds || []).map((k) => (
            <Choice
              key={k.key}
              name="kind"
              checked={kind === k.key}
              onChange={() => setKind(k.key)}
              hint={`${k.count} questions`}
            >
              {k.label}
            </Choice>
          ))}
        </fieldset>
        <ErrorLine>{error}</ErrorLine>
        <div>
          <ParentButton onClick={start} disabled={busy || !wardId || !anyEligible}>
            {busy ? 'Starting…' : 'Start evaluation'}
          </ParentButton>
        </div>
      </TabCard>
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
const AnswerForm = ({ question, initial, saveLabel, busy, onSave, onBack }) => {
  const [value, setValue] = useState(initial?.value || '');
  const [comment, setComment] = useState(initial?.comment || '');
  return (
    <>
      <fieldset className="m-0 flex min-w-0 flex-col gap-[8px] border-0 p-0">
        <legend className="m-0 mb-[12px] p-0 font-sans text-[20px] leading-[28px] font-semibold text-[#1c2a21]">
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
        <span className={LABEL}>
          Add a note{' '}
          <span className="font-normal text-[#575755]">
            (optional, {comment.length} / {NOTE_MAX})
          </span>
        </span>
        <textarea
          rows={2}
          maxLength={NOTE_MAX}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full resize-none rounded-[10px] border border-solid border-[#cccccc] bg-white px-[16px] py-[12px] font-sans text-[14px] leading-[20px] text-[#1c2a21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
        />
      </label>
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

  return (
    <TabCard gap={18}>
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <span className="font-sans text-[12px] font-bold tracking-[0.88px] text-[#575755] uppercase">
          {evaluation.kindLabel} · {name} · Question {index + 1} of {questions.length}
        </span>
        <button type="button" className={LINK} onClick={onLeave}>
          Save and finish later
        </button>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index}
        aria-label="Questions answered"
        className="h-[7px] overflow-clip rounded-[4px] bg-[#ebf1ec]"
      >
        <span
          className="block h-[7px] rounded-[4px] bg-[#387440]"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>
      <AnswerForm
        key={q.id}
        question={q}
        initial={answers[q.id]}
        busy={busy}
        saveLabel={last ? `Send to ${name}` : 'Next'}
        onSave={save}
        onBack={index > 0 ? () => setIndex(index - 1) : null}
      />
      <ErrorLine>{error}</ErrorLine>
      {last ? (
        <p className={TEXT}>
          Once sent, your answers can’t be changed. {name} sees them first and decides what shows on
          their profile.
        </p>
      ) : null}
      <div className="border-t border-solid border-[#e7e7e7] pt-[14px]">
        {confirmDiscard ? (
          <span className="flex flex-wrap items-center gap-[14px]">
            <span className={TEXT}>Delete this evaluation and every answer in it?</span>
            <button
              type="button"
              className={`${LINK} !text-[#902b20]`}
              onClick={discard}
              disabled={busy}
            >
              Yes, discard it
            </button>
            <button type="button" className={LINK} onClick={() => setConfirmDiscard(false)}>
              Keep it
            </button>
          </span>
        ) : (
          <button
            type="button"
            className={`${LINK} !text-[#902b20]`}
            onClick={() => setConfirmDiscard(true)}
          >
            Discard this evaluation
          </button>
        )}
      </div>
    </TabCard>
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
  const stats = [
    ['On their profile', c.published],
    ['Waiting for their review', c.pending],
    ['Being reviewed by GTH', c.underReview],
    ['Removed', c.removed],
  ];
  return (
    <>
      <TabCard title={`${evaluation.kindLabel} · ${evaluation.statusLabel}`} gap={14}>
        <p className={TEXT}>
          Sent {day(evaluation.submittedAt)}. {name} reviews each answer.
          {evaluation.status === 'submitted' && evaluation.autoPublishScheduledFor
            ? ` Answers they haven’t reviewed by ${day(evaluation.autoPublishScheduledFor)} go on their profile.`
            : ''}
        </p>
        <dl className="m-0 grid grid-cols-2 gap-[10px] sm:grid-cols-4">
          {stats.map(([label, n]) => (
            <div
              key={label}
              className="flex flex-col rounded-[14px] bg-[#f7f8f4] px-[14px] py-[10px]"
            >
              <dd className="m-0 font-sans text-[22px] leading-[28px] font-semibold text-[#1c2a21]">
                {n || 0}
              </dd>
              <dt className="font-sans text-[12px] leading-[16px] text-[#575755]">{label}</dt>
            </div>
          ))}
        </dl>
      </TabCard>
      {(evaluation.revisions || []).map((r) => (
        <TabCard key={r.itemId} title="Please change this answer" gap={14}>
          {r.noteToParent ? <p className={TEXT}>Note from GTH: {r.noteToParent}</p> : null}
          <AnswerForm
            question={r.question}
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
  else if (!one) body = <p className={TEXT}>Loading…</p>;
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
      <h1 className={H1}>Evaluate my child</h1>
      {body}
    </div>
  );
};

export default EvaluateLive;
