import { useEffect, useState } from 'react';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import { useUiStyle } from '../../../hooks/useUiStyle.js';
import PlayfulVoiceSettings from './PlayfulVoiceSettings.jsx';
import CareerBuddyVoiceAvatar from '../../shared/CareerBuddyVoiceAvatar.jsx';
import { cycleVoiceId, getVoiceById } from './careerBuddyVoices.js';

const log = debug('VoiceSettingsOverlay');

const ChevronIcon = ({ dir = 'left', className = '' }) => (
  <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
    <path
      d={dir === 'left' ? 'M17 8L11 14l6 6' : 'M11 8l6 6-6 6'}
      stroke="#111111"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Choose-a-voice overlay — Figma 5146:76230 / 76269.
 * Sol (left) / Bruce (right) / Tali (bottom) around the 200px mascot.
 */
const FocusedVoiceSettingsOverlay = ({ open, voiceId, onDone, onCancel }) => {
  const [draftId, setDraftId] = useState(voiceId);

  useEffect(() => {
    if (open) {
      setDraftId(voiceId);
      log('mount', { open, voiceId });
    }
  }, [open, voiceId]);

  if (!open) return null;

  const voice = getVoiceById(draftId);

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#f8f8f4]/95 max-lg:bg-[#f8f8f4] px-[clamp(1.5rem,4vw,3rem)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-settings-title"
    >
      <div className="flex w-full max-w-[481px] flex-col items-center gap-[clamp(2rem,5vw,4rem)]">
        <h2
          id="voice-settings-title"
          className="font-heading font-semibold text-center leading-[1.3] text-[#1c2a21]"
          style={{ fontSize: 'clamp(1.5rem, 2.01vw, 29px)' }}
        >
          Choose a voice
        </h2>

        <div className="relative flex w-full flex-col items-center">
          {/* Robot — Figma 5146:76286 200px (Frame 14220 voice mascot) */}
          <div className="relative z-[1] aspect-square w-[clamp(7.5rem,14vw,12.5rem)]">
            <CareerBuddyVoiceAvatar size={null} className="size-full" />
          </div>

          {/* Sol left, Bruce right, level with the lower edge of the mascot */}
          <div className="mt-[-10px] flex w-full items-start justify-between">
            <button
              type="button"
              onClick={() => {
                log('branch', { selectVoice: 'sol' });
                setDraftId('sol');
              }}
              className="flex min-w-[110px] flex-col items-center gap-2 text-center"
              aria-pressed={draftId === 'sol'}
            >
              <span
                className={classNames(
                  'font-heading font-semibold leading-none',
                  draftId === 'sol' ? 'text-[#111]' : 'text-[#111]/50'
                )}
                style={{ fontSize: 'clamp(1.125rem, 1.53vw, 22px)' }}
              >
                Sol
              </span>
              <span className="font-sans text-[16px] text-[#737373]">Savvy and relaxed</span>
            </button>
            <button
              type="button"
              onClick={() => {
                log('branch', { selectVoice: 'bruce' });
                setDraftId('bruce');
              }}
              className="flex min-w-[125px] flex-col items-center gap-2 text-center"
              aria-pressed={draftId === 'bruce'}
            >
              <span
                className={classNames(
                  'font-heading font-semibold leading-none',
                  draftId === 'bruce' ? 'text-[#111]' : 'text-[#111]/50'
                )}
                style={{ fontSize: 'clamp(1.125rem, 1.53vw, 22px)' }}
              >
                Bruce
              </span>
              <span className="font-sans text-[16px] text-[#737373]">Calm and affirming</span>
            </button>
          </div>

          <div className="mt-[clamp(0.5rem,1.5vw,1rem)] flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => {
                log('branch', { selectVoice: 'tali' });
                setDraftId('tali');
              }}
              className="flex flex-col items-center gap-1"
              aria-pressed={draftId === 'tali'}
            >
              <span
                className={classNames(
                  'font-heading font-semibold leading-none',
                  draftId === 'tali' ? 'text-[#111]' : 'text-[#111]/50'
                )}
                style={{ fontSize: 'clamp(1.125rem, 1.53vw, 22px)' }}
              >
                Tali
              </span>
              <span className="font-sans text-[16px] text-[#737373]">Jovial and cheerful</span>
            </button>

            <div className="flex items-center gap-[24px] pt-2">
              <button
                type="button"
                aria-label="Previous voice"
                onClick={() => {
                  const next = cycleVoiceId(draftId, 'prev');
                  log('branch', { cycle: 'prev', next });
                  setDraftId(next);
                }}
                className="flex size-7 items-center justify-center rounded-full bg-white max-lg:size-11"
              >
                <ChevronIcon dir="left" className="size-7" />
              </button>
              <button
                type="button"
                aria-label="Next voice"
                onClick={() => {
                  const next = cycleVoiceId(draftId, 'next');
                  log('branch', { cycle: 'next', next });
                  setDraftId(next);
                }}
                className="flex size-7 items-center justify-center rounded-full bg-white max-lg:size-11"
              >
                <ChevronIcon dir="right" className="size-7" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-[8px] max-sm:w-full">
          <button
            type="button"
            onClick={() => {
              log('branch', { done: draftId });
              onDone?.(draftId);
            }}
            className="inline-flex h-11 items-center justify-center rounded-[10px] border-2 border-[#2a5730] bg-brand-green px-[18px] font-sans text-[14px] font-medium text-white max-sm:flex-1"
          >
            Done
          </button>
          <button
            type="button"
            onClick={() => {
              log('branch', { cancel: true });
              onCancel?.();
            }}
            className="inline-flex h-11 items-center justify-center rounded-[14px] border-2 border-[#111] bg-white px-[18px] font-sans text-[14px] font-medium text-[#111] max-sm:w-11 max-sm:px-0"
          >
            <span className="max-sm:sr-only">Cancel</span>
            <svg
              viewBox="0 0 12 12"
              className="size-3 sm:hidden"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M2 2l8 8M10 2l-8 8" />
            </svg>
          </button>
        </div>
      </div>

      <p className="sr-only">Selected voice: {voice.name}</p>
    </div>
  );
};

/** Playful appearance renders its own picker (same props); Focused markup is untouched. */
const VoiceSettingsOverlay = (props) => {
  const { uiStyle } = useUiStyle();
  return uiStyle === 'playful' ? (
    <PlayfulVoiceSettings {...props} />
  ) : (
    <FocusedVoiceSettingsOverlay {...props} />
  );
};

export default VoiceSettingsOverlay;
