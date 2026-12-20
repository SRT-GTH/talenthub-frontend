import { useEffect, useId, useState } from 'react';
import { debug } from '../../../../utils/debug.js';
import Checkbox from '../../../ui/form/Checkbox.jsx';
import Select from '../../../ui/form/Select.jsx';
import TextInput from '../../../ui/form/TextInput.jsx';
import InstitutionDialogActions from './InstitutionDialogActions.jsx';
import InstitutionDialogHeader from './InstitutionDialogHeader.jsx';
import InstitutionDialogShell from './InstitutionDialogShell.jsx';
import InstitutionUploadBar from './InstitutionUploadBar.jsx';
import { PROGRAMMES } from './data/rosterData.js';
import { formatRosterCount } from './rosterFormat.js';
import { identityOf, levelsOf } from './rosterLevels.js';
import { rosterActions } from './rosterStore.js';
import { loadUploadRules } from './rosterTemplate.js';
import { GENDERS, validateStudent } from './rosterValidation.js';

const log = debug('InstitutionAddStudentDialog');

/*
 * InstitutionAddStudentDialog — "One student. They link their own profile." (Figma 11.2.2b 8590:383922, ?modal=add-student or /institution/students/new).
 * Upload strip ("Have a class list? Upload a CSV instead" → switches to the upload dialog) · "or add one student" · Full name *, Gender *, Education level *,
 * Year group * (the years of that level: JHS 1-3, SHS 1-3, Year 1-4, Level 100-600 …), Date of birth *, Student ID, Ghana Card number, Programme, Student email,
 * Student phone (an email or a phone is needed), Parent or guardian phone / email · "Send the student an invite to link their profile" · Cancel + "Add student →".
 * Levels, year groups, the row limit and the identity rule come from GET /api/institution/roster/upload-rules (the same as the upload dialog); the form
 * sends one row through the class-list import (POST /institution/students/import, check then add) because the single-add endpoint only knows Form 1-3.
 * Identity (ADR-11): Ghana Card required / optional / off by platform setting; when required, the Student ID can stand in for it.
 * Validation (rosterValidation.js, repeated by the server); the first invalid field gets focus. A student who already has a GTH account (same email or
 * phone) gets a "Is this your school?" request, anyone else an email (or SMS) invite when "Send the student an invite" is ticked.
 * An under-18 is active at once and the guardian gets an opt-out notice (ADR-13); with no guardian contact the student is still added and flagged.
 * ⚠️ ASSUMPTION (built without a Figma frame, "built, needs design review"): Gender, Education level, Year group as selects, the Student phone and Student ID
 * fields and the level-aware labels. Figma draws Form 1-3 only. Programme is a list for SHS and free text for other levels.
 * Props: onClose, onUpload (switch to the CSV dialog), onConsent (open the guardian notices dialog), programmes (the roster's programmes, merged with the usual SHS ones).
 */

const EMPTY = {
  name: '',
  gender: '',
  level: '',
  grade: '',
  card: '',
  programme: '',
  index: '',
  dob: '',
  email: '',
  phone: '',
  guardian: '',
  guardianEmail: '',
  invite: true,
};

const FIELD_OF = {
  name: 'name',
  gender: 'gender',
  level: 'level',
  grade: 'grade',
  dob: 'dob',
  contact: 'email',
  email: 'email',
  phone: 'phone',
  ghanaCard: 'card',
  studentId: 'index',
  parentEmail: 'guardianEmail',
  parentPhone: 'guardian',
};

const Optional = ({ children = 'Optional' }) => (
  <span className="ml-[6px] text-[12px] leading-[18px] font-normal text-[#595959]">{children}</span>
);

const pickValue = (v) => (v?.target ? v.target.value : v);

