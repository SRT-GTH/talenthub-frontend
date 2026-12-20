import { employmentTypeOf } from '../../../utils/opportunityTypes.js';
import { SCREENING_NONE_LABEL } from './jobFormData.js';

/*
 * liveJobForm - turns the "Create job" page's values (JobFormPage / BLANK_FORM keys) into the form
 * POST /opportunities/from-buddy reads (backend utils/jobPostForm.js formToOpportunity), so the page
 * and Career Buddy create postings the same way: company from the recruiter's organisation, category
 * from the job type, fair-hiring wording check, posting limit, and publish (or a draft while the
 * organisation affiliation is pending).
 * Employment type (ADR-07) is saved as its own field, so Part-time, Contract, Gig / temporary and Volunteer stay what the
 * recruiter chose; the under-18 option (openToUnder18) is saved and reloaded too.
 * Screening criteria: the dropdown's value (a saved set's name, or the "No screening" label) is saved on the posting as
 * screeningChoice { mode: 'none' } | { mode: 'criteria', name } and reloaded on edit. The server checks the set is one of
 * the recruiter's own (422 SCREENING_CRITERIA_NOT_FOUND). It only sets where the Screening page starts for the posting.
 */

/** The dropdown's value -> what is saved; undefined when nothing is chosen (a draft may be saved without one). */
export const screeningChoiceOf = (value) => {
  const v = String(value || '').trim();
  if (!v) return undefined;
  return v === SCREENING_NONE_LABEL ? { mode: 'none' } : { mode: 'criteria', name: v };
};

/** The saved choice -> the dropdown's value. A set deleted since reads as "No screening" (the server says so). */
export const screeningValueOf = (choice) => {
  if (choice?.mode === 'criteria' && choice.name) return choice.name;
  return choice?.mode === 'none' ? SCREENING_NONE_LABEL : '';
};

const JOB_TYPE = {
  'full-time': 'full-time',
  'part-time': 'part-time',
  contract: 'contract',
  internship: 'internship',
  // National Service: backend type government-program (utils/jobPostForm.js "national-service").
  'national service (nss)': 'national-service',
  apprenticeship: 'apprenticeship',
  'gig / temporary': 'temporary',
  volunteer: 'volunteer',
};

// Page "Employment type" -> the stored category, duration and employment type (same as backend utils/jobPostForm.js).
const STORED_TYPE = {
  'full-time': { type: 'full-time-job', duration: 'permanent', employmentType: 'full-time' },
  'part-time': { type: 'full-time-job', duration: 'permanent', employmentType: 'part-time' },
  contract: { type: 'full-time-job', duration: 'contract', employmentType: 'contract' },
  temporary: { type: 'full-time-job', duration: 'temporary', employmentType: 'temporary' },
  volunteer: { type: 'full-time-job', duration: 'temporary', employmentType: 'volunteer' },
  apprenticeship: {
    type: 'full-time-job',
    duration: 'temporary',
    employmentType: 'apprenticeship',
  },
  internship: { type: 'internship', duration: 'internship', employmentType: 'internship' },
  'national-service': { type: 'government-program', duration: 'temporary', employmentType: null },
};

const ARRANGEMENT = { 'on-site': 'on-site', hybrid: 'hybrid', remote: 'remote' };

const FREQUENCY = {
  'monthly salary': 'month',
  'yearly salary': 'year',
  'yearly salary (gbp)': 'year',
  'hourly rate': 'hour',
  stipend: 'month',
};

// Page "Pay type" -> the stored salary.payType (backend utils/opportunityPay.js), so it reloads as chosen (WP-R2-05).
const PAY_KEY = {
  'monthly salary': 'salary',
  'yearly salary': 'salary',
  'yearly salary (gbp)': 'salary',
  'hourly rate': 'hourly',
  stipend: 'stipend',
  unpaid: 'unpaid',
};

/* ---------- skills (WP-R2-05): { name, required } objects from load to save ---------- */

export const MAX_SKILLS = 20;
export const MAX_SKILL_LENGTH = 80;
const skillKey = (name) =>
  String(name || '')
    .trim()
    .toLowerCase();

