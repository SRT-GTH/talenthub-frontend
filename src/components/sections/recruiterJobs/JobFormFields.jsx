import { useEffect, useState } from 'react';
import { classNames } from '../../../utils/classNames.js';
import { loadEligibilityRules } from '../../../services/eligibilityRules.api.js';
import { fetchSavedCriteria } from '../../../services/recruiterScreening.api.js';
import { isRecruiterSession } from '../../../services/recruiterShell.api.js';
import { isSampleMode } from '../../../utils/sampleMode.js';
import { under18Allowed } from '../../../utils/opportunityTypes.js';
import {
  MAX_SKILL_LENGTH,
  addSkills,
  normaliseSkills,
  postingShapeOf,
  removeSkill,
  toggleSkill,
} from './liveJobForm.js';
import {
  AreaBox,
  CheckRow,
  Field,
  Select,
  SetupPills,
  SkillInput,
  SkillPill,
  TextBox,
} from './jobFormControls.jsx';
import {
  DEPARTMENTS,
  EMPLOYMENT_MENU_LABEL,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  FORM_SECTIONS,
  LIVE_LOCATIONS,
  LIVE_PAY_TYPES,
  LOCATIONS,
  PAY_TYPES,
  SCREENING_GROUPS,
  SCREENING_NEW_LABEL,
  SCREENING_NONE_LABEL,
  SETTINGS_CHECKS,
  SKILL_SEARCH_PLACEHOLDER,
  SKILL_SUGGESTIONS,
  SKILLS_TOGGLE_HINT,
  TEMPLATE_SKILL_SEARCH_PLACEHOLDER,
  BUILD_TEMPLATE,
  WORK_SETUPS,
} from './jobFormData.js';
import { SetupIcon, PlusGlyph } from './jobIcons.jsx';

/*
 * JobFormFields — the five section cards shared by "Create job" (JT-03…JT-07), "Build a template" (CT-01/CT-02) and "Edit posting" (JM-03).
 * Figma: Form column 925 wide, five cards (white, 16px radius, 24px padding, 20px gap) each headed by a numbered badge, a 22/600 title and a 12px subtitle.
 * Props: values, set(key, value), variant ('job' | 'template' | 'edit'), menu (the open dropdown key or ''), setMenu(key | ''), errors ({ pay, deadline, location }), query/setQuery (location search).
 * Skills (WP-R2-05) are { name, required } objects; "Add a skill" adds them, a chip's name toggles required / nice to have.
 * Signed in (ADR-15): Ghana places without sample counts, and pay types without "(GBP)".
 */
const SectionCard = ({ n, title, subtitle, children }) => (
  <section className="flex flex-col gap-[20px] rounded-[16px] border border-solid border-[#e1eae2] bg-white p-[24px] max-sm:p-[16px]">
    <header className="flex items-center gap-[12px]">
      <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[#ebf1ec] font-sans text-[14px] leading-[20px] font-semibold text-[#2a5730]">
        {n}
      </span>
      <div className="flex min-w-0 flex-col gap-[2px]">
        <h2 className="m-0 font-heading text-[22px] leading-[26px] font-semibold tracking-[-0.44px] text-[#111]">
          {title}
        </h2>
        <p className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">{subtitle}</p>
      </div>
    </header>
    {children}
  </section>
);

/* Where "Create new criteria" goes: the screening criteria builder ("Save as template" there adds a set to this list). */
const SCREENING_BUILDER_PATH = '/recruiter/job-screening';

/* Signed in (ADR-15): the screening dropdown lists the recruiter's own saved criteria (GET /recruiter/screening-criteria, as the
 * Templates screen does), never the sample groups. Sample mode keeps the Figma groups. The list is read again when the
 * recruiter comes back to this tab, so a set saved in the builder (opened in a new tab) shows without a reload. */
const useScreeningGroups = () => {
  const live = isRecruiterSession() && !isSampleMode();
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    if (!live) return undefined;
    let alive = true;
    const load = () =>
      fetchSavedCriteria()
        .then((rows) => alive && setSaved(rows))
        .catch(() => alive && setSaved((prev) => prev || []));
    load();
    window.addEventListener('focus', load);
    return () => {
      alive = false;
      window.removeEventListener('focus', load);
    };
  }, [live]);
  if (!live) return SCREENING_GROUPS;
  const items = (saved || [])
    .filter((c) => c && c.name)
    .map((c) => ({
      value: c.name,
      label: c.name,
      description: c.isDefault ? 'Your default criteria' : 'Saved by your team',
    }));
  return items.length ? [{ label: 'SAVED BY YOUR TEAM', items }] : [];
};

