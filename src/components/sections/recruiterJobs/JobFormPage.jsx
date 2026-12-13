import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import JobFormFields from './JobFormFields.jsx';
import { Field, Select, TextBox, CheckRow } from './jobFormControls.jsx';
import { JobButton } from './jobButtons.jsx';
import { BackCrumb, FlowBanner, FlowHeading, PageFrame } from './jobFlowParts.jsx';
import {
  PublishingDialog,
  SaveTemplateDialog,
  ConfirmSaveDialog,
  VisibilityGroup,
} from './jobFlowDialogs.jsx';
import {
  CheckCircle,
  FileGlyph,
  InfoCircle,
  SaveGlyph,
  WarnTriangle,
  BellGlyph,
} from './jobIcons.jsx';
import {
  BLANK_FORM,
  BUILD_TEMPLATE,
  CATEGORIES,
  CREATE_JOB,
  EDIT_POSTING,
  JUNIOR_FRONTEND,
  LIBRARY_TEMPLATES,
  LIVE_JOB_FORM,
  PRODUCT_DESIGNER,
  SENIOR_UX,
} from './jobFormData.js';

import { isRecruiterSession, refreshRecruiterShell } from '../../../services/recruiterShell.api.js';
import { jobPostErrorText, postJobFromBuddy } from '../../../services/recruiterJobs.api.js';
import { fromOpportunity, normaliseSkills, toBuddyForm, toPostingUpdates } from './liveJobForm.js';
import { useLivePosting } from './useLivePosting.js';
import {
  fetchMyTemplates,
  saveDraftFromForm,
  saveTemplate,
  updatePosting,
} from '../../../services/recruiterPostings.api.js';

/* Edit posting: what changed since the posting was loaded (the aside list and the confirm dialog). */
const CHANGE_FIELDS = [
  { key: 'title', label: 'Job title', notify: true },
  { key: 'location', label: 'Location', notify: true },
  { key: 'setup', label: 'Work setup', notify: true },
  { keys: ['payType', 'min', 'max', 'showPay'], label: 'Pay', notify: true },
  { key: 'skills', label: 'Required skills', notify: true },
  { key: 'deadline', label: 'Deadline' },
  { key: 'employment', label: 'Employment type' },
  { key: 'screening', label: 'Screening criteria' },
  { keys: ['about', 'responsibilities'], label: 'Description' },
];
const same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
const diffChanges = (initial, values) =>
  initial
    ? CHANGE_FIELDS.filter((f) =>
        (f.keys || [f.key]).some((k) => !same(initial[k], values[k]))
      ).map((f) => {
        const k = f.key;
        const from = k && typeof initial[k] === 'string' ? initial[k] : '';
        const to = k && typeof values[k] === 'string' ? values[k] : '';
        return {
          label: from && to ? `${f.label}: ${from} → ${to}` : `${f.label} changed`,
          note: f.notify ? 'Applicants see this change' : 'Safe change',
          notify: Boolean(f.notify),
        };
      })
    : null;

const log = debug('JobFormPage');

/*
 * JobFormPage — "Create job" (mode 'job'), "Build a template" ('template') and "Edit posting" ('edit').
 * Figma "Recruiter - Job Postings" 10103:59491. URL state (mock data, no route guards):
 *   /recruiter/job-postings/new?template=product-designer          JT-03 pre-filled      (no `template` = blank form)
 *     &menu=employment | location (&q=Acc) | screening               JT-04 / JT-05 / JT-06 dropdown open
 *     &state=errors                                                  JT-07 validation errors (Publish job with bad data writes the same key)
 *     &state=publishing                                              JT-09 processing dialog (Publish job runs it, then opens the success dialog on the postings page)
 *   /recruiter/job-templates/new                                     CT-01 blank builder;  ?state=filled  CT-02
 *     &modal=save                                                    CT-03 save dialog;  &menu=category  CT-04;  &state=name-taken  CT-05
 *   /recruiter/job-postings/:id/edit                                 JM-03 edit a live posting;  ?modal=confirm  JM-04
 * Everything the user does writes the same keys, so reload, deep-link and back all work.
 */
