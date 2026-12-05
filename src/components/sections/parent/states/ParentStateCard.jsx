import { classNames } from '../../../../utils/classNames.js';
import spotWrong from '../../../../assets/parent/spot-something-went-wrong.svg';

/*
 * ParentStateCard — the one card the parent screens use for a state that has no data to show: loading failed, nothing here yet, not available yet, no result.
 * It is the look of the home error card (spot, 24/600 title, 14 #575755 body, button row) so every parent page says it the same way.
 * Props: spot (an <img> src, defaults to "something went wrong"), title, children (the body), actions (node, the button row), size ('page' = 96 spot, 24 title | 'compact' = 64 spot, 18 title, for a tab body),
 * role ('alert' for failures, 'status' otherwise), headingLevel (2 | 3), className.
 */
const ParentStateCard = ({
  spot = spotWrong,
  title,
  children,
  actions,
  size = 'page',
  role,
  headingLevel = 2,
  className,
}) => {
  const compact = size === 'compact';
  const Heading = `h${headingLevel}`;
  return (
    <section
      role={role}
      aria-label={title}
      className={classNames(
        'flex flex-col items-center rounded-[24px] border border-solid border-[#e7e7e7] bg-white text-center shadow-[0_5px_17px_rgba(28,42,33,0.03)]',
        compact ? 'gap-[10px] p-[clamp(20px,2vw,32px)]' : 'gap-[14px] p-[clamp(24px,2.55vw,44px)]',
        className
      )}
    >
      <img
        src={spot}
        alt=""
        aria-hidden="true"
        draggable="false"
        className={compact ? 'size-[64px]' : 'size-[96px]'}
      />
      <Heading
        className={classNames(
          'm-0 font-sans leading-[1.25] font-semibold text-[#1c2a21]',
          compact ? 'text-[18px]' : 'text-[24px]'
        )}
      >
        {title}
      </Heading>
      {children ? (
        <p className="m-0 w-full max-w-[560px] font-sans text-[14px] leading-[1.45] text-[#575755]">
          {children}
        </p>
      ) : null}
      {actions ? (
        <div className="flex flex-wrap items-start justify-center gap-[12px]">{actions}</div>
      ) : null}
    </section>
  );
};

export default ParentStateCard;