/** API skills ({ name, isRequired }), form skills ({ name, required }) or plain names -> [{ name, required, level? }]. */
export const normaliseSkills = (list) => {
  const out = [];
  const seen = new Set();
  (Array.isArray(list) ? list : []).forEach((s) => {
    const name = String(typeof s === 'string' ? s : s?.name || '').trim();
    if (!name || seen.has(skillKey(name))) return;
    seen.add(skillKey(name));
    const required = typeof s === 'string' || !(s.required === false || s.isRequired === false);
    out.push(s?.level ? { name, required, level: s.level } : { name, required });
  });
  return out;
};

/**
 * "Add a skill": one typed or picked skill, or several separated by commas. New skills are required (the toggle on the
 * chip makes one nice to have). Returns { skills, error }: error names the first one that wasn't added (empty, too long,
 * already there, too many); the others are still added.
 */
export const addSkills = (skills, text, required = true) => {
  let list = normaliseSkills(skills);
  let error = '';
  const names = String(text || '')
    .split(',')
    .map((n) => n.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (!names.length) return { skills: list, error: 'Type a skill first.' };
  names.forEach((name) => {
    let problem = '';
    if (name.length > MAX_SKILL_LENGTH)
      problem = `Keep each skill under ${MAX_SKILL_LENGTH} characters.`;
    else if (list.some((s) => skillKey(s.name) === skillKey(name)))
      problem = `${name} is already in the list.`;
    else if (list.length >= MAX_SKILLS) problem = `You can add up to ${MAX_SKILLS} skills.`;
    if (problem) error = error || problem;
    else list = [...list, { name, required }];
  });
  return { skills: list, error };
};

export const removeSkill = (skills, name) =>
  normaliseSkills(skills).filter((s) => skillKey(s.name) !== skillKey(name));

export const toggleSkill = (skills, name) =>
  normaliseSkills(skills).map((s) =>
    skillKey(s.name) === skillKey(name) ? { ...s, required: !s.required } : s
  );

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "30 / 11 / 2026", "30/11/2026", "2026-11-30" or "30 Nov 2026" -> { day, month, year } or null. */
export const parseDeadline = (text) => {
  const s = String(text || '').trim();
  let m = s.match(/^(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})$/);
  if (m) return { day: Number(m[1]), month: Number(m[2]), year: Number(m[3]) };
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return { day: Number(m[3]), month: Number(m[2]), year: Number(m[1]) };
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4})$/);
  if (m) {
    const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1;
    if (month) return { day: Number(m[1]), month, year: Number(m[3]) };
  }
  return null;
};

