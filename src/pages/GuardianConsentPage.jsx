import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import NoticeScreen, { NoticeLink } from '../components/shared/NoticeScreen.jsx';
import PublicPageFrame from '../components/shared/PublicPageFrame.jsx';
import {
  apiMessage,
  guardianConsentAnswer,
  guardianConsentInfo,
} from '../services/institutionPortal.api.js';
import { debug } from '../utils/debug.js';

const log = debug('GuardianConsentPage');

// A malformed or unknown token comes back as a 4xx without a readable message ("Request failed with status code 422").
const BAD_LINK =
  'Check that you opened the whole link from the text or email. If it still doesn’t work, ask the school to send it again.';
const EXPIRED =
  'Consent links stop working after 30 days. Ask the school to send a new one; it only takes them a moment.';
// kind: 'bad-link' (the link itself is wrong), 'expired', 'error' (the lookup failed, try again)
const loadProblem = (err) => {
  const status = err?.response?.status;
  log.error('consent lookup failed:', status, err?.message);
  if (status === 410 || /expired/i.test(err?.response?.data?.message || ''))
    return { kind: 'expired', message: EXPIRED };
  if (status >= 400 && status < 500 && !err?.response?.data?.message)
    return { kind: 'bad-link', message: BAD_LINK };
  return { kind: 'error', message: apiMessage(err) };
};

/*
 * /guardian-consent/:token — public page a parent or guardian opens from the text or email a school sends for an under-18 on its roster.
 * GET /api/guardian-consent/:token shows the student's first name and the school; Agree / Decline answers once (POST, the token is single-purpose and
 * expires after 30 days). No GTH account is needed.
 * A link that cannot be used shows a NoticeScreen: broken (the whole link was not opened), expired, or the service did not answer (with Try again).
 * Preview them without a link: /guardian-consent/demo?state=bad-link | expired | error.
 */

const GuardianConsentPage = () => {
  const { token } = useParams();
  const [params] = useSearchParams();
  const demoState = token === 'demo' ? params.get('state') : null;
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState('');

  const load = useCallback(async () => {
    setError('');
    setProblem(null);
    if (demoState) {
      log('demo state', demoState);
      setProblem({
        kind: demoState,
        message:
          demoState === 'expired'
            ? EXPIRED
            : demoState === 'error'
              ? 'The service did not answer.'
              : BAD_LINK,
      });
      return;
    }
    try {
      const r = await guardianConsentInfo(token);
      setInfo(r);
      if (r.status === 'agreed' || r.status === 'declined') setAnswered(r.status);
    } catch (err) {
      setProblem(loadProblem(err));
    }
  }, [token, demoState]);

  useEffect(() => {
    load();
  }, [load]);

  const answer = async (decision) => {
    setBusy(true);
    setError('');
    try {
      const r = await guardianConsentAnswer(token, decision);
      setAnswered(r.status);
    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (problem) {
    const view = {
      'bad-link': { kind: 'warning', title: 'This link doesn’t work', retry: false },
      expired: { kind: 'expired', title: 'This consent link has expired', retry: false },
      error: { kind: 'expired', title: 'We couldn’t open this link', retry: true },
    }[problem.kind] ?? { kind: 'warning', title: 'This link doesn’t work', retry: false };
    return (
      <NoticeScreen
        kind={view.kind}
        title={view.title}
        message={
          view.retry ? `${problem.message} Check your connection and try again.` : problem.message
        }
        actions={
          view.retry ? (
            <button
              type="button"
              onClick={() => {
                log('retry consent lookup');
                load();
              }}
              className="h-[44px] cursor-pointer rounded-[10px] border-0 bg-[#387440] px-[18px] font-sans text-[15px] font-semibold text-white"
            >
              Try again
            </button>
          ) : (
            <NoticeLink to="/">Go to Ghana Talent Hub</NoticeLink>
          )
        }
      />
    );
  }

  return (
    <PublicPageFrame width="md">
      <p className="m-0 text-[13px] font-semibold tracking-[0.6px] text-[#387440] uppercase">
        Guardian consent
      </p>
      {!info ? (
        <p className="m-0 text-[14px] text-[#595959]">Loading…</p>
      ) : answered ? (
        <>
          <h1 className="m-0 text-[24px] leading-[30px] font-semibold text-[#1c2a21]">
            {answered === 'agreed' ? 'Thank you, you agreed' : 'You declined'}
          </h1>
          <p className="m-0 text-[15px] leading-[24px] text-[#4b5563]">
            {answered === 'agreed'
              ? `${info.school} can now see ${info.student}’s GTH profile and progress to support them. You can change your mind by contacting the school.`
              : `${info.school} won’t see ${info.student}’s GTH profile. ${info.student} stays on the school’s roster.`}
          </p>
        </>
      ) : (
        <>
          <h1 className="m-0 text-[24px] leading-[30px] font-semibold text-[#1c2a21]">
            {info.school} asks for your consent
          </h1>
          <p className="m-0 text-[15px] leading-[24px] text-[#4b5563]">
            {info.student} is on {info.school}’s student roster on Ghana Talent Hub. Because{' '}
            {info.student} is under 18, the school can see their GTH profile and progress only if a
            parent or guardian agrees. The school uses it to verify records, issue certificates and
            guide {info.student} towards opportunities.
          </p>
          {error ? (
            <p role="alert" className="m-0 text-[14px] text-[#902b20]">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-[10px]">
            <button
              type="button"
              disabled={busy}
              onClick={() => answer('agree')}
              className="h-[46px] cursor-pointer rounded-[10px] bg-[#387440] px-[20px] text-[15px] font-semibold text-white disabled:opacity-60"
            >
              I agree
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => answer('decline')}
              className="h-[46px] cursor-pointer rounded-[10px] border border-[#c7c9c4] bg-white px-[20px] text-[15px] font-semibold text-[#1c2a21] disabled:opacity-60"
            >
              I don’t agree
            </button>
          </div>
        </>
      )}
    </PublicPageFrame>
  );
};

export default GuardianConsentPage;
