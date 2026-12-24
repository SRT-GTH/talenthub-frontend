import { useEffect, useId, useRef, useState } from 'react';
import Button from './Button.jsx';

/*
 * ConfirmPasswordDialog: "Confirm it's you" before a download that holds identity details (ui/useDataDownload.jsx).
 * Props: busy, error (text), onCancel, onConfirm(password).
 */ const ConfirmPasswordDialog = ({ busy, error, onCancel, onConfirm }) => {
  const [password, setPassword] = useState('');
  const inputRef = useRef(null);
  const titleId = useId();
  const fieldId = useId();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(28,42,33,0.45)] p-[16px]">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={(e) => {
          e.preventDefault();
          if (password && !busy) onConfirm(password);
        }}
        className="flex w-full max-w-[440px] flex-col gap-[14px] rounded-[20px] bg-white p-[24px] shadow-[0_16px_40px_rgba(28,42,33,0.2)]"
      >
        <h2
          id={titleId}
          className="m-0 font-sans text-[20px] font-semibold leading-[1.2] text-[#1c2a21]"
        >
          Confirm it’s you
        </h2>
        <p className="m-0 font-sans text-[14px] leading-[1.45] text-[#595959]">
          Your download includes your Ghana Card number, date of birth and contact details. Enter
          your password to download it.
        </p>
        <label htmlFor={fieldId} className="font-sans text-[13px] font-semibold text-[#1c2a21]">
          Password
        </label>
        <input
          ref={inputRef}
          id={fieldId}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(error)}
          className="w-full rounded-[10px] border border-solid border-[#dfdfdc] px-[14px] py-[12px] font-sans text-[15px] text-[#1c2a21] outline-none focus:border-[#387440]"
        />
        {error ? (
          <p role="alert" className="m-0 font-sans text-[13.5px] font-medium text-[#c0392b]">
            {error}
          </p>
        ) : null}
        <div className="flex w-full items-center gap-[12px] pt-[4px]">
          <Button
            type="button"
            variant="tertiary"
            size="md"
            className="min-w-0 flex-1"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="min-w-0 flex-1"
            disabled={!password || busy}
          >
            {busy ? 'Preparing…' : 'Download'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ConfirmPasswordDialog;
