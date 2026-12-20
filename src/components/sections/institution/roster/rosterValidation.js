import { ageOn } from './csvImport.js';

/*
 * rosterValidation — validation of the "Add one student" form (the server repeats every rule: utils/institution/rosterRules.js checkRow()).
 * Rules (ADR-11/12/13): full name (first and last), gender, education level, year group of that level and a real past date of birth
 * (10 to 100 years old) are required; an email OR a phone number for the student, each one given must look right; identity follows the
 * platform setting: Ghana Card (GHA-000000000-0) required / optional / off, with the student ID standing in for it when the setting allows;
 * parent or guardian contacts must look right when given, but an under-18 without one is still added (flagged), so it is a note, not an error.
 * validateStudent(form, identity) → { errors: { field: message }, under18: boolean, dob: Date | null, noGuardian: boolean }
 */
const CARD = /^GHA-?\d{9}-?\d$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s-]{9,18}$/;

export const GENDERS = ['Male', 'Female', 'Other'];

export const parseDob = (v) => {
  const m = /^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})$/.exec(String(v || '').trim());
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d)
    return null;
  return date;
};

export const validateStudent = (
  f,
  identity = { ghanaCard: 'optional', studentIdAlternative: true }
) => {
  const errors = {};
  if (!f.name.trim() || f.name.trim().split(/\s+/).length < 2)
    errors.name = 'Enter the student’s first and last name.';
  if (!GENDERS.includes(f.gender)) errors.gender = 'Choose Male, Female or Other.';
  if (!f.level) errors.level = 'Choose the education level.';
  if (f.level && !f.grade) errors.grade = 'Choose the year group.';
  const dob = parseDob(f.dob);
  let under18 = false;
  if (!f.dob.trim()) errors.dob = 'Enter the date of birth as DD / MM / YYYY.';
  else if (!dob) errors.dob = 'That isn’t a real date. Use DD / MM / YYYY.';
  else if (dob > new Date()) errors.dob = 'The date of birth is in the future.';
  else if (ageOn(dob) < 10)
    errors.dob = 'The student looks younger than 10. Check the date of birth.';
  else if (ageOn(dob) > 100) errors.dob = 'Check the date of birth (over 100 years ago).';
  else under18 = ageOn(dob) < 18;

  const email = f.email.trim();
  const phone = f.phone.trim();
  if (!email && !phone) errors.email = 'Add an email or a phone number.';
  if (email && !EMAIL.test(email)) errors.email = 'Enter a valid email address.';
  if (phone && !PHONE.test(phone)) errors.phone = 'Enter a valid phone number.';

  const card = f.card.trim();
  if (identity.ghanaCard !== 'off' && card && !CARD.test(card))
    errors.card = 'Enter the Ghana Card number as GHA-000000000-0.';
  if (identity.ghanaCard === 'required' && !card) {
    if (!identity.studentIdAlternative) errors.card = 'Enter the Ghana Card number.';
    else if (!f.index.trim()) errors.card = 'Add the Ghana Card number or the student ID.';
  }

  if (f.invite && !email && !phone && !errors.email)
    errors.email = 'Add the student’s email or phone to send an invite.';
  const gPhone = (f.guardian || '').trim();
  const gEmail = (f.guardianEmail || '').trim();
  if (gPhone && !PHONE.test(gPhone)) errors.guardian = 'Enter a valid phone number.';
  if (gEmail && !EMAIL.test(gEmail)) errors.guardianEmail = 'Enter a valid email address.';
  return { errors, under18, dob, noGuardian: under18 && !gPhone && !gEmail };
};
