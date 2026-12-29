import pinIcon from '../../../../assets/talentMap/pin.svg';
import clockIcon from '../../../../assets/talentMap/rule-clock.svg';
import groupsIcon from '../../../../assets/talentMap/rule-groups.svg';
import shieldIcon from '../../../../assets/talentMap/rule-shield.svg';

const RULES = [
  {
    icon: pinIcon,
    title: 'Places, not people',
    text: 'Activity shows at town or region level and is nudged slightly, so no dot can point to a home or a school.',
  },
  {
    icon: clockIcon,
    title: 'Shown 15 minutes late',
    text: 'Every moment waits 15 minutes before it appears, so nobody can match a pulse to a screen.',
  },
  {
    icon: groupsIcon,
    title: 'Small groups stay hidden',
    text: 'Any count under 5 shows as “a few”, the same rule as our public dashboards.',
  },
  {
    icon: shieldIcon,
    title: 'Under-18s are counts only',
    text: 'Young talents add to the totals but never appear in the feed or on a tooltip.',
  },
];

/* "Live, but never personal." */
const PrivacySection = () => (
  <section
    id="privacy"
    aria-labelledby="privacy-title"
    className="bg-[#f7f1e3] px-5 py-14 text-[#1c2a21] md:px-10 md:py-20 xl:px-24 xl:py-[110px]"
  >
    <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-8 xl:gap-12">
      <div className="flex max-w-[640px] flex-col gap-3">
        <p className="m-0 text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-[#387440]">
          Privacy by design
        </p>
        <h2
          id="privacy-title"
          className="m-0 font-heading text-[32px] font-semibold leading-[1.2] tracking-[-0.015em] md:text-[42px] xl:text-[48px]"
        >
          Live, but never personal.
        </h2>
        <p className="m-0 text-[17px] leading-6 text-[#575755] md:text-[19px]">
          The map shows what is happening, never who. These rules are built into the data, not added
          on top.
        </p>
      </div>
      <ul className="m-0 grid list-none items-start gap-6 p-0 md:grid-cols-2 xl:grid-cols-4">
        {RULES.map((rule) => (
          <li
            key={rule.title}
            className="flex flex-col gap-[14px] rounded-[24px] border-[1.4px] border-[#1c2a21] bg-[#fffdf7] p-6 shadow-[5px_5px_0_rgba(28,42,33,0.2),0_10px_24px_rgba(28,42,33,0.06)]"
          >
            <span className="flex size-12 items-center justify-center rounded-[14px] border-[1.4px] border-[#1c2a21] bg-[#ffd86b]">
              <img src={rule.icon} alt="" className="size-[22px]" />
            </span>
            <h3 className="m-0 font-heading text-[21px] font-semibold leading-[25px]">
              {rule.title}
            </h3>
            <p className="m-0 text-[15px] leading-[22px] text-[#575755]">{rule.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default PrivacySection;
