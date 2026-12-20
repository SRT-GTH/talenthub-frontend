/*
 * AdminStatsCard — the "Today" stats card (Figma "Background+Border" 878 x 173, white, 1.5 #e5e5e5, r16, p 20/22, gap 24; the agency "This month" card):
 * the range label on the right ("Today": the figures are today's; no range switch is drawn), three stat columns (label 16/24 #999, value
 * 22/28 600) split by #dfdfdc dividers, and the three-bar glyph (Group 41232, 266 x 64) at the bottom right.
 * Props: stats { range, items [{ label, value, ink }] }.
 */

const AdminStatsCard = ({ stats, className }) => (
  <section
    aria-label={stats.range}
    className={`flex min-w-0 flex-col gap-[24px] rounded-[16px] border-[1.5px] border-solid border-[#e5e5e5] bg-white px-[22px] py-[20px] shadow-[0_1px_2px_rgba(15,15,10,0.05)] ${className ?? ''}`}
  >
    <div className="flex justify-end">
      <span className="inline-flex h-[36px] items-center rounded-[10px] border border-solid border-[#e1eae2] bg-[#f6f8f5] px-[14px] font-sans text-[14px] leading-[20px] font-semibold text-[#1c2a21]">
        {stats.range}
      </span>
    </div>
    <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[16px]">
      <dl className="m-0 flex min-w-0 max-w-full items-stretch gap-[clamp(3px,1.2vw,8.5px)]">
        {stats.items.map((s, i) => (
          <div key={s.label} className="flex min-w-0 items-stretch gap-[clamp(3px,1.2vw,8.5px)]">
            {i > 0 ? <span aria-hidden="true" className="w-px self-stretch bg-[#dfdfdc]" /> : null}
            <div className="flex w-[clamp(80px,25vw,150px)] min-w-0 flex-col items-center gap-[6px] px-[clamp(4px,1.5vw,16px)] pt-[3px]">
              <dt className="text-center font-sans text-[clamp(13px,3.6vw,16px)] leading-[24px] tracking-[0.2px] text-[#999999]">
                {s.label}
              </dt>
              <dd
                style={{ color: s.ink }}
                className="m-0 font-sans text-[22px] leading-[28px] font-semibold tracking-[-0.11px]"
              >
                {s.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <svg
        aria-hidden="true"
        viewBox="0 0 266 64"
        className="hidden h-[64px] w-[266px] shrink-0 md:block"
      >
        <rect x="0" y="32" width="128" height="32" fill="#f3f8f4" />
        <rect x="32" y="16" width="128" height="48" fill="#a7f4bb" fillOpacity="0.5" />
        <rect x="137" y="0" width="128" height="64" fill="#00522b" fillOpacity="0.2" />
      </svg>
    </div>
  </section>
);

export default AdminStatsCard;
