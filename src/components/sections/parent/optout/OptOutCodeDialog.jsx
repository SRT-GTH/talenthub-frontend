import { useState } from 'react';
import { debug } from '../../../../utils/debug.js';
import DialogCard, { DialogCloseButton } from '../../../ui/DialogCard.jsx';
import ParentButton from '../ParentButton.jsx';
import ParentTextField from '../ParentTextField.jsx';
import { parentError, parentErrorCode } from '../../../../services/parent.api.js';
import { OPT_OUT_COPY } from './data/optOutData.js';

const log = debug('OptOutCodeDialog');

/*
 * OptOutCodeDialog — step 2 of "Opt out" and "Restore access" (US-7.2-03, Round 2 WP-R2-01): the parent types the 6-digit
 * code GTH emailed them (POST /parent-ward/opt-out/code). 3 wrong codes lock it for 15 minutes; the server's message says
 * how many tries are left. No Figma frame draws this step: it reuses the PO-01 / PO-03 dialog look (560 wide, r24, p32).
 * Props: ward ({ firstName, possessive }), purpose ('opt_out' | 'restore'), sentTo (masked address), onSubmit(code)
 * (async; throws the API error), onResend() (async; resolves { sentTo }), onClose.
 */
const OptOutCodeDialog = ({ ward, purpose, sentTo, onSubmit, onResend, onClose }) => {
  const copy = OPT_OUT_COPY.code;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [to, setTo] = useState(sentTo);
  const title = copy.title(ward, purpose);
  const ready = /^\d{6}$/.test(code);
  log('render', { ward: ward.id, purpose, ready, busy });

  const submit = async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    setInfo('');
    try {
      await onSubmit(code);
    } catch (err) {
      const kind = parentErrorCode(err);
      log('submit failed', { kind });
      setError(parentError(err));
      if (kind === 'OPTOUT_CODE_EXPIRED' || kind === 'OPTOUT_CODE_REQUIRED') setCode('');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    setInfo('');
    try {
      const res = await onResend();
      setTo(res?.sentTo || to);
      setCode('');
      setInfo(copy.resent(res?.sentTo || to));
    } catch (err) {
      setError(parentError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogCard
      label={title}
      onClose={onClose}
      width={560}
      padding={32}
      gap={16}
      focusCard={false}
      className="items-stretch max-sm:!p-[20px]"
    >
      <form onSubmit={submit} noValidate className="contents">
        <div className="flex items-start gap-[12px]">
          <div className="flex min-w-0 max-w-[440px] flex-1 flex-col gap-[6px]">
            <h2 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.13px] text-[#1c2a21]">
              {title}
            </h2>
            <p className="m-0 text-[15px] leading-normal text-[#575755]">{copy.intro(to)}</p>
          </div>
          <DialogCloseButton onClose={onClose} tone="grey" />
        </div>

        <ParentTextField
          label={copy.label}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          data-autofocus
          helperText={copy.help}
          error={error || undefined}
        />
        {info ? (
          <p role="status" className="m-0 text-[14px] leading-normal text-[#387440]">
            {info}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <button
            type="button"
            onClick={resend}
            disabled={busy}
            className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] font-semibold text-[#387440] underline underline-offset-2 disabled:cursor-default disabled:opacity-60"
          >
            {copy.resend}
          </button>
          <div className="flex flex-wrap items-center gap-[12px]">
            <ParentButton variant="secondary" onClick={onClose}>
              {copy.cancel}
            </ParentButton>
            <ParentButton
              type="submit"
              variant={purpose === 'restore' ? 'primary' : 'secondary'}
              disabled={!ready || busy}
              className={purpose === 'restore' ? undefined : '[&_span]:!text-[#c0392b]'}
            >
              {busy ? copy.checking : copy.confirm(ward, purpose)}
            </ParentButton>
          </div>
        </div>
      </form>
    </DialogCard>
  );
};

export default OptOutCodeDialog;
