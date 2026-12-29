import { Link } from 'react-router-dom';
import Button from '../../../ui/Button.jsx';
import { ArrowRightIcon } from '../../../shared/assets.jsx';
import { LANDING_ROUTES } from '../../../../constants/landingRoutes.js';
import { isLoggedIn, logoHomePath } from '../../../../services/auth.api.js';
import ghanaMap from '../../../../assets/talentMap/skills-ghana.svg';
import bulbIcon from '../../../../assets/talentMap/next-skill-bulb.svg';
import tickIcon from '../../../../assets/talentMap/tick-circle.svg';

const POINTS = [
  'Your skills, matched to live demand by region',
  'The next skill to learn, ranked by new matches it unlocks',
  'Alerts when a region starts hiring for what you do',
];

/* Positions inside the 630x396 map of the design: bubble centre and size, then the label's top left. Sample talent, no real person. */
const SPOTS = [
  {
    city: 'Accra',
    detail: 'Data analysis · 142 roles',
    at: [314, 276],
    size: 82,
    label: [358, 248],
    gold: true,
  },
  { city: 'Kumasi', detail: 'Excel · 96 roles', at: [250, 224], size: 62, label: [79, 210] },
  {
    city: 'Takoradi',
    detail: 'Customer care · 61 roles',
    at: [240, 307],
    size: 41,
    label: [39, 320],
  },
  { city: 'Tamale', detail: 'Data analysis · 18 roles', at: [289, 99], size: 29, label: [318, 76] },
];

const pct = (value, of) => `${(value / of) * 100}%`;

const skillsLabPath = () =>
  isLoggedIn() && logoHomePath() === '/home'
    ? '/skills-lab'
    : `${LANDING_ROUTES.features}#skills-lab`;

const Preview = ({ onSpot }) => (
  <article
    aria-label="Example skills map for a sample talent"
    className="mx-auto w-full max-w-[634px] overflow-hidden rounded-[28px] border-[1.4px] border-[#1c2a21] bg-[#fffdf7] shadow-[5px_5px_0_rgba(28,42,33,0.2),0_10px_24px_rgba(28,42,33,0.06)] xl:mx-0 xl:rotate-[1.5deg]"
  >
    <header className="flex items-center gap-3 px-4 py-[18px] sm:px-6">
      <span className="flex size-[41px] shrink-0 items-center justify-center rounded-full border-[1.4px] border-[#1c2a21] bg-[#ffd86b] text-[14px] font-bold">
        EB
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <h3 className="m-0 font-heading text-[18px] font-semibold leading-[22px]">
          Esi’s skills map
        </h3>
        <p className="m-0 text-[13px] font-medium leading-4 text-[#575755]">
          3 verified skills · Kumasi
        </p>
      </div>
      <span className="shrink-0 rounded-full bg-[#ebf1ec] px-[10px] py-1 text-[12px] font-bold leading-[14px] text-[#2a5730]">
        Preview
      </span>
    </header>
    <div className="relative aspect-[630/396] bg-[linear-gradient(90deg,#0b1f13,#123020)]">
      <img
        src={ghanaMap}
        alt="Map of Ghana showing where the sample talent’s skills are wanted"
        className="absolute"
        style={{
          left: pct(172, 630),
          top: pct(14, 396),
          width: pct(213, 630),
          height: pct(303, 396),
        }}
      />
      {SPOTS.map((spot) => {
        const color = spot.gold ? '#ffd86b' : '#a8e063';
        return (
          <button
            key={spot.city}
            type="button"
            onClick={() => onSpot(spot.city)}
            aria-label={`${spot.city}: ${spot.detail}. Show on the map`}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-[1.2px] p-0 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#fffdf7] motion-reduce:transition-none"
            style={{
              left: pct(spot.at[0], 630),
              top: pct(spot.at[1], 396),
              width: pct(spot.size, 630),
              aspectRatio: '1',
              background: `${color}40`,
              borderColor: `${color}cc`,
            }}
          >
            <span
              className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: color }}
            />
          </button>
        );
      })}
      {SPOTS.map((spot) => (
        <div
          key={spot.city}
          aria-hidden="true"
          className="pointer-events-none absolute hidden flex-col whitespace-nowrap rounded-[10px] border-[1.2px] border-[#1c2a21] bg-[#fffdf7] px-[10px] py-[6px] shadow-[3px_3px_0_#1c2a21] sm:flex"
          style={{ left: pct(spot.label[0], 630), top: pct(spot.label[1], 396) }}
        >
          <span className="text-[13px] font-bold leading-4">{spot.city}</span>
          <span className="text-[12px] font-medium leading-[14px] text-[#575755]">
            {spot.detail}
          </span>
        </div>
      ))}
    </div>
    {/* Narrow phones: the labels would cover each other on the map, so they are listed under it. */}
    <ul className="m-0 grid list-none gap-2 px-4 pt-3 sm:hidden">
      {SPOTS.map((spot) => (
        <li key={spot.city} className="flex justify-between gap-3 text-[13px] leading-4">
          <span className="font-bold">{spot.city}</span>
          <span className="text-right text-[#575755]">{spot.detail}</span>
        </li>
      ))}
    </ul>
    <footer className="flex flex-wrap items-center gap-[14px] px-4 py-[18px] sm:px-6">
      <span className="flex size-[41px] shrink-0 items-center justify-center rounded-[12px] border-[1.2px] border-[#1c2a21] bg-[#ffd86b]">
        <img src={bulbIcon} alt="" className="size-[21px]" />
      </span>
      <div className="flex min-w-[180px] flex-1 flex-col gap-px">
        <p className="m-0 text-[16px] font-bold leading-5">Next best skill: Python</p>
        <p className="m-0 text-[13px] font-medium leading-4 text-[#575755]">
          Would unlock 58 more matches across 4 regions
        </p>
      </div>
      <Link
        to={skillsLabPath()}
        className="flex min-h-11 items-center rounded-[12px] bg-[#387440] px-[14px] text-[14px] font-bold text-white no-underline hover:bg-[#32683a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c2a21] xl:min-h-[39px]"
      >
        Start in Skills Lab
      </Link>
    </footer>
  </article>
);

