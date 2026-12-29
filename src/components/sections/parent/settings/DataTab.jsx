import { useState } from 'react';
import { settingsError } from '../../../../services/settings.api.js';
import { useDataDownload } from '../../../ui/useDataDownload.jsx';
import { debug } from '../../../../utils/debug.js';
import LiveSaveStatus from '../../talentSettings/LiveSaveStatus.jsx';
import { useSaveAction } from '../../talentSettings/useSaveAction.js';
import {
  DeleteAccountButton,
  GroupCard,
  SettingRow,
  SettingsToggle,
} from '../../talentSettings/SettingsBUi.jsx';
import ParentButton from '../ParentButton.jsx';
import { DATA, STATUS_LINES } from './data/settingsData.js';

const log = debug('SettingsDataTab');

/*
 * DataTab — PS-05 "Settings · Data and account (parent)" (Figma 10046:3910): "Your data" (request a ZIP, download the ward progress report), "Take a break" (a switch) and the red-bordered
 * "Close my parent account" card whose button opens the confirm dialog (PS-07, `?modal=close-account`).
 * Props: onClose (opens the dialog), settings.live (signed-in parent).
 * Live: "Request download" downloads GET /settings/export (the account's data as JSON, the talent Settings endpoint; not the drawn ZIP by e-mail).
 * ⚠️ ASSUMPTION: "Download PDF" (ward progress report) and "Pause non-urgent notifications" have no endpoint: the PDF button says it is not available yet, the switch is local with a status line, in both modes. Status lines reproduce from `?status=` (settingsState).
 */
const DataTab = ({ onClose, settings }) => {
  const live = settings?.live || null;
  const [pause, setPause] = useState(!live && settings?.seed === 'break-on');
  const { busy, status, setStatus } = useSaveAction(
    live ? null : (STATUS_LINES[settings?.seed] ?? null)
  );

  // Live: asks for the password when the server wants it (ui/useDataDownload.jsx).
  const download = useDataDownload({
    onDone: () => setStatus({ tone: 'ok', text: 'Your data is downloading' }),
    onError: (err) => setStatus({ tone: 'error', text: settingsError(err) }),
  });

  const requestDownload = () => {
    if (!live) {
      log('request download (demo, nothing sent)');
      setStatus(STATUS_LINES['download-requested']);
      return;
    }
    log('download my data');
    setStatus(null);
    download.start();
  };

  return (
    <div className="flex w-full flex-col gap-[20px]" data-settings-section="data">
      {download.dialog}
      <GroupCard title={DATA.yourData.title} description={DATA.yourData.desc}>
        <SettingRow
          nowrapControl={false}
          title={DATA.yourData.download.title}
          description={DATA.yourData.download.desc}
          control={
            <ParentButton
              variant="secondary"
              disabled={busy || download.busy}
              onClick={requestDownload}
            >
              {DATA.yourData.download.cta}
            </ParentButton>
          }
        />
        <SettingRow
          top={false}
          nowrapControl={false}
          title={DATA.yourData.report.title}
          description={DATA.yourData.report.desc}
          control={
            <ParentButton
              variant="secondary"
              onClick={() => {
                log('download PDF: no endpoint, said so');
                setStatus(STATUS_LINES['report-unavailable']);
              }}
            >
              {DATA.yourData.report.cta}
            </ParentButton>
          }
        />
        <LiveSaveStatus status={status} className="pt-[8px]" />
      </GroupCard>

      <GroupCard title={DATA.pause.title}>
        <SettingRow
          top={false}
          title={DATA.pause.row}
          titleId="data-pause"
          description={DATA.pause.desc}
          control={
            <SettingsToggle
              labelledBy="data-pause"
              checked={pause}
              onChange={(v) => {
                log('pause non-urgent notifications (local, no endpoint):', v);
                setPause(v);
                setStatus(STATUS_LINES[v ? 'break-on' : 'break-off']);
              }}
            />
          }
        />
      </GroupCard>

      <GroupCard
        title={DATA.close.title}
        description={DATA.close.desc}
        danger="delete"
        gap="gap-[4px]"
      >
        <SettingRow
          top
          nowrapControl={false}
          title={DATA.close.row}
          description={DATA.close.rowDesc}
          control={
            <DeleteAccountButton
              onClick={() => {
                log('close parent account -> confirm dialog');
                onClose?.();
              }}
            >
              {DATA.close.cta}
            </DeleteAccountButton>
          }
        />
      </GroupCard>
    </div>
  );
};

export default DataTab;