const toNumber = (text) => Number(String(text ?? '').replace(/[^0-9.]/g, '')) || 0;

const validate = (values, mode) => {
  const errors = {};
  if (toNumber(values.min) > toNumber(values.max) && toNumber(values.max) > 0) {
    errors.pay = `Minimum can’t be higher than maximum (GHS ${values.max})`;
  }
  if (mode === 'job' && !values.deadline.trim()) errors.deadline = CREATE_JOB.errors.deadline;
  // Screening criteria is a required choice on a new posting; "No screening · review everyone yourself" is a valid one.
  if (mode === 'job' && !String(values.screening || '').trim()) {
    errors.screening = CREATE_JOB.errors.screening;
  }
  // WP-R2-05: Location is required to publish or to save a posting (the backend refuses it too: JOB_POST_INVALID).
  if (mode !== 'template' && !String(values.location || '').trim()) {
    errors.location = CREATE_JOB.errors.location;
  }
  return errors;
};

/* Signed in (ADR-15): an empty form shows pay unless the recruiter unticks it; never a sample posting. */
const liveBlank = () => ({ ...BLANK_FORM, showPay: true });
/** A GTH library template (Job Templates card id) as form values, or null. */
const libraryValues = (id) =>
  LIBRARY_TEMPLATES[id] ? { ...liveBlank(), ...LIBRARY_TEMPLATES[id].fields } : null;

const seedFor = (mode, params, routeId, live = false) => {
  if (live) {
    if (mode === 'template')
      return { ...liveBlank(), templateName: '', category: '', includeScreening: false };
    // Edit starts empty until the posting loads; a GTH template fills its own fields (WP-R2-05).
    if (mode === 'job') return libraryValues(routeId || params.get('template')) || liveBlank();
    return liveBlank();
  }
  if (mode === 'edit') return { ...SENIOR_UX };
  if (mode === 'template') {
    const filled = params.get('state') === 'filled' || params.get('modal') === 'save';
    return filled
      ? { ...JUNIOR_FRONTEND, templateName: JUNIOR_FRONTEND.title, includeScreening: true }
      : { ...BLANK_FORM, templateName: '', category: '', includeScreening: false };
  }
  if (params.get('template') === 'product-designer' || routeId === 'product-designer') {
    const base = { ...PRODUCT_DESIGNER };
    if (params.get('state') === 'errors') return { ...base, min: '12,000', deadline: '' };
    return base;
  }
  return { ...BLANK_FORM };
};

const Aside = ({ className, children }) => (
  <aside
    className={classNames(
      'flex min-w-0 flex-col gap-[16px] lg:sticky lg:top-[24px] lg:self-start',
      className
    )}
  >
    {children}
  </aside>
);

const AsideCard = ({ children, className }) => (
  <div
    className={classNames(
      'flex flex-col gap-[16px] rounded-[16px] border border-solid border-[#e1eae2] bg-white p-[20px]',
      className
    )}
  >
    {children}
  </div>
);

const Eyebrow = ({ children }) => (
  <span className="font-sans text-[12px] leading-[16px] font-semibold tracking-[0.4px] text-[#575755]">
    {children}
  </span>
);

/* Signed in: the checklist says what this form still needs (the drawn list said "5 skills (2 required)" on a blank form). */
const liveChecklist = (values, errors) => {
  const skills = normaliseSkills(values.skills);
  const required = skills.filter((s) => s.required).length;
  return [
    { label: 'Title and type', ok: Boolean(values.title.trim() && values.employment) },
    {
      label: 'Location and pay',
      ok: Boolean(String(values.location || '').trim() && values.payType) && !errors.pay,
    },
    { label: 'Description', ok: Boolean(values.about.trim()) },
    {
      label: skills.length
        ? `${skills.length} ${skills.length === 1 ? 'skill' : 'skills'} (${required} required)`
        : 'Skills',
      ok: skills.length > 0,
    },
    {
      label: 'Deadline and screening',
      ok: Boolean(values.deadline.trim() && String(values.screening || '').trim()),
    },
  ];
};

