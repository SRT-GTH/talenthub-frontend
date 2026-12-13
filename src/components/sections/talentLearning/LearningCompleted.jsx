import { useEffect } from 'react';
import { debug } from '../../../utils/debug.js';
import Button from '../../ui/Button.jsx';
import InlineState from '../../ui/InlineState.jsx';
import { CheckIcon } from '../../shared/assets.jsx';
import LearningHub from './LearningHub.jsx';
import { HEAD, PLAIN } from './LearningHubParts.jsx';
import { CERTIFICATES } from './talentLearningCourseData.js';
import { useLearningData } from './useLearningData.js';
import { classNames } from '../../../utils/classNames.js';

const log = debug('LearningCompleted');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateOf = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/*
 * LearningCompleted — the "Completed" tab (`?view=completed`). The design draws the tab and its count but no screen, so this is the
 * Saved list pattern: the finished courses, each with its date and a "View certificate" button (opens Certificates). ⚠️ ASSUMPTION: copy is ours.
 * Demo: the four certificate courses; live: the finished enrolments. Nothing finished shows a calm empty state.
 */
const LearningCompleted = ({ learning }) => {
  const data = useLearningData();
  const items = data.live
    ? data.certificates.map((c) => ({
        id: c.enrolmentId,
        course: c.title,
        date: dateOf(c.completedAt),
      }))
    : learning.empty
      ? []
      : CERTIFICATES.items.map((c) => ({ id: c.id, course: c.course, date: c.date }));

  useEffect(() => {
    log('mount', { completed: items.length, live: data.live });
  }, [items.length, data.live]);

  const toCertificates = () => {
    log('view certificates');
    learning.update({ view: 'certificates', tab: null, toast: null });
  };

  return (
    <LearningHub learning={learning}>
      <div data-testid="learning-completed" className="flex min-w-0 flex-col gap-[18px]">
        {items.length ? (
          <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
            {items.map((c) => (
              <li
                key={c.id}
                className={classNames(
                  'flex flex-wrap items-center gap-[14px] rounded-[20px] px-[18px] py-[16px]',
                  PLAIN
                )}
              >
                <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#ebf1ec] text-[#2d5d33]">
                  <CheckIcon className="size-[18px]" />
                </span>
                <span className="flex min-w-[180px] flex-1 flex-col gap-[2px]">
                  <span className={classNames(HEAD, 'text-[16px] leading-[1.25] text-[#1c2a21]')}>
                    {c.course}
                  </span>
                  <span className="font-sans text-[13px] leading-[16px] text-[#737373]">
                    {c.date ? `Completed ${c.date}` : 'Completed'}
                  </span>
                </span>
                <Button variant="tertiary" size="sm" onClick={toCertificates}>
                  View certificate
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <InlineState
            title="Nothing finished yet"
            actions={
              <Button
                variant="primary"
                size="sm"
                onClick={() => learning.update({ view: 'recommended', tab: null, empty: null })}
              >
                See recommended
              </Button>
            }
          >
            Finish a course and it shows up here with its certificate.
          </InlineState>
        )}
      </div>
    </LearningHub>
  );
};

export default LearningCompleted;
