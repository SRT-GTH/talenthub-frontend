import { debug } from '../../../../utils/debug.js';
import Button from '../../../ui/Button.jsx';
import CenteredIconDialog from '../../../ui/CenteredIconDialog.jsx';
import { AlertIcon } from './SettingsIcons.jsx';
import { LEAVE_COPY } from './securityData.js';

const log = debug('LeaveOrganisationDialog');

/*
 * LeaveOrganisationDialog: confirm before leaving the organisation (Settings > Security > Danger zone). Same shell and buttons as the delete-account
 * and remove-teammate confirms (`ui/CenteredIconDialog`, amber alert tile, Cancel / red confirm). Props: onCancel, onConfirm.
 * Demo only: signed-in recruiters are sent to support for this (no endpoint yet).
 */
const DIALOG_BUTTON = '!h-[48px] !py-0';

const LeaveOrganisationDialog = ({ onCancel, onConfirm }) => (
  <CenteredIconDialog
    icon={<AlertIcon className="size-[28px]" />}
    iconTileClassName="bg-[#faf4e8] text-[#463409]"
    title={LEAVE_COPY.title}
    body={LEAVE_COPY.body}
    onClose={onCancel}
    footer={
      <>
        <Button variant="tertiary" className={DIALOG_BUTTON} onClick={onCancel}>
          {LEAVE_COPY.cancel}
        </Button>
        <Button
          variant="danger"
          size="sm"
          className={DIALOG_BUTTON}
          onClick={() => {
            log('confirm leave organisation');
            onConfirm();
          }}
        >
          {LEAVE_COPY.confirm}
        </Button>
      </>
    }
  />
);

export default LeaveOrganisationDialog;
