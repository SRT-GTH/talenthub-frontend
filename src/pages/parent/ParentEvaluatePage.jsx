import { useSearchParams } from 'react-router-dom';
import ParentFrame from '../../components/sections/parent/ParentFrame.jsx';
import EvaluateEmpty from '../../components/sections/parent/evaluate/EvaluateEmpty.jsx';
import EvaluateLive from '../../components/sections/parent/evaluate/EvaluateLive.jsx';
import EvaluateStart from '../../components/sections/parent/evaluate/EvaluateStart.jsx';
import { useParentMe } from '../../components/sections/parent/live/parentLive.js';
import { debug } from '../../utils/debug.js';

const log = debug('ParentEvaluatePage');

/*
 * ParentEvaluatePage — /parent/evaluate (Figma canvas "Parent · 07 Evaluate my child" 10057:66837, section A · Start).
 *   (none)           PE-01  10034:147583  choose ward and type
 *   ?state=resume    PE-01b 10042:3332    continue where you left off
 *   ?state=none      PE-07  10042:3861    no ward to evaluate yet (sidebar shows "no ward linked yet")
 * Sections B-E: /parent/evaluate/questions and /parent/evaluate/result.
 * Live (signed-in parent, not a frame URL): a parent with wards gets the real flow (EvaluateLive on /api/parent/evaluations: start, questions,
 * send, result; the step is ?ev=<id>), one with none sees PE-07 (EvaluateEmpty, "Link a ward"). Never Emma's mock wards.
 */
const ParentEvaluatePage = () => {
  const [params] = useSearchParams();
  const state = params.get('state');
  const me = useParentMe();
  const noWards = me.live && me.status === 'ready' && !(me.data?.wards || []).length;
  log('render', { state, live: me.live, noWards });
  if (me.live) {
    return (
      <ParentFrame active="evaluate" sidebar="linked">
        {/* EvaluateLive loads its own data, so it starts while the parent's summary is still on its way. */}
        {noWards ? <EvaluateEmpty /> : me.status === 'error' ? null : <EvaluateLive />}
      </ParentFrame>
    );
  }
  return (
    <ParentFrame active="evaluate" sidebar={state === 'none' ? 'none' : 'linked'}>
      {state === 'none' ? <EvaluateEmpty /> : <EvaluateStart resume={state === 'resume'} />}
    </ParentFrame>
  );
};

export default ParentEvaluatePage;
