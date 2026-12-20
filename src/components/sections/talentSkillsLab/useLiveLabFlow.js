import { useEffect, useMemo, useRef, useState } from 'react';
import { debug } from '../../../utils/debug.js';
import { answerLab, finishLab, playLab, restartLab } from '../../../services/skillsLab.api.js';
import ExtLabScreen from './labScreens/ExtLabScreen.jsx';
import { useLiveStreak } from '../talentStreak/useLiveStreak.js';
import { useLiveXp } from '../talentXp/useLiveXp.js';

const log = debug('useLiveLabFlow');

/*
 * useLiveLabFlow — the lab flow for the signed-in talent, built entirely from the API (no local flow file, so no answer
 * key ships in production). GET /skills-lab/labs/:labId/play starts or resumes the run and returns the screen copy
 * (`chrome`: header, sticker, results wording, refreshers, `screen: 'ext'`) and the questions WITHOUT answers. The flow
 * carries `live = { answer, finish, restart }`, which useLabAttempt uses so the server decides right / wrong.
 * `restart` ("Start over" on the details page, ?restart=1) abandons the open run first.
 * Returns { status: loading | ready | error | off, flow }.
 */
export const useLiveLabFlow = ({ labId, enabled, restart = false }) => {
  const [state, setState] = useState({
    status: enabled ? 'loading' : 'off',
    data: null,
    error: null,
  });
  const attemptRef = useRef(null);
  const liveXp = useLiveXp({ enabled });
  const liveStreak = useLiveStreak({ enabled });
  const xpTotal = liveXp.data?.total ?? 0;
  const streakDays = liveStreak.data?.summary?.current || null;

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    (restart ? restartLab(labId) : playLab(labId))
      .then((data) => {
        if (!alive) return;
        attemptRef.current = data.attempt.id;
        log('play', { labId, attempt: data.attempt.id, index: data.attempt.index });
        setState({ status: 'ready', data, error: null });
      })
      .catch((err) => {
        log('play failed', err?.response?.status || err?.message);
        if (alive)
          setState({
            status: 'error',
            data: null,
            error: err?.response?.status === 404 ? 'missing' : 'failed',
          });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `restart` only matters for the first load
  }, [labId, enabled]);

  const liveFlow = useMemo(() => {
    if (!enabled || state.status !== 'ready') return null;
    const { lab, questions, attempt, chrome = {} } = state.data;
    const { screen, ...copy } = chrome;
    return {
      ...copy,
      id: lab.id,
      title: copy.title ?? lab.title,
      headerTitle: copy.headerTitle ?? `Skills Lab · ${lab.title}`,
      subtitle: copy.subtitle ?? '',
      Screen: screen === 'ext' ? ExtLabScreen : undefined,
      total: lab.total,
      passMark: lab.passMark,
      // Round 2 (WP-R2-08): no XP per answer on screen. The lab pays when it is finished (the results modal shows
      // the server's figure), so a right answer can't promise "+10" that a run below the pass mark pays as 5.
      correctXp: 0,
      hintCost: lab.hintCost ?? 5,
      questions,
      // Resume where the server says. The header starts from the talent's XP total (XP ledger) and current streak; this
      // run's XP adds on top as answers are scored.
      session: { index: attempt.index, results: attempt.results, xp: xpTotal, streakDays },
      frames: {},
      live: {
        answer: (body) => answerLab(labId, { attemptId: attemptRef.current, ...body }),
        finish: () => finishLab(labId, attemptRef.current),
        restart: async () => {
          const data = await restartLab(labId);
          attemptRef.current = data.attempt.id;
          return data;
        },
      },
    };
  }, [enabled, state, labId, xpTotal, streakDays]);

  // The attempt reads flow.session once, so wait for the XP total (or its failure) before the lab starts.
  const xpPending = enabled && liveXp.status === 'loading';
  return {
    status: state.status === 'ready' && xpPending ? 'loading' : state.status,
    error: state.error,
    flow: xpPending ? null : liveFlow,
  };
};
