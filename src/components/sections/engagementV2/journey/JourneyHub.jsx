import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '../../../../hooks/useMediaQuery.js';
import { debug } from '../../../../utils/debug.js';
import EngagementStageFrame from '../../engagementShell/EngagementStageFrame.jsx';
import { MILESTONES } from './journeyData.js';
import { buildJourneyModel, milestoneModalFor } from './journeyModel.js';
import { useLiveJourney } from '../../engagementShell/useLiveJourney.js';
import { useJourneyState } from './journeyState.js';
import JourneyHero from './JourneyHero.jsx';
import JourneyMapCanvas from './JourneyMapCanvas.jsx';
import JourneyMapTall from './JourneyMapTall.jsx';
import JourneyRail, { UpNext } from './JourneyRail.jsx';
import MilestoneModal from './MilestoneModal.jsx';

const SHARE_CARD_ROUTE = '/profile?card=pick';
import ModePickerModal from './ModePickerModal.jsx';

const log = debug('JourneyHub');

/*
 * JourneyHub — the whole journey screen (J-01 … J-07). The four routed pages only choose defaults:
 *   JourneyMapPage            defaults {}                      /profile/engagement
 *   MilestoneDiscoverablePage defaults {done:3, milestone:1}   /profile/engagement/milestone
 *   MilestoneTop20Page        defaults {done:6, milestone:2}   /profile/engagement/milestone/top-20
 *   MilestoneTopTalentPage    defaults {done:9, milestone:3}   /profile/engagement/milestone/top-talent
 * `children` render over the map (the Upload my CV dialogs sit on this screen). See journeyState.js for the URL contract.
 */
const JourneyHub = ({ defaults, children = null }) => {
  const navigate = useNavigate();
  const s = useJourneyState({ defaults });
  const live = useLiveJourney();
  const liveOn = Boolean(live) && !s.doneFromUrl;
  const model = useMemo(() => buildJourneyModel(liveOn ? live : s.done), [liveOn, live, s.done]);
  // Live progress only celebrates a milestone the talent has actually reached (a stage flow may route here early).
  const milestone =
    s.milestone && (!liveOn || model.done >= model.milestones[s.milestone - 1].at)
      ? s.milestone
      : 0;
  const wide = useMediaQuery('(min-width: 1024px)');
  // Side by side as drawn (Figma 7640:13290); below 1180px the map alone fills the row, so it never stops short of the edge.
  const twoCol = useMediaQuery('(min-width: 1180px)');
  const phone = !useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    log('state', {
      done: s.done,
      hover: s.hover,
      modal: s.modal,
      milestone: s.milestone,
      toast: s.toast,
    });
  }, [s.done, s.hover, s.modal, s.milestone, s.toast]);

  const closeMilestone = () => {
    log('close milestone', milestone);
    const qs = new URLSearchParams(liveOn ? {} : { done: String(s.done) });
    if (milestone === 1) qs.set('toast', '1');
    navigate(`/profile/engagement?${qs.toString()}`);
  };
  const pickMode = (id) => {
    log('mode picked', id);
    if (id === 'chat') navigate('/profile/filling/career-buddy');
    else if (id === 'cv') navigate('/profile/filling/cv');
    // Fill it in myself: open the stage the map says is next (just close when every stage is done).
    else if (model.current?.route) navigate(model.current.route);
    else s.update({ modal: null });
  };

  return (
    <EngagementStageFrame
      stageId={null}
      footer={false}
      showStageBar={false}
      showChangeInputMode={false}
      onChangeInputMode={() => s.update({ modal: 'add-work' })}
    >
      <JourneyHero model={model} />
      <main
        className="mx-auto grid w-full max-w-[1728px] items-start gap-[24px] pl-[clamp(16px,3.7vw,64px)] pr-[clamp(16px,2.3vw,40px)] pb-[clamp(24px,4vw,70px)] pt-[clamp(16px,1.85vw,32px)]"
        style={{
          gridTemplateColumns: twoCol ? 'minmax(0,1112fr) minmax(360px,488fr)' : 'minmax(0,1fr)',
        }}
      >
        {/* On phones the next step comes first; the map is long there. */}
        {phone ? <UpNext model={model} /> : null}
        <div className="min-w-0">
          {wide ? (
            <JourneyMapCanvas
              model={model}
              hoverId={s.hover}
              onHover={(id) => s.update({ hover: id })}
              toast={s.toast ? MILESTONES[0].toast : null}
              onToast={() => s.update({ toast: false })}
            />
          ) : (
            <JourneyMapTall model={model} />
          )}
        </div>
        <div className="min-w-0">
          <JourneyRail
            model={model}
            hoverFrame={Boolean(s.hover)}
            layout={twoCol ? 'rail' : phone ? 'stack' : 'wrap'}
          />
        </div>
      </main>
      {s.modal === 'add-work' ? (
        <ModePickerModal onClose={() => s.update({ modal: null })} onPick={pickMode} />
      ) : null}
      {children}
      {milestone ? (
        <MilestoneModal
          n={milestone}
          copy={milestoneModalFor(milestone, model)}
          onClose={closeMilestone}
          onShare={() => {
            // Figma draws no share flow from the milestone pop-ups (no prototype link on "Share it" / "Share my card").
            // ⚠️ ASSUMPTION: the profile share-card builder (SC-01 "Pick a look"), the app's way to share a profile card.
            log('milestone share ->', SHARE_CARD_ROUTE, { milestone });
            navigate(SHARE_CARD_ROUTE);
          }}
          onPrimary={(to) => navigate(to)}
        />
      ) : null}
    </EngagementStageFrame>
  );
};

export default JourneyHub;