const InstitutionAddStudentDialog = ({ onClose, onUpload, onConsent, programmes = [] }) => {
  const [form, setForm] = useState(EMPTY);
  const [rules, setRules] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const formId = useId();
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const levels = levelsOf(rules);
  const identity = identityOf(rules);
  const level = levels.find((l) => l.key === form.level) || null;
  const maxRows = rules?.maxRows ?? 10000;
  const options = [...new Set([...PROGRAMMES, ...programmes])];

  // levels and year groups load with the upload rules; the school's own level (or the first) and its first year group are preselected
  useEffect(() => {
    let live = true;
    loadUploadRules().then((r) => {
      if (!live) return;
      setRules(r);
      const list = levelsOf(r);
      const first = list.find((l) => l.key === r?.suggestedLevel) || list[0];
      log('rules', { levels: list.map((l) => l.key), identity: identityOf(r).ghanaCard });
      setForm((f) => (f.level ? f : { ...f, level: first.key, grade: first.grades[0]?.key || '' }));
    });
    return () => {
      live = false;
    };
  }, []);

  const pickLevel = (v) => {
    const next = levels.find((l) => l.label === pickValue(v));
    if (!next) return;
    setForm((f) => ({
      ...f,
      level: next.key,
      grade: next.grades[0]?.key || '',
      programme: next.key === 'shs' ? f.programme : '',
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const { errors: next, under18, noGuardian } = validateStudent(form, identity);
    setErrors(next);
    const first = Object.keys(next)[0];
    const focus = (field) =>
      window.requestAnimationFrame(() =>
        document
          .querySelector(
            `#${CSS.escape(formId)} [data-field="${field}"] input, #${CSS.escape(formId)} [data-field="${field}"] button`
          )
          ?.focus()
      );
    if (first) {
      log('invalid', Object.keys(next));
      focus(first);
      return;
    }
    setBusy(true);
    setProblem('');
    const names = form.name.trim().split(/\s+/);
    const out = await rosterActions.addOne(
      {
        firstName: names[0],
        lastName: names.slice(1).join(' '),
        gender: form.gender,
        level: form.level,
        grade: level?.grades.find((g) => g.key === form.grade)?.label,
        dob: form.dob.trim(),
        studentId: form.index.trim() || undefined,
        ghanaCard: identity.ghanaCard === 'off' ? undefined : form.card.trim() || undefined,
        programme: form.programme.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        parentEmail: form.guardianEmail.trim() || undefined,
        parentPhone: form.guardian.trim() || undefined,
      },
      form.invite
    );
    setBusy(false);
    if (!out.ok) {
      log('not added', out.field, out.message);
      setProblem(out.message);
      if (FIELD_OF[out.field]) {
        setErrors({ [FIELD_OF[out.field]]: out.message });
        focus(FIELD_OF[out.field]);
      }
      return;
    }
    const sum = out.summary || {};
    log('added', { new: sum.newAccounts, links: sum.links, minors: sum.minors });
    const how = sum.byEmail
      ? ' We emailed them an invite to link their profile.'
      : sum.bySms
        ? ' We texted them an invite to link their profile.'
        : sum.links
          ? ' They already have a GTH profile: we asked them to confirm your school.'
          : '';
    const guardian = !under18
      ? ''
      : noGuardian
        ? ' They are under 18 and have no guardian contact yet: add one so we can send the opt-out notice.'
        : ' They are under 18: we sent their parent or guardian an opt-out notice.';
    rosterActions.toast({
      message: `${form.name.trim()} was added to your roster.${how}${guardian}`,
      action: under18 ? { label: 'Guardian notices', onClick: onConsent } : undefined,
    });
    onClose();
  };

  return (
    <InstitutionDialogShell label="Add a student" onClose={onClose}>
      <InstitutionDialogHeader
        chip="Add a student"
        title={['One student. ', 'They link their own profile.']}
        text="The student links their own GTH profile from the invite. Give an email or a phone number. Students under 18 get a parent or guardian notice."
      />
      <InstitutionUploadBar
        title="Have a class list? Upload a CSV instead"
        hint={`Up to ${formatRosterCount(maxRows)} rows per file · we check every row before importing`}
        action="Upload CSV"
        onAction={onUpload}
      />
      <div
        role="separator"
        aria-label="or add one student"
        className="flex items-center gap-[12px]"
      >
        <span aria-hidden="true" className="h-px flex-1 bg-[#e7e7e7]" />
        <span className="font-sans text-[12px] leading-[14px] font-semibold text-[#595959]">
          or add one student
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-[#e7e7e7]" />
      </div>
      <form
        id={formId}
        noValidate
        onSubmit={submit}
        className="grid grid-cols-1 gap-x-[16px] gap-y-[20px] md:grid-cols-2"
      >
        <div data-field="name">
          <TextInput
            label="Full name"
            required
            placeholder="e.g. Abena Mahama"
            value={form.name}
            onChange={set('name')}
            error={errors.name}
            data-autofocus=""
          />
        </div>
        <div data-field="gender">
          <Select
            label="Gender"
            required
            options={GENDERS}
            value={form.gender || undefined}
            onChange={(v) => setForm((f) => ({ ...f, gender: pickValue(v) }))}
            error={errors.gender}
          />
        </div>
        <div data-field="level">
          <Select
            label="Education level"
            required
            options={levels.map((l) => l.label)}
            value={level?.label}
            onChange={pickLevel}
            error={errors.level}
          />
        </div>
        <div data-field="grade">
          <Select
            label="Year group"
            required
            options={(level?.grades ?? []).map((g) => g.label)}
            value={level?.grades.find((g) => g.key === form.grade)?.label}
            onChange={(v) =>
              setForm((f) => ({
                ...f,
                grade: level?.grades.find((g) => g.label === pickValue(v))?.key || f.grade,
              }))
            }
            error={errors.grade}
          />
        </div>
        <div data-field="dob">
          <TextInput
            label="Date of birth"
            required
            placeholder="DD / MM / YYYY"
            value={form.dob}
            onChange={set('dob')}
            error={errors.dob}
          />
        </div>
        <div data-field="index">
          <TextInput
            label={
              <>
                Student ID
                <Optional>
                  {identity.ghanaCard === 'required' && identity.studentIdAlternative
                    ? 'Or the Ghana Card'
                    : 'Optional'}
                </Optional>
              </>
            }
            placeholder="From the student’s admission letter"
            value={form.index}
            onChange={set('index')}
          />
        </div>
        {identity.ghanaCard === 'off' ? null : (
          <div data-field="card">
            <TextInput
              label={
                <>
                  Ghana Card number
                  <Optional>
                    {identity.ghanaCard === 'required'
                      ? identity.studentIdAlternative
                        ? 'Or the Student ID'
                        : 'Required'
                      : 'Optional · spots duplicates'}
                  </Optional>
                </>
              }
              placeholder="GHA-000000000-0"
              value={form.card}
              onChange={set('card')}
              error={errors.card}
            />
          </div>
        )}
        <div data-field="programme">
          {form.level === 'shs' || !form.level ? (
            <Select
              label={
                <>
                  Programme
                  <Optional />
                </>
              }
              options={options}
              value={form.programme || undefined}
              onChange={(v) => setForm((f) => ({ ...f, programme: pickValue(v) }))}
              error={errors.programme}
            />
          ) : (
            <TextInput
              label={
                <>
                  Programme
                  <Optional />
                </>
              }
              placeholder="e.g. BSc Nursing"
              value={form.programme}
              onChange={set('programme')}
            />
          )}
        </div>
        <div data-field="email">
          <TextInput
            label={
              <>
                Student email
                <Optional>Email or phone</Optional>
              </>
            }
            type="email"
            placeholder="name@email.com"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
          />
        </div>
        <div data-field="phone">
          <TextInput
            label={
              <>
                Student phone
                <Optional>Email or phone</Optional>
              </>
            }
            type="tel"
            placeholder="024 123 4567"
            value={form.phone}
            onChange={set('phone')}
            error={errors.phone}
          />
        </div>
        <div data-field="guardian">
          <TextInput
            label={
              <>
                Parent or guardian phone
                <Optional>
                  {level?.parentContact === 'not-needed'
                    ? 'Only for under 18'
                    : 'Recommended under 18'}
                </Optional>
              </>
            }
            type="tel"
            placeholder="For the opt-out notice"
            value={form.guardian}
            onChange={set('guardian')}
            error={errors.guardian}
          />
        </div>
        <div data-field="guardianEmail">
          <TextInput
            label={
              <>
                Parent or guardian email
                <Optional />
              </>
            }
            type="email"
            placeholder="For the opt-out notice"
            value={form.guardianEmail}
            onChange={set('guardianEmail')}
            error={errors.guardianEmail}
          />
        </div>
        <div className="md:col-span-2">
          <Checkbox
            label="Send the student an invite to link their profile"
            checked={form.invite}
            onChange={(e) => setForm((f) => ({ ...f, invite: e.target.checked }))}
          />
        </div>
      </form>
      <p role="alert" className="m-0 font-sans text-[14px] leading-[20px] text-danger empty:hidden">
        {problem}
      </p>
      <InstitutionDialogActions
        cancelLabel="Cancel"
        onCancel={onClose}
        primaryDisabled={busy}
        primaryLabel={busy ? 'Adding…' : 'Add student'}
        primaryType="submit"
        form={formId}
      />
    </InstitutionDialogShell>
  );
};

export default InstitutionAddStudentDialog;
