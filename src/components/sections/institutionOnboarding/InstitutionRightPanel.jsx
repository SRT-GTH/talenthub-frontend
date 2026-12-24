import { useState } from 'react';
import OnboardingPanel from '../../shared/OnboardingPanel.jsx';
import RoleTutorialModal from '../../shared/RoleTutorialModal.jsx';
import studentsGroupPhoto from '../../../assets/hero/Students using GTH on phone.webp';
import institutionSoloStudent from '../../../assets/hero/institution-solo-student.webp';
import { debug } from '../../../utils/debug.js';

const log = debug('InstitutionRightPanel');

/*
 * InstitutionRightPanel: the green right column of the institution bulk wizard (Figma 2971:68519, 739 x 973).
 * Built on the shared OnboardingPanel. Sizes are px / 739 as `cqw`, so the composition scales with the column.
 * Large card upright (2971:68890), small card tilted right (2971:68896), medium card tilted left (2971:68893).
 */

const cq = (px) => `${((px / 739) * 100).toFixed(4)}cqw`;
const CARD = {
  aspectRatio: '1',
  borderWidth: `max(4px, ${cq(10)})`,
  borderRadius: cq(40),
  boxShadow: `0 ${cq(16)} ${cq(24)} ${cq(-6)} rgba(27,36,44,0.16), 0 ${cq(2)} ${cq(2)} ${cq(-1)} rgba(27,36,44,0.04)`,
};

const PHOTO_CARDS = [
  {
    ...CARD,
    photo: studentsGroupPhoto,
    centerX: '48.7%',
    centerY: '44.4%',
    rotate: 'rotate(0deg)',
    width: '76.3%',
    borderColor: '#eedeb8',
  },
  {
    ...CARD,
    photo: institutionSoloStudent,
    centerX: '77.6%',
    centerY: '17.8%',
    // Figma mirrors this photo.
    rotate: 'rotate(-167deg) scaleY(-1)',
    width: '26.5%',
    borderColor: '#c1d4c4',
  },
  {
    ...CARD,
    photo: institutionSoloStudent,
    centerX: '22.6%',
    centerY: '72%',
    rotate: 'rotate(-13deg)',
    width: '34.5%',
    borderColor: '#c1d4c4',
  },
];

/** `showWatchTutorial`: the play button, off on the guide screen (Figma draws it from step 01 on, 2972:70224). */
const InstitutionRightPanel = ({ showWatchTutorial = false }) => {
  log('mount', { showWatchTutorial });
  // The Watch Tutorial button opens the institution sign-up tutorial (copy is ⚠️ ASSUMPTION, see shared/roleTutorials.js).
  const [tutorialOpen, setTutorialOpen] = useState(false);

  return (
    <>
      <OnboardingPanel
        ellipseTopRightColor="#F7EFDD"
        ellipseBottomLeftColor="#F9EBEA"
        ellipseAlpha={50}
        ellipseBlurTopRight={cq(100)}
        ellipseBlurBottomLeft={cq(150)}
        panelWidth="clamp(360px, 42.77vw, 739px)"
        showBlElement={false}
        gridStyle={{
          left: '51.83%',
          top: '58.8%',
          width: '48.44%',
          height: '41.6%',
          rotate: '180deg',
        }}
        photoCards={PHOTO_CARDS}
        showWatchTutorial={showWatchTutorial}
        tutorialShowLabel={false}
        tutorialPlacement={{ right: cq(57), bottom: cq(40) }}
        onWatchTutorial={() => {
          log('watch tutorial clicked');
          setTutorialOpen(true);
        }}
      />
      <RoleTutorialModal
        role="institution"
        isOpen={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />
    </>
  );
};

export default InstitutionRightPanel;
