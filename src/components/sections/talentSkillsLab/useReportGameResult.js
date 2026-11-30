import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { debug } from '../../../utils/debug.js';
import { postGameResult } from '../../../services/skillsLab.api.js';

const log = debug('useReportGameResult');

const plain = (v) =>
  Array.isArray(v) ? v.map((x) => (Array.isArray(x) ? x[0] : x)).join('') : String(v ?? '');

/*
 * Saves a finished game run for the signed-in talent (POST /skills-lab/games/:gameId/result): the server stores a game
 * session, and a passed skill game adds a Game-evidenced skill. Once per result object; nothing is sent for Figma frames
 * (`?f=`), `?demo=1`, or outside /skills-lab/games/:gameId.
 *   skill games       result.meta = { correct, total, passed } (buildGameResult)
 *   personality games result.title / traits (GameCompleteDialog copy)
 * Returns what the server wrote to the XP ledger for this result (Round 2 WP-R2-08): null when nothing is sent,
 * { status: 'pending' } while saving, { status: 'done', awarded, reason } (reason first_play | replay | no_xp), or
 * { status: 'failed' }. The results modal shows that figure (gameKitUtils.withServerXp), not a drawn total.
 */
export const useReportGameResult = (result, { kind = 'skill' } = {}) => {
  const { gameId } = useParams();
  const [params] = useSearchParams();
  const sent = useRef(null);
  const startedAt = useRef(Date.now());
  const [award, setAward] = useState(null);
  const skip = !gameId || params.get('f') || params.get('demo') === '1';

  useEffect(() => {
    if (skip || !result || sent.current === result) return;
    sent.current = result;
    const durationSeconds = Math.round((Date.now() - startedAt.current) / 1000);
    const body =
      kind === 'skill'
        ? { ...(result.meta ?? {}), durationSeconds }
        : {
            durationSeconds,
            playStyle: plain(result.title).slice(0, 120),
            traits: (result.traits ?? []).map((tr) => ({
              label: tr.label,
              chip: tr.chip,
              strong: Boolean(tr.strong),
            })),
          };
    log('report', gameId, body);
    const forResult = result;
    postGameResult(gameId, body)
      .then((res) =>
        setAward({
          for: forResult,
          status: 'done',
          awarded: res?.xpAward?.awarded ?? res?.xp ?? 0,
          reason: res?.xpAward?.reason ?? null,
        })
      )
      .catch((err) => {
        log('report failed', err?.response?.status || err?.message);
        setAward({ for: forResult, status: 'failed' });
      });
    startedAt.current = Date.now();
  }, [skip, result, kind, gameId]);

  if (skip || !result) return null;
  if (!award || award.for !== result) return { status: 'pending' };
  return award;
};