/* "See the map through your own skills." Tapping a spot flies the map above to that town. */
const SkillsSection = ({ onSpot }) => (
  <section
    id="skills"
    aria-labelledby="skills-title"
    className="bg-[linear-gradient(90deg,#fff4d9_0%,#fbe6b4_100%)] px-5 py-14 text-[#1c2a21] md:px-10 md:py-20 xl:px-24 xl:py-[110px]"
  >
    <div className="mx-auto grid w-full max-w-[1536px] items-center gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,634px)] xl:gap-20">
      <div className="flex flex-col gap-[18px]">
        <p className="m-0 text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-[#7a5a0e]">
          For talents
        </p>
        <h2
          id="skills-title"
          className="m-0 font-heading text-[34px] font-semibold leading-[1.04] tracking-[-0.015em] md:text-[44px] xl:text-[52px]"
        >
          See the map through
          <br className="max-sm:hidden" /> your own skills.
        </h2>
        <p className="m-0 max-w-[560px] text-[17px] leading-6 text-[#575755] md:text-[19px]">
          Sign in and the map lights up where your verified skills are wanted, how many roles are
          open there, and which one skill would unlock the most new matches.
        </p>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {POINTS.map((point) => (
            <li
              key={point}
              className="flex items-start gap-[10px] text-[16px] font-medium leading-5"
            >
              <img src={tickIcon} alt="" className="size-5 shrink-0" />
              {point}
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-stretch gap-4 pt-1 sm:flex-row sm:items-center sm:gap-5">
          <Link to={LANDING_ROUTES.getStartedTalent} className="no-underline">
            <Button
              size="md"
              className="max-sm:w-full"
              rightIcon={<ArrowRightIcon />}
              tabIndex={-1}
            >
              Create my free profile
            </Button>
          </Link>
          <Link
            to={LANDING_ROUTES.login}
            className="lp-ul inline-flex min-h-11 w-fit items-center whitespace-nowrap text-[15px] font-semibold text-[#1c2a21] no-underline"
          >
            Already registered? Log in
          </Link>
        </div>
      </div>
      <Preview onSpot={onSpot} />
    </div>
  </section>
);

export default SkillsSection;
