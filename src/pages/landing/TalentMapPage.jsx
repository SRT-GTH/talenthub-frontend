import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingShell from '../../components/sections/landing/shared/LandingShell.jsx';
import MapStage from '../../components/sections/landing/talentMap/MapStage.jsx';
import PrivacySection from '../../components/sections/landing/talentMap/PrivacySection.jsx';
import RankingsSection from '../../components/sections/landing/talentMap/RankingsSection.jsx';
import SkillsSection from '../../components/sections/landing/talentMap/SkillsSection.jsx';
import useScopedRoundedFont from '../../hooks/useScopedRoundedFont.js';
import { debug } from '../../utils/debug.js';

const log = debug('TalentMapPage');

/* P-07 v2 Talent map. Map stage → Rankings → Your skills on the map → Live, never personal → S10 → S11. */
const TalentMapPage = () => {
  const navigate = useNavigate();
  useScopedRoundedFont('data-public-ui');
  log('mount');

  // A spot on the skills preview flies the map above to that town.
  const showOnMap = useCallback(
    (city) => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      navigate({ search: `?city=${encodeURIComponent(city)}` }, { replace: true });
    },
    [navigate]
  );

  return (
    <LandingShell ctaLarge>
      <MapStage />
      <RankingsSection />
      <SkillsSection onSpot={showOnMap} />
      <PrivacySection />
    </LandingShell>
  );
};

export default TalentMapPage;
