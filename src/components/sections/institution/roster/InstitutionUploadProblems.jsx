import { groupProblems } from './problemGroups.js';
import { formatRosterCount } from './rosterFormat.js';

/*
 * InstitutionUploadProblems — "What to fix": the problems of a checked class list by type, each with the number of rows, a tip and the first row numbers.
 * Not drawn in Figma (it replaces the check cards of the first upload flow); it wears the box of the review step's row tables. A kind of problem we have
 * no tip for shows the server's own words. Props: fixes ([{ row, problem, problems }]), columns (the template's).
 */

const SHOWN = 8;

const InstitutionUploadProblems = ({ fixes = [], columns }) => {
  const groups = groupProblems(fixes, columns);
  if (!groups.length) return null;
  const several = groups.reduce((n, g) => n + g.rows.length, 0) > fixes.length;
  return (
    <section aria-label="What to fix" className="flex flex-col gap-[8px]">
      <h3 className="m-0 font-sans text-[14px] leading-[17px] font-semibold text-[#1c2a21]">
        What to fix
      </h3>
      <ul className="m-0 list-none rounded-[12px] border border-solid border-[#efefea] p-0 font-sans text-[13px] leading-[18px] text-[#1c2a21]">
        {groups.map((g) => (
          <li
            key={g.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-[12px] gap-y-[2px] border-b border-solid border-[#f1f1f1] px-[12px] py-[10px] last:border-b-0"
          >
            <span className="font-semibold">{g.title}</span>
            <span className="font-semibold whitespace-nowrap text-[#c0392b]">
              {formatRosterCount(g.rows.length)} {g.rows.length === 1 ? 'row' : 'rows'}
            </span>
            <span className="col-span-2 break-words text-[#575755]">
              {g.tip || g.messages.slice(0, SHOWN).join(' · ')}
            </span>
            <span className="col-span-2 text-[12px] leading-[16px] text-[#595959]">
              {g.rows.length === 1 ? 'Row' : 'Rows'} {g.rows.slice(0, SHOWN).join(', ')}
              {g.rows.length > SHOWN ? ` and ${formatRosterCount(g.rows.length - SHOWN)} more` : ''}
            </span>
          </li>
        ))}
      </ul>
      {several ? (
        <p className="m-0 font-sans text-[12px] leading-[16px] text-[#595959]">
          A row with more than one problem is counted under each.
        </p>
      ) : null}
    </section>
  );
};

export default InstitutionUploadProblems;
