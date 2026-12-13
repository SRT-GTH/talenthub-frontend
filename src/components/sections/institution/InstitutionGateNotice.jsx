import { Link, useLocation } from 'react-router-dom';
import Callout from '../../ui/Callout.jsx';
import { useInstitutionSession } from './useInstitutionSession.js';
import { debug } from '../../../utils/debug.js';

const log = debug('InstitutionGateNotice');

/*
 * InstitutionGateNotice — the message that explains why a page did not open. Until an institution is accredited only the accreditation pages and
 * Settings are open; the gate used to send the person there without a word. Now it passes the page they asked for (router state `gatedFrom`) and the
 * accreditation pages show this banner on top, worded for the institution's own state: no documents yet, under review, more information needed,
 * not approved. It disappears on the next navigation (router state is not kept) and never shows for an approved institution.
 * Not drawn in Figma; built from the Callout banner the portal already uses.
 */
const PAGE = {
  students: 'Students',
  programmes: 'Programmes',
  messages: 'Messages',
  records: 'Records',
  credentials: 'Credentials',
  progress: 'Progress',
  report: 'The board report',
  'public-page': 'The institution page',
};

const gatePageLabel = (path) => PAGE[String(path || '').split('/')[2]] ?? 'That page';

const BODY = {
  none: {
    title: 'Send your accreditation documents first',
    text: 'opens once your institution is approved. Add your documents and we will start the check.',
    to: '/institution/accreditation',
    cta: 'Add documents',
  },
  'under-review': {
    title: 'We are still checking your documents',
    text: 'opens as soon as the check is finished. You will get a message when it is done.',
  },
  'needs-info': {
    title: 'We need a little more from you',
    text: 'opens once your documents are approved. Fix what we asked about and send them again.',
    to: '/institution/accreditation?view=list',
    cta: 'Open your documents',
  },
  'not-approved': {
    title: 'Your institution was not approved yet',
    text: 'opens once your documents are approved. You can upload corrected documents and send them again.',
    to: '/institution/accreditation?view=list',
    cta: 'Open your documents',
  },
};

const InstitutionGateNotice = () => {
  const { state } = useLocation();
  const session = useInstitutionSession();
  const from = state?.gatedFrom;
  const status = session.verify.status;
  if (!from || status === 'approved') return null;
  const body = BODY[status] ?? BODY['under-review'];
  log('show', { from, status });
  return (
    <Callout
      tone="warning"
      title={body.title}
      action={
        body.to ? (
          <Link to={body.to} className="font-sans text-[14px] font-semibold text-[#387440]">
            {body.cta}
          </Link>
        ) : null
      }
    >
      {gatePageLabel(from)} {body.text}
    </Callout>
  );
};

export default InstitutionGateNotice;
