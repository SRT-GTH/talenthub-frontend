import ParentFrame from '../../components/sections/parent/ParentFrame.jsx';
import MilestoneShared from '../../components/sections/parent/notifications/MilestoneShared.jsx';
import { useParentLiveMode } from '../../components/sections/parent/live/parentLive.js';
import ParentButton from '../../components/sections/parent/ParentButton.jsx';
import ParentStateCard from '../../components/sections/parent/states/ParentStateCard.jsx';

/*
 * ParentMilestonePage — /parent/notifications/milestone, Figma canvas 10057:67396 frames PN-03 10043:913 ("Abena wanted you to see this") and PN-03b 10056:156668 (`?toast=sent`, "Sent to Abena").
 * ⚠️ ASSUMPTION: the path is ours (Figma draws no URL); the sidebar keeps Notifications active because the page is reached from a notification.
 * Live (signed-in parent, not a frame URL): the backend has no milestone route, so the drawn sample ward (Abena) is never shown; the shared "not available" card points back to Notifications.
 * The sample page stays for the signed-out demo.
 */
const ParentMilestonePage = () => {
  const live = useParentLiveMode();
  return (
    <ParentFrame active="notifications">
      {live ? (
        <div className="mx-auto w-full max-w-[1329px]">
          <ParentStateCard
            role="status"
            title="This update isn’t available"
            actions={<ParentButton to="/parent/notifications">Back to notifications</ParentButton>}
          >
            Milestones your wards share with you will open here once they are linked to your
            account.
          </ParentStateCard>
        </div>
      ) : (
        <MilestoneShared />
      )}
    </ParentFrame>
  );
};

export default ParentMilestonePage;