const amount = (text) => {
  const n = Number(String(text ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/* ---------- stored posting <-> page values (posting detail, Edit posting) ---------- */

const EMPLOYMENT_OF = (opp) => {
  if (opp.type === 'internship') return 'Internship';
  if (opp.type === 'government-program') return 'National Service (NSS)';
  return (
    {
      'part-time': 'Part-time',
      contract: 'Contract',
      temporary: 'Gig / temporary',
      volunteer: 'Volunteer',
      apprenticeship: 'Apprenticeship',
      internship: 'Internship',
    }[employmentTypeOf(opp)] || 'Full-time'
  );
};
const SETUP_OF = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' };
const PAY_OF = {
  monthly: 'Monthly salary',
  yearly: 'Yearly salary',
  hourly: 'Hourly rate',
  weekly: 'Monthly salary',
};

/** The stored pay type back to the page's label (WP-R2-05: an Unpaid posting reloaded as "Stipend"). */
const payTypeOf = (opp) => {
  const sal = opp.salary || {};
  if (sal.payType === 'unpaid') return 'Unpaid';
  if (sal.payType === 'stipend') return 'Stipend';
  if (sal.payType === 'hourly') return 'Hourly rate';
  if (sal.payType === 'salary') return sal.type === 'yearly' ? 'Yearly salary' : 'Monthly salary';
  if (sal.min || sal.max) return PAY_OF[sal.type] || 'Monthly salary';
  // Saved before the pay type was stored: no amount on an internship or a volunteer role means unpaid.
  return opp.type === 'internship' || employmentTypeOf(opp) === 'volunteer' ? 'Unpaid' : '';
};
const pad = (n) => String(n).padStart(2, '0');

/** "About" and the bullet lists back out of the description the backend built (formToOpportunity). */
export const splitDescription = (text) => {
  const s = String(text || '');
  const grab = (label) => {
    const m = s.match(new RegExp(`${label}:\\n((?:- .*(?:\\n|$))+)`));
    return m
      ? m[1]
          .split('\n')
          .map((l) => l.replace(/^- /, '').trim())
          .filter(Boolean)
      : [];
  };
  const first = s.split(/\n\n(?:Responsibilities|Qualifications):\n/)[0].trim();
  // "Description to follow." is the backend's stand-in for a draft saved without one.
  const about = first === 'Description to follow.' ? '' : first;
  return {
    about,
    responsibilities: grab('Responsibilities'),
    qualifications: grab('Qualifications'),
  };
};

export const placeLabel = (loc = {}) => {
  if (loc.type === 'remote' && !loc.address && !loc.city) return 'Remote · anywhere in Ghana';
  return loc.address || [loc.city, loc.region].filter(Boolean).join(', ') || '';
};

export const fromOpportunity = (opp = {}) => {
  const { about, responsibilities } = splitDescription(opp.description);
  const d = opp.deadlineDate ? new Date(opp.deadlineDate) : null;
  const sal = opp.salary || {};
  const payType = payTypeOf(opp);
  const unpaid = payType === 'Unpaid';
  return {
    title: opp.title || '',
    department:
      (opp.tags || []).find((t) =>
        ['Design', 'Engineering', 'Marketing', 'Operations', 'Finance'].includes(t)
      ) || '',
    employment: EMPLOYMENT_OF(opp),
    experience: '',
    setup: SETUP_OF[opp.location?.type] || 'On-site',
    location: placeLabel(opp.location),
    openings: '1',
    payType,
    min: !unpaid && sal.min != null ? String(sal.min) : '0',
    max: !unpaid && sal.max != null ? String(sal.max) : '0',
    // "Show pay range on the posting" as saved (shown unless the recruiter unticked it).
    showPay: sal.showPayRange !== false,
    about,
    responsibilities,
    // Kept as { name, required } so the chips have names and Remove takes one skill (WP-R2-05).
    skills: normaliseSkills(opp.skills),
    deadline:
      d && !Number.isNaN(d.getTime())
        ? `${pad(d.getUTCDate())} / ${pad(d.getUTCMonth() + 1)} / ${d.getUTCFullYear()}`
        : '',
    screening: screeningValueOf(opp.screeningChoice),
    confirmation: true,
    gthProfile: true,
    under18: opp.openToUnder18 === true,
  };
};

/** Page values -> the stored shape the eligibility rules read ({ type, employmentType, duration, salary }). */
export const postingShapeOf = (values) => {
  const form = toBuddyForm(values);
  const stored = STORED_TYPE[form.jobType] || STORED_TYPE['full-time'];
  return {
    type: stored.type,
    employmentType: stored.employmentType,
    duration: { type: stored.duration },
    salary: { min: form.salaryMin ?? 0, max: form.salaryMax ?? 0 },
  };
};

/** Page values -> PUT /opportunities/:id updates (owner fields only; status is never sent from here). */
export const toPostingUpdates = (values, current = {}) => {
  const form = toBuddyForm(values);
  const sections = [form.description];
  if (form.responsibilities.length)
    sections.push(`Responsibilities:\n${form.responsibilities.map((r) => `- ${r}`).join('\n')}`);
  const kept = splitDescription(current.description).qualifications;
  if (kept.length) sections.push(`Qualifications:\n${kept.map((q) => `- ${q}`).join('\n')}`);
  const description = sections.filter(Boolean).join('\n\n').slice(0, 5000);
  const arrangement =
    { 'on-site': 'onsite', hybrid: 'hybrid', remote: 'remote' }[form.workArrangement] || 'onsite';
  const updates = {
    title: form.jobTitle,
    description,
    shortDescription: (form.description || description).slice(0, 300),
    // City and region are worked out from the address by the backend (utils/jobPostForm.js placeOf).
    location: { type: arrangement, address: form.workLocation, country: 'Ghana' },
    skills: normaliseSkills(values.skills).map((s) => ({
      name: s.name,
      isRequired: s.required,
      ...(s.level ? { level: s.level } : {}),
    })),
    // Employment type and the under-18 option are kept on edit (ADR-06 / ADR-07); the backend re-checks the option.
    ...(() => {
      const shape = postingShapeOf(values);
      return { type: shape.type, employmentType: shape.employmentType, duration: shape.duration };
    })(),
    openToUnder18: form.openToUnder18,
    // Only when one is chosen: an untouched empty field leaves the stored choice as it is.
    ...(form.screening ? { screeningChoice: form.screening } : {}),
  };
  // Pay is always sent, so switching to Unpaid (or clearing the amounts) is saved too (WP-R2-05).
  const currency = current.salary?.currency || form.currency || 'GHS';
  const period =
    { month: 'monthly', year: 'yearly', hour: 'hourly' }[
      form.salaryFrequency || FREQUENCY[String(values.payType || '').toLowerCase()]
    ] || 'monthly';
  if (form.payType === 'unpaid') {
    updates.salary = { currency, payType: 'unpaid', showPayRange: form.showPayRange };
  } else if (form.salaryMin != null || form.salaryMax != null) {
    updates.salary = {
      currency,
      min: form.salaryMin,
      max: form.salaryMax,
      type: period,
      ...(form.payType ? { payType: form.payType } : {}),
      showPayRange: form.showPayRange,
    };
  } else if (form.payType) {
    updates.salary = {
      currency,
      type: period,
      payType: form.payType,
      showPayRange: form.showPayRange,
    };
  }
  if (form.deadlineDay) {
    updates.deadlineDate = new Date(
      Date.UTC(form.deadlineYear, form.deadlineMonth - 1, form.deadlineDay, 23, 59, 59)
    ).toISOString();
  }
  return updates;
};

export const toBuddyForm = (values) => {
  const v = values || {};
  const deadline = parseDeadline(v.deadline);
  const pay = String(v.payType || '').toLowerCase();
  const min = amount(v.min);
  const max = amount(v.max);
  const paid = pay && pay !== 'unpaid' && (min !== null || max !== null);
  return {
    jobTitle: String(v.title || '').trim(),
    description: String(v.about || '').trim(),
    responsibilities: (v.responsibilities || []).map((r) => String(r).trim()).filter(Boolean),
    jobType: JOB_TYPE[String(v.employment || '').toLowerCase()] || 'full-time',
    department: String(v.department || '').trim(),
    workArrangement: ARRANGEMENT[String(v.setup || '').toLowerCase()] || 'on-site',
    workLocation: String(v.location || '')
      .replace(/\s*·\s*/g, ', ')
      .trim(),
    ...(paid
      ? {
          salaryMode: 'range',
          salaryMin: min ?? max,
          salaryMax: max ?? min,
          salaryFrequency: FREQUENCY[pay] || 'month',
          currency: pay.includes('gbp') ? 'GBP' : 'GHS',
        }
      : {}),
    ...(deadline
      ? { deadlineDay: deadline.day, deadlineMonth: deadline.month, deadlineYear: deadline.year }
      : {}),
    // Pay type and "Show pay range" are stored (backend utils/opportunityPay.js).
    ...(PAY_KEY[pay] ? { payType: PAY_KEY[pay] } : {}),
    showPayRange: v.showPay !== false,
    // { name, required }: the backend keeps the required / nice-to-have choice (utils/jobPostForm.js skillsOf).
    skills: normaliseSkills(v.skills).map((s) => ({ name: s.name, required: s.required })),
    openToUnder18: Boolean(v.under18),
    ...(screeningChoiceOf(v.screening) ? { screening: screeningChoiceOf(v.screening) } : {}),
  };
};