const Grid = ({ cols = 3, children }) => (
  <div
    className={classNames(
      'grid gap-[16px] max-sm:grid-cols-1',
      cols === 3 && 'sm:grid-cols-3',
      cols === 2 && 'sm:grid-cols-2'
    )}
  >
    {children}
  </div>
);

const toGroups = (items) => [
  { items: items.map((i) => (typeof i === 'string' ? { value: i, label: i } : i)) },
];

const formatCount = (n) => n.toLocaleString('en-US');

const JobFormFields = ({
  values,
  set,
  variant = 'job',
  menu = '',
  setMenu,
  errors = {},
  query = '',
  setQuery,
}) => {
  const isTemplate = variant === 'template';
  const live = isRecruiterSession();
  const screeningGroups = useScreeningGroups();
  const open = (key) => menu === key;
  const toggle = (key) => (next) => setMenu(next ? key : '');
  const points = values.responsibilities.length;
  const skills = normaliseSkills(values.skills);
  const unpaid = values.payType === 'Unpaid';
  const typed = query.trim();
  const suggested = (live ? LIVE_LOCATIONS : LOCATIONS).filter((l) =>
    l.label.toLowerCase().includes(typed.toLowerCase())
  );
  // Any town works: what the recruiter typed is offered first when it isn't one of the suggestions.
  const locationItems =
    typed && !suggested.some((l) => l.value.toLowerCase() === typed.toLowerCase())
      ? [{ value: typed, label: `Use “${typed}”`, description: 'Typed location' }, ...suggested]
      : suggested;
  const skillPlaceholder = isTemplate
    ? TEMPLATE_SKILL_SEARCH_PLACEHOLDER
    : SKILL_SEARCH_PLACEHOLDER;

  // "Accept applications from talent under 18": offered only where the eligibility rules (platform config, ADR-06) let
  // an under-18 apply to this kind of posting; the backend re-checks it on save.
  const [rules, setRules] = useState(null);
  useEffect(() => {
    let live = true;
    loadEligibilityRules().then((r) => {
      if (live) setRules(r);
    });
    return () => {
      live = false;
    };
  }, []);
  const under18Ok = under18Allowed(rules, postingShapeOf(values));
  useEffect(() => {
    if (!under18Ok && values.under18) set('under18', false);
  }, [under18Ok, values.under18, set]);

  return (
    <div className="flex min-w-0 flex-col gap-[20px]">
      <SectionCard n={1} {...FORM_SECTIONS.basics}>
        <Field label="Job title" required htmlFor="job-title">
          <TextBox
            id="job-title"
            value={values.title}
            onChange={(v) => set('title', v)}
            placeholder="e.g. Junior Frontend Developer"
          />
        </Field>
        <Grid>
          <Field label="Department" required htmlFor="job-department">
            <Select
              id="job-department"
              value={values.department}
              groups={toGroups(DEPARTMENTS)}
              open={open('department')}
              onOpenChange={toggle('department')}
              onChange={(v) => set('department', v)}
            />
          </Field>
          <Field label="Employment type" required htmlFor="job-employment">
            <Select
              id="job-employment"
              value={values.employment}
              groups={[{ label: EMPLOYMENT_MENU_LABEL, items: EMPLOYMENT_TYPES }]}
              open={open('employment')}
              onOpenChange={toggle('employment')}
              onChange={(v) => set('employment', v)}
              menuWidth="w-[320px]"
            />
          </Field>
          <Field label="Experience level" required htmlFor="job-experience">
            <Select
              id="job-experience"
              value={values.experience}
              groups={toGroups(EXPERIENCE_LEVELS)}
              open={open('experience')}
              onOpenChange={toggle('experience')}
              onChange={(v) => set('experience', v)}
            />
          </Field>
        </Grid>
      </SectionCard>

      <SectionCard n={2} {...FORM_SECTIONS.pay}>
        <div className="flex flex-col gap-[10px]">
          <span className="font-sans text-[14px] leading-[20px] font-medium text-[#111]">
            Work setup <span className="text-[#2e8b57]">*</span>
          </span>
          <SetupPills
            value={values.setup}
            onChange={(v) => set('setup', v)}
            options={WORK_SETUPS}
            icons={{
              'On-site': <SetupIcon kind="onsite" />,
              Hybrid: <SetupIcon kind="hybrid" />,
              Remote: <SetupIcon kind="remote" />,
            }}
          />
        </div>
        <div className="grid gap-[16px] max-sm:grid-cols-1 sm:grid-cols-[2fr_1fr]">
          <Field label="Location" required htmlFor="job-location" error={errors.location}>
            <Select
              id="job-location"
              searchable
              error={Boolean(errors.location)}
              value={values.location}
              placeholder={isTemplate ? 'Search a city or area' : 'Search a city or area'}
              groups={toGroups(locationItems)}
              open={open('location')}
              onOpenChange={toggle('location')}
              onChange={(v) => {
                set('location', v);
                setQuery?.('');
              }}
              query={query}
              onQuery={setQuery}
            />
          </Field>
          <Field label="Openings" required htmlFor="job-openings">
            <TextBox
              id="job-openings"
              value={values.openings}
              inputMode="numeric"
              onChange={(v) => set('openings', v)}
            />
          </Field>
        </div>
        <Grid>
          <Field label="Pay type" required htmlFor="job-pay-type">
            <Select
              id="job-pay-type"
              value={values.payType}
              groups={toGroups(live ? LIVE_PAY_TYPES : PAY_TYPES)}
              open={open('payType')}
              onOpenChange={toggle('payType')}
              onChange={(v) => set('payType', v)}
            />
          </Field>
          {/* Unpaid has no amounts to enter or show (WP-R2-05). */}
          {unpaid ? null : (
            <Field label="Minimum (GHS)" required htmlFor="job-min" error={errors.pay}>
              <TextBox
                id="job-min"
                value={values.min}
                inputMode="numeric"
                error={Boolean(errors.pay)}
                onChange={(v) => set('min', v)}
              />
            </Field>
          )}
          {unpaid ? null : (
            <Field label="Maximum (GHS)" required htmlFor="job-max">
              <TextBox
                id="job-max"
                value={values.max}
                inputMode="numeric"
                onChange={(v) => set('max', v)}
              />
            </Field>
          )}
        </Grid>
        {unpaid ? null : (
          <CheckRow
            checked={values.showPay}
            onChange={(v) => set('showPay', v)}
            label="Show pay range on the posting"
            hint={values.payHint}
          />
        )}
      </SectionCard>

      <SectionCard n={3} {...FORM_SECTIONS.description}>
        <Field label="About the role *" htmlFor="job-about">
          <AreaBox
            id="job-about"
            value={values.about}
            onChange={(v) => set('about', v)}
            placeholder="What will this person do, and why does it matter?"
            counter={`${values.about.length} / ${formatCount(1000)}`}
          />
        </Field>
        <Field label="Responsibilities *" htmlFor="job-responsibilities">
          <AreaBox
            id="job-responsibilities"
            value={values.responsibilities.map((line) => `• ${line}`).join('\n')}
            onChange={(v) =>
              set(
                'responsibilities',
                v
                  .split('\n')
                  .map((line) => line.replace(/^•\s?/, ''))
                  .filter((line, index, all) => line.trim() || index < all.length - 1)
              )
            }
            rows={Math.max(3, points)}
            placeholder="Add 3–6 short points, one per line"
            counter={`${points} ${points === 1 ? 'point' : 'points'}`}
          />
        </Field>
      </SectionCard>

      <SectionCard n={4} {...FORM_SECTIONS.skills}>
        {skills.length ? (
          <div className="flex flex-col gap-[8px]">
            <div className="flex flex-wrap gap-[8px]">
              {skills.map((skill) => (
                <SkillPill
                  key={skill.name.toLowerCase()}
                  name={skill.name}
                  required={skill.required}
                  onToggle={() => set('skills', toggleSkill(skills, skill.name))}
                  onRemove={() => set('skills', removeSkill(skills, skill.name))}
                />
              ))}
            </div>
            <p className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">
              {SKILLS_TOGGLE_HINT}
            </p>
          </div>
        ) : isTemplate || live ? (
          <p className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">
            {BUILD_TEMPLATE.skillsEmpty}
          </p>
        ) : null}
        <Field label="Add a skill" htmlFor="job-skill">
          <SkillInput
            id="job-skill"
            skills={skills}
            placeholder={skillPlaceholder}
            suggestions={SKILL_SUGGESTIONS}
            maxLength={MAX_SKILL_LENGTH * 4}
            onAdd={(text) => {
              const out = addSkills(skills, text);
              if (out.skills.length !== skills.length) set('skills', out.skills);
              return out.error;
            }}
          />
        </Field>
      </SectionCard>

      <SectionCard n={5} {...FORM_SECTIONS.settings}>
        <Grid cols={2}>
          {isTemplate ? null : (
            <Field
              label="Application deadline"
              required
              htmlFor="job-deadline"
              error={errors.deadline}
            >
              <TextBox
                id="job-deadline"
                value={values.deadline}
                placeholder="DD / MM / YYYY"
                error={Boolean(errors.deadline)}
                onChange={(v) => set('deadline', v)}
              />
            </Field>
          )}
          <Field
            label="Screening criteria"
            required
            htmlFor="job-screening"
            error={errors.screening}
            className={isTemplate ? 'sm:col-span-2' : ''}
          >
            <Select
              id="job-screening"
              value={values.screening}
              placeholder="Choose screening criteria"
              groups={screeningGroups}
              footer={[
                { id: 'new', label: SCREENING_NEW_LABEL, icon: <PlusGlyph /> },
                { id: 'none', label: SCREENING_NONE_LABEL },
              ]}
              // "No screening" is a choice of its own: the field shows it and the posting checklist counts it.
              // "Create new criteria" opens the builder in a new tab, so what is typed here is kept.
              onFooter={(id) => {
                if (id === 'none') set('screening', SCREENING_NONE_LABEL);
                else if (id === 'new')
                  window.open(SCREENING_BUILDER_PATH, '_blank', 'noopener,noreferrer');
              }}
              error={Boolean(errors.screening)}
              open={open('screening')}
              onOpenChange={toggle('screening')}
              onChange={(v) => set('screening', v)}
              menuWidth="w-[420px] max-w-[calc(100vw-48px)] right-0 left-auto"
            />
          </Field>
        </Grid>
        <div className="flex flex-col gap-[16px]">
          {SETTINGS_CHECKS.map((check) => {
            const locked = check.id === 'under18' && !under18Ok;
            return (
              <CheckRow
                key={check.id}
                checked={!locked && Boolean(values[check.id])}
                disabled={locked}
                onChange={(v) => set(check.id, v)}
                label={check.label}
                hint={
                  locked
                    ? `Not available for ${values.employment || 'this kind of'} roles: the platform’s rules keep under-18s off this kind of work.`
                    : check.hint
                }
              />
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
};

export default JobFormFields;
