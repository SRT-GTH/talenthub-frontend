import { Link } from 'react-router-dom';
import AdminFrame from '../../components/sections/admin/AdminFrame.jsx';
import { useAdminState } from '../../components/sections/admin/adminState.js';
import SupportWhatsAppButton from '../../components/shared/SupportWhatsAppButton.jsx';
import { debug } from '../../utils/debug.js';

const log = debug('AdminHandbookPage');

/*
 * AdminHandbookPage — /admin/handbook: the staff handbook the rail card "Open handbook" opens. Not drawn in Figma; short and written from rules the
 * admin screens already state (reasons are logged, who can suspend / override / merge / delete, where things live). It is a quick reference, not policy:
 * the role-specific guides (trust and safety, data protection, the writing guide) are kept by the team outside this app.
 */
const SECTIONS = [
  {
    id: 'roles',
    title: 'Who can do what',
    items: [
      'Every staff role can open its own home, the queues it works and the audit log entries it is allowed to see.',
      'Suspend, override and merge need a Senior Admin or above.',
      'Permanently deleting an account needs a Super Admin, and a second Super Admin must approve the purge.',
      'If a legal hold applies, data is pseudonymised instead of deleted.',
    ],
  },
  {
    id: 'logged',
    title: 'Everything is logged',
    items: [
      'Every action asks for a reason and is recorded under your name.',
      'Write the reason as if someone else will read it later, because they will.',
      'Senior Admins see the audit log with personal details masked; Super Admins see it raw.',
    ],
  },
  {
    id: 'minors',
    title: 'Accounts of people under 18',
    items: [
      'A parent or guardian is part of every step for an under-18. Do not contact the young person directly about anything outside the platform.',
      'If something feels wrong, flag it and move it to a Senior Admin rather than waiting.',
    ],
  },
  {
    id: 'where',
    title: 'Where things are',
    links: [
      { label: 'Accounts', to: '/admin/accounts' },
      { label: 'Moderation', to: '/admin/moderation' },
      { label: 'Verification and approvals', to: '/admin/verification' },
      { label: 'Support queries', to: '/admin/support' },
      { label: 'Comms', to: '/admin/comms' },
      { label: 'Staff accounts and roles', to: '/admin/settings/staff' },
      { label: 'Audit log', to: '/admin/audit-log' },
    ],
  },
  {
    id: 'stuck',
    title: 'When you are stuck',
    items: [
      'Ask your Senior Admin first. They can see more and can approve more.',
      'For something about the platform itself, such as sign-in trouble, write to the team.',
    ],
    whatsapp: true,
  },
];

const AdminHandbookPage = () => {
  const data = useAdminState();
  log('mount');
  return (
    <AdminFrame data={data} title="Staff handbook">
      <header className="flex flex-col gap-[6px]">
        <h1 className="m-0 font-sans text-[clamp(26px,1.97vw,34px)] leading-[1.2] font-semibold tracking-[-0.34px] text-[#1c2a21]">
          Staff handbook
        </h1>
        <p className="m-0 font-sans text-[16px] leading-[24px] text-[#595959]">
          A short reference for working in the Platform Admin.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-[20px] xl:grid-cols-2">
        {SECTIONS.map((s) => (
          <section
            key={s.id}
            aria-labelledby={`hb-${s.id}`}
            className="flex flex-col gap-[12px] rounded-[16px] border border-solid border-[#e5e5e5] bg-white p-[24px]"
          >
            <h2
              id={`hb-${s.id}`}
              className="m-0 font-sans text-[20px] leading-[24px] font-semibold text-[#1c2a21]"
            >
              {s.title}
            </h2>
            {s.items ? (
              <ul className="m-0 flex list-disc flex-col gap-[8px] pl-[20px] font-sans text-[15px] leading-[22px] text-[#3f4a43]">
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : null}
            {s.links ? (
              <ul className="m-0 flex list-none flex-wrap gap-x-[20px] gap-y-[4px] p-0">
                {s.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="inline-flex min-h-[32px] items-center font-sans text-[15px] font-semibold text-[#387440]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {s.whatsapp ? (
              <SupportWhatsAppButton label="Message the team on WhatsApp" size="sm" />
            ) : null}
          </section>
        ))}
      </div>
    </AdminFrame>
  );
};

export default AdminHandbookPage;
