import { useState } from 'react';
import { downloadMyData, settingsError } from '../../services/settings.api.js';
import { debug } from '../../utils/debug.js';
import ConfirmPasswordDialog from './ConfirmPasswordDialog.jsx';

const log = debug('useDataDownload');

/*
 * "Download my data" for every account type (talent Settings › Data and account, parent Settings › Data,
 * recruiter Settings › Language and data). The file holds the person's Ghana Card number, date of birth and
 * contacts, so the server asks an account with a password to confirm it (403 PASSWORD_REQUIRED). The first
 * try sends nothing; only then does this ask for the password, so an account that signs in with a code
 * downloads in one click.
 *
 *   const download = useDataDownload({ onDone, onError });
 *   <button onClick={download.start} disabled={download.busy} />
 *   {download.dialog}
 */
const code = (err) => err?.response?.data?.type || err?.response?.data?.code || null;

export const useDataDownload = ({ onDone, onError } = {}) => {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(null);

  const attempt = async (password) => {
    setBusy(true);
    setError(null);
    try {
      const bytes = await downloadMyData(password);
      setAsking(false);
      onDone?.(bytes);
    } catch (err) {
      const c = code(err);
      log('download failed', c || err?.response?.status);
      if (c === 'PASSWORD_REQUIRED') setAsking(true);
      else if (asking || password) setError(settingsError(err, 'That didn’t work. Try again.'));
      else onError?.(err);
    } finally {
      setBusy(false);
    }
  };

  const dialog = asking ? (
    <ConfirmPasswordDialog
      busy={busy}
      error={error}
      onCancel={() => {
        setAsking(false);
        setError(null);
      }}
      onConfirm={(password) => attempt(password)}
    />
  ) : null;

  return { start: () => attempt(), busy, dialog };
};

export default useDataDownload;
