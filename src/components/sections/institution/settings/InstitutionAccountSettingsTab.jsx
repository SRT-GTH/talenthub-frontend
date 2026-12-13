import InlineState from '../../../ui/InlineState.jsx';
import SkeletonBlock from '../../../ui/SkeletonBlock.jsx';
import SettingsAppearance from '../../talentSettings/SettingsAppearance.jsx';
import SettingsSecurity from '../../talentSettings/SettingsSecurity.jsx';
import { useLiveSettings } from '../../talentSettings/useLiveSettings.js';
import { WarningIcon } from '../../../shared/assets.jsx';
import { debug } from '../../../../utils/debug.js';

const log = debug('InstitutionAccountSettingsTab');

/*
 * InstitutionAccountSettingsTab — the Appearance and Security and sign-in tabs of the institution Settings. Not drawn for the institution, so they reuse
 * the talent Settings pieces (SettingsAppearance, SettingsSecurity): both act on whoever is signed in through the shared account endpoints
 * (GET /settings/overview, PUT /settings/preferences, POST /settings/password, the sign-in sessions, the 2-step row).
 * While the account loads a skeleton shows; if it cannot load, an error card with Try again (no demo data is shown for a real school account).
 * Props: kind ('appearance' | 'security').
 */
const InstitutionAccountSettingsTab = ({ kind }) => {
  const live = useLiveSettings({ enabled: true });
  log('render', { kind, status: live?.status });

  if (!live || live.status === 'loading') {
    return (
      <div className="flex w-full flex-col gap-[16px]" role="status" aria-label="Loading settings">
        <SkeletonBlock className="h-[120px] w-full rounded-[20px]" />
        <SkeletonBlock className="h-[220px] w-full rounded-[20px]" />
      </div>
    );
  }
  if (live.status === 'error' || !live.overview) {
    return (
      <InlineState
        tone="danger"
        iconNode={<WarningIcon />}
        title="We couldn’t load these settings"
        actions={
          <button
            type="button"
            onClick={() => {
              log('retry');
              live.reload();
            }}
            className="h-[44px] cursor-pointer rounded-[10px] border-0 bg-[#387440] px-[18px] font-sans text-[15px] font-semibold text-white"
          >
            Try again
          </button>
        }
      >
        Check your connection and try again.
      </InlineState>
    );
  }
  const settings = { live, state: null, update: () => {} };
  return kind === 'appearance' ? (
    <SettingsAppearance settings={settings} />
  ) : (
    <SettingsSecurity settings={settings} />
  );
};

export default InstitutionAccountSettingsTab;