const JobAside = ({ values, errors, onPublish, onPreview, onDraft, live, applied }) => {
  const a = CREATE_JOB.aside;
  const failed = Object.keys(errors).length > 0;
  const bad = new Set(failed ? CREATE_JOB.errors.checklistBad : []);
  const items = live
    ? liveChecklist(values, errors)
    : a.checklist.map((label) => ({ label, ok: !bad.has(label) }));
  const ready = items.every((i) => i.ok);
  return (
    <Aside>
      <AsideCard>
        <Eyebrow>
          {live ? (ready ? LIVE_JOB_FORM.ready : LIVE_JOB_FORM.notReady) : a.status}
        </Eyebrow>
        <h2 className="m-0 font-heading text-[22px] leading-[26px] font-semibold tracking-[-0.44px] text-[#111]">
          {values.title || 'Untitled job'}
        </h2>
        {live && !applied ? null : (
          <span className="inline-flex w-fit items-center gap-[6px] rounded-full bg-[#ebf1ec] px-[10px] py-[4px] font-sans text-[12px] leading-[16px] font-medium text-[#2a5730]">
            <FileGlyph size={12} />
            {live ? LIVE_JOB_FORM.fromTemplate(applied.name) : a.fromTemplate}
          </span>
        )}
        <div className="flex flex-col gap-[12px]">
          <span className="font-sans text-[14px] leading-[20px] font-semibold text-[#111]">
            {a.checklistTitle}
          </span>
          <ul className="m-0 flex list-none flex-col gap-[10px] p-0">
            {items.map((item) => {
              const isBad = !item.ok;
              return (
                <li
                  key={item.label}
                  className={classNames(
                    'flex items-center gap-[8px] font-sans text-[14px] leading-[20px]',
                    isBad ? (live && !failed ? 'text-[#575755]' : 'text-[#c0392b]') : 'text-[#111]'
                  )}
                >
                  {isBad ? (
                    <InfoCircle size={16} />
                  ) : (
                    <CheckCircle size={16} className="text-[#2a5730]" />
                  )}
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-col gap-[12px]">
          <JobButton onClick={onPublish} className="w-full">
            {a.publish}
          </JobButton>
          <JobButton tone="ghost" onClick={onPreview} className="w-full">
            {a.preview}
          </JobButton>
          <button
            type="button"
            onClick={onDraft}
            className="inline-flex cursor-pointer items-center justify-center gap-[6px] border-0 bg-transparent p-0 font-sans text-[14px] leading-[20px] font-medium text-[#387440]"
          >
            <SaveGlyph size={14} />
            {a.draft}
          </button>
        </div>
      </AsideCard>
      <div className="rounded-[16px] bg-[#faf4e8] p-[20px]">
        <div className="flex flex-col gap-[6px]">
          <span className="font-sans text-[14px] leading-[20px] font-semibold text-[#111]">
            {a.tipTitle}
          </span>
          <p className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">{a.tip}</p>
        </div>
      </div>
    </Aside>
  );
};

const TemplateAside = ({
  values,
  set,
  menu,
  setMenu,
  visibility,
  setVisibility,
  onSave,
  onPreview,
}) => {
  const a = BUILD_TEMPLATE.aside;
  const ready = Boolean(values.title.trim());
  return (
    <Aside>
      <AsideCard className="gap-[18px]">
        <Eyebrow>{a.eyebrow}</Eyebrow>
        <Field label={a.nameLabel} required htmlFor="side-tpl-name">
          <TextBox
            id="side-tpl-name"
            value={values.templateName}
            placeholder={a.namePlaceholder}
            onChange={(v) => set('templateName', v)}
          />
        </Field>
        <Field label={a.categoryLabel} required htmlFor="side-tpl-category">
          <Select
            id="side-tpl-category"
            value={values.category}
            placeholder={a.categoryPlaceholder}
            groups={[{ items: CATEGORIES.map((c) => ({ value: c, label: c })) }]}
            open={menu === 'category-side'}
            onOpenChange={(next) => setMenu(next ? 'category-side' : '')}
            onChange={(v) => set('category', v)}
          />
        </Field>
        <VisibilityGroup visibility={visibility} setVisibility={setVisibility} compact />
        <hr className="m-0 h-px w-full border-0 bg-[#e1eae2]" />
        <CheckRow
          checked={values.includeScreening}
          onChange={(v) => set('includeScreening', v)}
          label={a.includeScreening}
        />
        <div className="flex flex-col gap-[12px]">
          <JobButton onClick={onSave} disabled={!ready} className="w-full">
            {a.save}
          </JobButton>
          <JobButton tone="ghost" onClick={onPreview} className="w-full">
            {a.preview}
          </JobButton>
          {ready ? null : (
            <p className="m-0 text-center font-sans text-[12px] leading-[16px] text-[#575755]">
              {a.hint}
            </p>
          )}
        </div>
      </AsideCard>
    </Aside>
  );
};

const EditAside = ({ onSave, onCancel, changes, saving, live, ready = true }) => {
  const a = EDIT_POSTING.aside;
  // Signed in: only real changes (the drawn "Pay range: GBP 50k–60k → 55k–65k" list is a sample, ADR-15).
  const list = changes || (live ? [] : a.changes);
  return (
    <Aside>
      <AsideCard>
        <Eyebrow>{a.title}</Eyebrow>
        {changes && !changes.length ? (
          <p className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">No changes yet.</p>
        ) : null}
        <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
          {list.map((change) => (
            <li key={change.label} className="flex items-start gap-[8px]">
              <span className={change.notify ? 'text-[#c8951a]' : 'text-[#2a5730]'}>
                {change.notify ? <BellGlyph size={14} /> : <CheckCircle size={14} />}
              </span>
              <div className="flex flex-col">
                <span className="font-sans text-[12px] leading-[16px] font-medium text-[#111]">
                  {change.label}
                </span>
                <span className="font-sans text-[12px] leading-[16px] text-[#575755]">
                  {change.note}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-[12px]">
          <JobButton
            onClick={onSave}
            disabled={Boolean(saving) || (changes && !changes.length) || !ready}
            className="w-full"
          >
            {saving ? 'Saving…' : a.save}
          </JobButton>
          <JobButton tone="ghost" onClick={onCancel} className="w-full">
            {a.cancel}
          </JobButton>
        </div>
        <p className="m-0 text-center font-sans text-[12px] leading-[16px] text-[#575755]">
          {a.foot}
        </p>
      </AsideCard>
    </Aside>
  );
};

const JobFormPage = ({ mode = 'job' }) => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { postingId } = useParams();
  // Back from the preview: the form comes back as it was typed (the preview hands the values back, ADR-15).
  const { state: routeState } = useLocation();
  // Signed-in recruiter: "Publish job" creates the posting for real (POST /opportunities/from-buddy), and the form never
  // starts from a sample posting (ADR-15).
  const live = isRecruiterSession();
  const [values, setValues] = useState(
    () => (mode !== 'edit' && routeState?.values) || seedFor(mode, params, '', live)
  );
  // Signed in: the template this job started from (its name for the banner, its values for "Reset to template").
  const [applied, setApplied] = useState(() => {
    const id = params.get('template') || '';
    return live && mode === 'job' && LIBRARY_TEMPLATES[id]
      ? { name: LIBRARY_TEMPLATES[id].name, values: libraryValues(id) }
      : null;
  });
  const [visibility, setVisibility] = useState('team');
  const [notify, setNotify] = useState(true);
  const [ask, setAsk] = useState(false);
  const timers = useRef([]);
  const [step, setStep] = useState(1);
  const [postError, setPostError] = useState(null);
  // Edit posting, signed in: the stored posting fills the form; Save sends only owner fields.
  const posting = useLivePosting(mode === 'edit' ? postingId : '');
  const editLive = mode === 'edit' && posting.status === 'live';
  const [initial, setInitial] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (posting.status === 'live' && !initial) {
      setInitial(posting.values);
      setValues((prev) => ({ ...prev, ...posting.values, payHint: '' }));
    }
  }, [posting.status, posting.values, initial]);
  const changes = editLive ? diffChanges(initial, values) : null;
  // Create job from one of your saved templates (?template=<id>): its fields fill the form once.
  const templateParam = params.get('template');
  const [templateLoaded, setTemplateLoaded] = useState(false);
  // Back from the preview the typed values win; the template still names the banner.
  const cameBack = Boolean(routeState?.values);
  useEffect(() => {
    if (!live || mode !== 'job' || templateLoaded || !/^[a-f0-9]{24}$/i.test(templateParam || ''))
      return;
    setTemplateLoaded(true);
    fetchMyTemplates()
      .then((rows) => {
        const t = rows.find((r) => String(r.id || r._id) === templateParam);
        if (!t) {
          log.error('template not found:', templateParam);
          return;
        }
        // Skills arrive as { name, required } (fromOpportunity), so the chips have names (WP-R2-05).
        const next = { ...liveBlank(), ...fromOpportunity(t.defaultFields || {}), payHint: '' };
        setApplied({ name: t.name || 'Saved template', values: next });
        if (!cameBack) setValues(next);
      })
      .catch((err) => log.error('template load failed:', err?.response?.status));
  }, [live, mode, templateParam, templateLoaded, cameBack]);

  const update = useCallback(
    (patch) => {
      const next = new URLSearchParams(window.location.search);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === null || value === '' || value === undefined) next.delete(key);
        else next.set(key, value);
      });
      log('url', Object.fromEntries(next));
      setParams(next, { replace: true });
    },
    [setParams]
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const set = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (
      key === 'templateName' &&
      new URLSearchParams(window.location.search).get('state') === 'name-taken'
    ) {
      update({ state: null });
    }
  };
  const menu = params.get('menu') ?? '';
  const modal = params.get('modal') ?? '';
  const state = params.get('state') ?? '';
  const query = params.get('q') ?? '';
  const setMenu = (key) => update({ menu: key || null, q: key === 'location' ? query : null });
  // A typed location counts even when no suggestion was picked.
  const withTypedLocation = () =>
    values.location || !query.trim() ? values : { ...values, location: query.trim() };
  const errors = state === 'errors' ? validate(withTypedLocation(), mode) : {};
  const errorCount = Object.keys(errors).length;
  // Signed in, Edit posting: the same checks as Publish before saving (WP-R2-05: an emptied Location was saved).
  const blockedByErrors = () => {
    const found = validate(withTypedLocation(), mode);
    if (!Object.keys(found).length) return false;
    log('save blocked', found);
    update({ state: 'errors', menu: null, modal: null });
    return true;
  };

  const saveDraft = () => {
    if (!live) {
      navigate('/recruiter/job-postings?status=draft');
      return;
    }
    if (!values.title.trim()) {
      setPostError('Add a job title to save a draft.');
      return;
    }
    setPostError(null);
    saveDraftFromForm(toBuddyForm(withTypedLocation()))
      .then((out) => {
        refreshRecruiterShell();
        navigate(
          `/recruiter/job-postings?status=draft&toast=drafted&posting=${out?.opportunity?.id || ''}`
        );
      })
      .catch((err) => {
        log.error('draft failed:', err?.response?.status, err?.response?.data?.type);
        setPostError(jobPostErrorText(err));
      });
  };

  /*
   * An unfinished draft (status "draft") is saved as it stands, like "Save as draft" on a new posting: only a title is
   * needed, so one change (the screening criteria, say) can be kept before the rest is filled in. Fields still empty
   * are left out, so the stored draft keeps what it had. Publishing still runs every check.
   */
  const editingDraft = editLive && String(posting.raw?.status || '').toLowerCase() === 'draft';
  const draftUpdates = (updates) => {
    const out = { ...updates };
    if (!String(out.description || '').trim()) {
      delete out.description;
      delete out.shortDescription;
    }
    if (!String(out.location?.address || '').trim()) delete out.location;
    return out;
  };

  // tell: send applicants a note naming the changes they'd notice (the confirm dialog's checkbox).
  const saveEdits = (tell = false) => {
    if (editingDraft && !values.title.trim()) {
      setPostError('Add a job title to save the draft.');
      return;
    }
    setSaving(true);
    setPostError(null);
    const noticeable = (changes || [])
      .filter((c) => c.notify)
      .map((c) => c.label.split(':')[0].replace(/ changed$/, ''));
    updatePosting(
      postingId,
      editingDraft
        ? draftUpdates(toPostingUpdates(withTypedLocation(), posting.raw))
        : toPostingUpdates(withTypedLocation(), posting.raw),
      tell ? { changes: noticeable, askToConfirm: ask } : null
    )
      .then(() => navigate(`/recruiter/job-postings/${postingId}?saved=1`))
      .catch((err) => {
        log.error('save failed:', err?.response?.status, err?.response?.data?.type);
        setPostError(
          err?.response?.data?.message || 'Your changes weren’t saved. Please try again.'
        );
        update({ modal: null });
      })
      .finally(() => setSaving(false));
  };

  const publish = () => {
    const found = validate(withTypedLocation(), mode);
    if (Object.keys(found).length) {
      log('publish blocked', found);
      update({ state: 'errors', menu: null });
      return;
    }
    log('publish start');
    update({ state: 'publishing', menu: null });
    setStep(0);
    if (live) {
      setPostError(null);
      timers.current.push(setTimeout(() => setStep(1), 900));
      postJobFromBuddy(toBuddyForm(withTypedLocation()))
        .then((out) => {
          setStep(2);
          refreshRecruiterShell();
          const id = out?.opportunity?.id || '';
          const status = out?.opportunity?.status || 'published';
          log('posted', id, status, out?.reason || '');
          navigate(
            `/recruiter/job-postings?toast=${status === 'published' ? 'published' : 'drafted'}&posting=${id}`
          );
        })
        .catch((err) => {
          log.error('post failed:', err?.response?.status, err?.response?.data?.type);
          setPostError(jobPostErrorText(err));
          update({ state: null });
        });
      return;
    }
    timers.current.push(setTimeout(() => setStep(1), 900));
    timers.current.push(setTimeout(() => setStep(2), 1800));
    timers.current.push(
      setTimeout(() => navigate('/recruiter/job-postings?toast=published&modal=published'), 2700)
    );
  };

  const nameTaken = state === 'name-taken';
  const saveAsTemplate = () => {
    if (nameTaken) {
      log('save template blocked: name already used', values.templateName);
      return;
    }
    if (!live) {
      navigate('/recruiter/job-templates?mine=1&toast=saved');
      return;
    }
    const name = String(values.templateName || values.title || '').trim();
    if (name.length < 2) {
      setPostError('Give the template a name.');
      update({ modal: null });
      return;
    }
    const fields = toPostingUpdates(withTypedLocation(), {});
    saveTemplate({ name, category: values.category || undefined, fields })
      .then(() =>
        navigate(`/recruiter/job-templates?mine=1&toast=saved&name=${encodeURIComponent(name)}`)
      )
      .catch((err) => {
        log.error('template save failed:', err?.response?.status);
        setPostError(
          err?.response?.data?.message || 'The template wasn’t saved. Please try again.'
        );
        update({ modal: null });
      });
  };

  const isTemplate = mode === 'template';
  const isEdit = mode === 'edit';
  const backTo = isEdit
    ? `/recruiter/job-postings/${postingId ?? 'senior-ux-designer'}`
    : '/recruiter/job-templates';

  const previewTo = '/recruiter/job-postings/new/preview';
  // The preview draws what was typed, not the sample "Product Designer" (ADR-15).
  const openPreview = () =>
    navigate(previewTo, {
      state: {
        values: withTypedLocation(),
        // with ?template=…, so the banner still names the template after "Back to edit"
        from: window.location.pathname + window.location.search,
      },
    });

  return (
    <PageFrame>
      <BackCrumb
        to={backTo}
        label={isEdit ? EDIT_POSTING.back : (isTemplate ? BUILD_TEMPLATE : CREATE_JOB).back}
        crumb={
          editLive
            ? `Job Postings / ${posting.view.title} / Edit`
            : isEdit
              ? live
                ? LIVE_JOB_FORM.editCrumb
                : EDIT_POSTING.crumb
              : isTemplate
                ? BUILD_TEMPLATE.crumb
                : live
                  ? LIVE_JOB_FORM.crumb(applied?.name)
                  : CREATE_JOB.crumb
        }
      />
      {isEdit ? (
        <FlowHeading
          lead={EDIT_POSTING.titleLead}
          accent={EDIT_POSTING.titleAccent}
          subtitle={
            editLive
              ? `${posting.view.title} · ${posting.view.status} · ${posting.view.pipeline.total}`
              : live
                ? ''
                : EDIT_POSTING.subtitle
          }
        />
      ) : isTemplate ? (
        <FlowHeading
          lead={BUILD_TEMPLATE.titleLead}
          accent={BUILD_TEMPLATE.titleAccent}
          subtitle={BUILD_TEMPLATE.subtitle}
        />
      ) : (
        <FlowHeading
          lead={CREATE_JOB.titleLead}
          accent={CREATE_JOB.titleAccent}
          subtitle={
            live
              ? applied
                ? LIVE_JOB_FORM.subtitleTemplate(applied.name)
                : LIVE_JOB_FORM.subtitleBlank
              : CREATE_JOB.subtitle
          }
        />
      )}

      {postError ? (
        <FlowBanner
          tone="danger"
          icon={<InfoCircle size={18} />}
          title={isEdit ? 'Not saved' : 'The job wasn\u2019t posted'}
          body={postError}
        />
      ) : null}
      {isEdit && posting.status === 'loading' ? (
        <FlowBanner
          tone="info"
          icon={<InfoCircle size={18} />}
          title="Loading the posting…"
          body=""
        />
      ) : isEdit && (posting.status === 'missing' || posting.status === 'error') ? (
        <FlowBanner
          tone="danger"
          icon={<InfoCircle size={18} />}
          title="This posting couldn’t be loaded"
          body="It may have been deleted, or it isn’t one of yours."
        />
      ) : isEdit && live && errorCount ? (
        <FlowBanner
          tone="danger"
          icon={<InfoCircle size={18} />}
          title={LIVE_JOB_FORM.errorsTitle(errorCount, 'save')}
          body={CREATE_JOB.errorBanner.body}
        />
      ) : editLive && !posting.view.applicantCount ? null : isEdit ? (
        <FlowBanner
          tone="warning"
          icon={<WarnTriangle size={18} />}
          title={
            editLive
              ? `${posting.view.applicantCount} ${posting.view.applicantCount === 1 ? 'person has' : 'people have'} already applied`
              : EDIT_POSTING.warning.title
          }
          body={EDIT_POSTING.warning.body}
        />
      ) : isTemplate ? (
        <FlowBanner
          tone="info"
          icon={<InfoCircle size={18} />}
          title={BUILD_TEMPLATE.banner.title}
          body={BUILD_TEMPLATE.banner.body}
        />
      ) : errorCount ? (
        <FlowBanner
          tone="danger"
          icon={<InfoCircle size={18} />}
          title={live ? LIVE_JOB_FORM.errorsTitle(errorCount) : CREATE_JOB.errorBanner.title}
          body={CREATE_JOB.errorBanner.body}
        />
      ) : live ? (
        applied ? (
          <FlowBanner
            tone="success"
            icon={<CheckCircle size={18} />}
            title={LIVE_JOB_FORM.bannerTitle(applied.name)}
            body={LIVE_JOB_FORM.bannerBody}
            action={
              <button
                type="button"
                onClick={() => setValues({ ...applied.values })}
                className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] leading-[20px] font-medium whitespace-nowrap text-[#387440]"
              >
                {CREATE_JOB.banner.reset}
              </button>
            }
          />
        ) : null
      ) : values.title ? (
        <FlowBanner
          tone="success"
          icon={<CheckCircle size={18} />}
          title={CREATE_JOB.banner.title}
          body={CREATE_JOB.banner.body}
          action={
            <button
              type="button"
              onClick={() => setValues(seedFor(mode, params, 'product-designer'))}
              className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[14px] leading-[20px] font-medium whitespace-nowrap text-[#387440]"
            >
              {CREATE_JOB.banner.reset}
            </button>
          }
        />
      ) : null}

      <div className="grid items-start gap-[24px] lg:grid-cols-[minmax(0,925px)_minmax(300px,380px)]">
        <JobFormFields
          values={values}
          set={set}
          variant={mode === 'job' ? 'job' : mode}
          menu={menu}
          setMenu={setMenu}
          errors={errors}
          query={query}
          setQuery={(q) => update({ q: q || null })}
        />
        {isEdit ? (
          <EditAside
            changes={changes}
            saving={saving}
            live={live}
            ready={!live || editLive}
            onSave={() => {
              if (live && !editingDraft && blockedByErrors()) return;
              if (editLive && !posting.view.applicantCount) saveEdits();
              else update({ modal: 'confirm' });
            }}
            onCancel={() => navigate(backTo)}
          />
        ) : isTemplate ? (
          <TemplateAside
            values={values}
            set={set}
            menu={menu}
            setMenu={setMenu}
            visibility={visibility}
            setVisibility={setVisibility}
            onSave={() => update({ modal: 'save' })}
            onPreview={openPreview}
          />
        ) : (
          <JobAside
            values={values}
            errors={errors}
            live={live}
            applied={applied}
            onPublish={publish}
            onPreview={openPreview}
            onDraft={saveDraft}
          />
        )}
      </div>

      {state === 'publishing' ? (
        <PublishingDialog step={step} onClose={() => update({ state: null })} />
      ) : null}
      {isTemplate && modal === 'save' ? (
        <SaveTemplateDialog
          values={values}
          set={set}
          menu={menu}
          setMenu={setMenu}
          nameTaken={nameTaken}
          visibility={visibility}
          setVisibility={setVisibility}
          onCancel={() => update({ modal: null, menu: null, state: null })}
          onSave={saveAsTemplate}
        />
      ) : null}
      {isEdit && modal === 'confirm' && (!live || editLive) ? (
        <ConfirmSaveDialog
          notify={notify}
          setNotify={setNotify}
          {...(editLive
            ? (() => {
                const shown = (changes || []).filter((c) => c.notify);
                const what = shown.map((c) => c.label.split(':')[0].replace(/ changed$/, ''));
                const n = posting.view.applicantCount;
                return {
                  copy: {
                    body: shown.length
                      ? `${shown.length} change${shown.length === 1 ? '' : 's'} affect what applicants applied for.`
                      : 'These changes don’t affect what applicants applied for.',
                    notify: `Notify ${n === 1 ? 'the applicant' : `all ${n} applicants`} still in your pipeline`,
                    // The notice applicants get (backend notifyApplicantsOfEdit, US-6.1.1-06 wording).
                    notifyHint: `“The opportunity you applied to has been updated${what.length ? ` (${what.join(', ')})` : ''}. Please review the latest requirements.”`,
                  },
                };
              })()
            : {})}
          ask={ask}
          setAsk={setAsk}
          onKeep={() => update({ modal: null })}
          onSave={() =>
            editLive
              ? saveEdits(notify)
              : navigate(`/recruiter/job-postings/${postingId ?? 'senior-ux-designer'}?saved=1`)
          }
        />
      ) : null}
    </PageFrame>
  );
};

export default JobFormPage;
