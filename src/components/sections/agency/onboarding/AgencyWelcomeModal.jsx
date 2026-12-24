import { useEffect } from 'react';
import { debug } from '../../../../utils/debug.js';
import celebrate from '../../../../assets/agency/onboarding/celebrate-spot.webp';
import {
  AgArrowRight,
  AgClose,
  AgEye,
  AgGlobe,
  AgPlay,
  AgTrendUp,
  AgTrophy,
} from '../home/agencyHomeIcons.jsx';
import AgencyDialog from './AgencyDialog.jsx';
import { WELCOME } from './data/agencyOnboardingData.js';

const log = debug('AgencyWelcomeModal');

const ICONS = { eye: AgEye, trendUp: AgTrendUp, trophy: AgTrophy, play: AgPlay, globe: AgGlobe };

/*
 * AgencyWelcomeModal — "Akwaaba" welcome (Figma 11.4.1e 8607:3674 "Welcome modal"): 640 wide, white, 1px ink@.10, r28, p 0/0/28, gap 18, over the #0b1a0f 60 % scrim.
 * 170 high green art with the 104 round celebrate tile, heading (Bricolage 30/36 600, second half green) + 15/22 #595959 text, three milestone cards
 * (#f8f8f4, 1px #e7e7e7, r16), "Take the 30-second tour" (green shelf button) + "Look around first", then three text links (13/16 600 #387440).
 * The 36 round close button sits top right. The card scrolls inside the viewport when the screen is short.
 * The three extras close the welcome and open the top-bar panel of the same name (language · accessibility · help).
 * Props: firstName, agencyName, onClose, onTour, onExtra(panel id).
 */

const AgencyWelcomeModal = ({ firstName, agencyName, onClose, onTour, onExtra }) => {
  useEffect(() => {
    log('mount');
  }, []);
  const [head, tail] = WELCOME.title;
  return (
    <AgencyDialog
      label="Welcome to Ghana Talent Hub"
      onClose={onClose}
      panelClassName="w-[min(640px,calc(100vw-32px))]"
    >
      <div className="flex max-h-[calc(100dvh-32px)] flex-col gap-[18px] overflow-x-hidden overflow-y-auto rounded-[28px] border border-solid border-[#1c2a21]/10 bg-white pb-[28px] shadow-[0_1px_2px_rgba(15,15,10,0.05),0_2px_8px_rgba(15,15,10,0.08)]">
        <div className="relative flex h-[170px] shrink-0 items-center justify-center bg-[linear-gradient(135deg,#1f4a2b_14.6%,#3f7f4c_85.4%)]">
          <span className="grid size-[104px] place-items-center rounded-full border border-solid border-[#1c2a21]/10 bg-white shadow-[0_1px_2px_rgba(15,15,10,0.05),0_2px_8px_rgba(15,15,10,0.08)]">
            <img src={celebrate} alt="" className="size-[104px] rounded-full" />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-[16px] right-[16px] grid size-[36px] place-items-center rounded-full border border-solid border-[#e7e7e7] bg-white text-[#1c2a21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <AgClose className="size-[14px]" />
          </button>
        </div>
        <div className="flex flex-col gap-[14px] px-[clamp(16px,5.6vw,36px)]">
          <h2 className="m-0 text-center font-heading text-[30px] leading-[36px] font-semibold tracking-[-0.3px] text-[#1c2a21] max-sm:text-[24px] max-sm:leading-[30px]">
            {head.replace('{first}', firstName)}
            <span className="text-[#387440]">{tail}</span>
          </h2>
          <p className="m-0 text-center font-sans text-[15px] leading-[22px] text-[#595959]">
            {WELCOME.body.replace('{agency}', agencyName)}
          </p>
          <ul className="m-0 mt-[4px] grid list-none grid-cols-1 gap-[10px] p-0 sm:grid-cols-3">
            {WELCOME.milestones.map((m) => {
              const Icon = ICONS[m.icon];
              return (
                <li
                  key={m.id}
                  className="flex flex-col gap-[6px] rounded-[16px] border border-solid border-[#e7e7e7] bg-[#f8f8f4] p-[14px]"
                >
                  <span className="grid size-[32px] place-items-center rounded-[10px] border border-solid border-[#e7e7e7] bg-white text-[#387440]">
                    <Icon className="size-[16px]" />
                  </span>
                  <span className="font-sans text-[14px] leading-[17px] font-semibold text-[#1c2a21]">
                    {m.title}
                  </span>
                  <span className="font-sans text-[12px] leading-[17px] text-[#595959]">
                    {m.text}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col gap-[14px]">
            <div className="flex flex-col gap-[10px] pt-[4px] sm:flex-row">
              <button
                type="button"
                data-autofocus
                onClick={onTour}
                className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-[8px] rounded-[10px] border-2 border-solid border-[#2a5730] bg-[#387440] px-[28px] py-[14px] font-sans text-[16px] leading-[24px] font-bold tracking-[0.1px] text-white shadow-[0_4px_0_#2a5730] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
              >
                {WELCOME.primary}
                <AgArrowRight className="size-[20px]" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[52px] items-center justify-center rounded-[14px] border-2 border-solid border-[#c1d4c4] bg-[#e1eae2] px-[34px] py-[14px] font-sans text-[16px] leading-[24px] font-bold tracking-[0.1px] text-[#165d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
              >
                {WELCOME.secondary}
              </button>
            </div>
            <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-[16px] gap-y-[8px] p-0">
              {WELCOME.extras.map((x) => {
                const Icon = ICONS[x.icon];
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => {
                        log('extra', { id: x.id });
                        onExtra?.(x.id);
                      }}
                      className="inline-flex min-h-[24px] items-center gap-[6px] rounded-[4px] font-sans text-[13px] leading-[16px] font-semibold text-[#387440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]"
                    >
                      <Icon className="size-[16px]" />
                      {x.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </AgencyDialog>
  );
};

export default AgencyWelcomeModal;
