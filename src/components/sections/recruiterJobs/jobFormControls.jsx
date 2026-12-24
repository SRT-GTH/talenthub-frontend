import { useLayoutEffect, useRef, useState } from 'react';
import { classNames } from '../../../utils/classNames.js';
import useDismissableLayer from '../../../hooks/useDismissableLayer.js';
import { CheckGlyph, CheckTick, ChevronSelect, CloseGlyph } from './jobIcons.jsx';

/*
 * Controls of the recruiter job form (Figma JT-03 "Create job" 10117:51352 and CT-01 "Build a template" 10117:55122): the 44px field box, the select with its menu, the work-setup pills, the check row, the skill pills.
 * They are form-local because the design draws them as one family (44px, 10px radius, 2px bottom shelf) that differs from `ui/form/*` (51px).
 * ⚠️ ASSUMPTION: border/shelf colours are read from the reference screenshots; framecmp is the check.
 */

const BOX =
  'flex h-[44px] w-full items-center rounded-[10px] border border-solid bg-white px-[14px] font-sans text-[14px] leading-[20px] text-[#111] shadow-[0_2px_0_rgba(17,17,17,0.08)] transition-colors';
const BOX_NORMAL = 'border-[#dbded9]';
const BOX_ERROR = 'border-[#c0392b] text-[#c0392b]';
const BOX_OPEN = 'border-[#387440] shadow-[0_2px_0_#387440]';

export const Required = () => (
  <span aria-hidden="true" className="ml-[2px] font-semibold text-[#2e8b57]">
    *
  </span>
);

export const Label = ({ htmlFor, children, required }) => (
  <label htmlFor={htmlFor} className="font-sans text-[14px] leading-[20px] font-medium text-[#111]">
    {children}
    {required ? <Required /> : null}
  </label>
);

export const Hint = ({ children, tone, className }) => (
  <p
    className={classNames(
      'm-0 font-sans text-[12px] leading-[16px]',
      tone === 'error' ? 'text-[#575755]' : 'text-[#575755]',
      className
    )}
  >
    {children}
  </p>
);

export const Field = ({ label, required, htmlFor, hint, error, className, children }) => (
  <div className={classNames('flex min-w-0 flex-col gap-[8px]', className)}>
    {label ? (
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
    ) : null}
    {children}
    {error ? (
      <p role="alert" className="m-0 font-sans text-[12px] leading-[16px] text-[#575755]">
        {error}
      </p>
    ) : hint ? (
      <Hint>{hint}</Hint>
    ) : null}
  </div>
);

export const TextBox = ({ id, value, onChange, placeholder, error, inputMode, ariaLabel }) => (
  <input
    id={id}
    aria-label={ariaLabel}
    aria-invalid={error ? true : undefined}
    value={value}
    inputMode={inputMode}
    placeholder={placeholder}
    onChange={(event) => onChange?.(event.target.value)}
    className={classNames(
      BOX,
      'outline-none placeholder:text-[#999] focus:border-[#387440] focus:bg-[#fffdf3]',
      error ? BOX_ERROR : BOX_NORMAL,
      'font-medium'
    )}
  />
);

const Chevron = ({ open }) => (
  <ChevronSelect
    size={20}
    className={classNames('shrink-0 transition-transform', open && 'rotate-180')}
  />
);

const Check = () => <CheckGlyph size={14} className="text-[#2a5730]" />;

/*
 * Select — the field dropdown. `groups` is [{ label?, items: [{ value, label, description? }] }]; `footer` adds rows under a divider ({ id, label, icon, muted }).
 * `open` / `onOpenChange` make it URL-drivable (the "dropdown open" frames). `searchable` turns the trigger into a text input that filters the items (JT-05).
 */
export const Select = ({
  id,
  value,
  placeholder = 'Select',
  groups,
  footer,
  open,
  onOpenChange,
  onChange,
  onFooter,
  error,
  searchable,
  query = '',
  onQuery,
  menuWidth,
  className,
  ariaLabel,
  display,
}) => {
  const ref = useRef(null);
  const menuRef = useRef(null);
  // The menu is absolutely positioned, so inside a dialog it was cut off by the dialog's own box (CT-04: "New category…"
  // hidden). While it is open, the control reserves the menu's height so the dialog grows to hold it (Figma 10117:56249);
  // on a short viewport the dialog body scrolls.
  const [menuSpace, setMenuSpace] = useState(0);
  useLayoutEffect(() => {
    const inDialog = Boolean(ref.current?.closest('[role="dialog"]'));
    setMenuSpace(open && inDialog && menuRef.current ? menuRef.current.offsetHeight + 6 : 0);
  }, [open, groups, footer, query]);
  useDismissableLayer(ref, open, () => onOpenChange?.(false));
  const selected = display ?? value;
  return (
    <div
      ref={ref}
      className={classNames('relative min-w-0', className)}
      style={menuSpace ? { marginBottom: menuSpace } : undefined}
    >
      {searchable ? (
        <div
          className={classNames(BOX, 'gap-[8px]', open ? BOX_OPEN : error ? BOX_ERROR : BOX_NORMAL)}
          onClick={() => onOpenChange?.(true)}
        >
          <input
            id={id}
            aria-label={ariaLabel}
            value={open ? query : selected || ''}
            placeholder={placeholder}
            onFocus={() => onOpenChange?.(true)}
            onChange={(event) => onQuery?.(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 font-medium text-[#111] outline-none placeholder:text-[#999]"
          />
          <Chevron open={open} />
        </div>
      ) : (
        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open ? true : false}
          aria-label={ariaLabel}
          onClick={() => onOpenChange?.(!open)}
          className={classNames(
            BOX,
            'cursor-pointer justify-between gap-[8px] text-left',
            open ? BOX_OPEN : error ? BOX_ERROR : BOX_NORMAL
          )}
        >
          <span
            className={classNames(
              'min-w-0 flex-1 truncate',
              selected ? 'font-medium' : 'text-[#999]'
            )}
          >
            {selected || placeholder}
          </span>
          <Chevron open={open} />
        </button>
      )}
      {open ? (
        <div
          ref={menuRef}
          role="listbox"
          className={classNames(
            'absolute top-[calc(100%+6px)] left-0 z-30 flex max-h-[420px] flex-col overflow-y-auto rounded-[12px] border border-solid border-[#e1eae2] bg-white p-[6px] shadow-[0_12px_32px_rgba(15,15,10,0.14)]',
            menuWidth ?? 'min-w-full'
          )}
        >
          {groups.map((group, groupIndex) => (
            <div key={group.label ?? groupIndex} className="flex flex-col">
              {group.label ? (
                <span className="px-[10px] pt-[8px] pb-[4px] font-sans text-[12px] leading-[16px] font-semibold tracking-[0.4px] text-[#575755]">
                  {group.label}
                </span>
              ) : null}
              {group.items.map((item) => {
                const isSelected = item.value === value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange?.(item.value);
                      onOpenChange?.(false);
                    }}
                    className={classNames(
                      'flex w-full cursor-pointer items-center justify-between gap-[8px] rounded-[8px] border-0 px-[10px] py-[8px] text-left hover:bg-[#f3f8f4]',
                      isSelected ? 'bg-[#f3f8f4]' : 'bg-transparent'
                    )}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={classNames(
                          'font-sans text-[14px] leading-[20px] text-[#111]',
                          isSelected ? 'font-medium' : 'font-normal'
                        )}
                      >
                        {item.label}
                      </span>
                      {item.description ? (
                        <span className="font-sans text-[12px] leading-[16px] text-[#575755]">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                    {isSelected ? <Check /> : null}
                  </button>
                );
              })}
            </div>
          ))}
          {footer?.length ? (
            <div className="mt-[4px] flex flex-col border-0 border-t border-solid border-[#e1eae2] pt-[4px]">
              {footer.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    onFooter?.(row.id);
                    onOpenChange?.(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-[8px] rounded-[8px] border-0 bg-transparent px-[10px] py-[8px] text-left font-sans text-[14px] leading-[20px] hover:bg-[#f3f8f4]"
                >
                  {row.icon}
                  <span className={row.muted ? 'text-[#babab7]' : 'text-[#111]'}>{row.label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export const SetupPills = ({ value, onChange, options, icons }) => (
  <div role="radiogroup" aria-label="Work setup" className="flex flex-wrap items-center gap-[8px]">
    {options.map((option) => {
      const active = option === value;
      return (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange?.(option)}
          className={classNames(
            'inline-flex h-[36px] cursor-pointer items-center gap-[8px] rounded-full border border-solid px-[14px] font-sans text-[14px] leading-[20px] font-medium transition-colors',
            active
              ? 'border-[#387440] bg-[#ebf1ec] text-[#2a5730] shadow-[0_2px_0_#387440]'
              : 'border-[#dbded9] bg-white text-[#111] hover:bg-[#f3f8f4]'
          )}
        >
          {icons?.[option]}
          {option}
        </button>
      );
    })}
  </div>
);

export const CheckRow = ({ checked, onChange, label, hint, bold, disabled = false }) => (
  <label
    className={classNames(
      'flex items-start gap-[10px]',
      disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
    )}
  >
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange?.(event.target.checked)}
      className="peer sr-only"
    />
    <span
      aria-hidden="true"
      className={classNames(
        'mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-solid text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-green',
        checked ? 'border-[#387440] bg-[#387440]' : 'border-[#cccccc] bg-white'
      )}
    >
      {checked ? <CheckTick size={12} /> : null}
    </span>
    <span className="flex min-w-0 flex-col gap-[2px]">
      <span
        className={classNames(
          'font-sans text-[14px] leading-[20px] text-[#111]',
          bold && 'font-medium'
        )}
      >
        {label}
      </span>
      {hint ? (
        <span className="font-sans text-[12px] leading-[16px] text-[#575755]">{hint}</span>
      ) : null}
    </span>
  </label>
);

/* onToggle (optional): selecting the name switches the skill between required and nice to have (WP-R2-05). */
export const SkillPill = ({ name, required, onRemove, onToggle }) => (
  <span
    className={classNames(
      'inline-flex h-[28px] items-center gap-[6px] rounded-full border border-solid px-[12px] font-sans text-[12px] leading-[16px] font-medium',
      required
        ? 'border-[#bcd6c1] bg-[#ebf1ec] text-[#2a5730]'
        : 'border-[#dbded9] bg-white text-[#575755]'
    )}
  >
    {onToggle ? (
      <button
        type="button"
        onClick={onToggle}
        aria-label={required ? `Make ${name} nice to have` : `Make ${name} required`}
        className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[12px] leading-[16px] font-medium text-current"
      >
        {name}
        {required ? ' (required)' : ''}
      </button>
    ) : (
      <>
        {name}
        {required ? ' (required)' : ''}
      </>
    )}
    <button
      type="button"
      aria-label={`Remove ${name}`}
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-current"
    >
      <CloseGlyph size={12} />
    </button>
  </span>
);

/*
 * SkillInput — "Add a skill" (WP-R2-05; it ignored typing before: value="" and a no-op onChange). Type and press Enter
 * (commas add several), or pick a suggestion with the mouse or the arrow keys. onAdd(text) returns '' when the skill was
 * added, or the reason it wasn't, which is shown under the box. Suggestions leave out skills already on the posting.
 */
export const SkillInput = ({
  id,
  skills = [],
  onAdd,
  placeholder,
  suggestions = [],
  maxLength,
}) => {
  const ref = useRef(null);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [problem, setProblem] = useState('');
  useDismissableLayer(ref, open, () => setOpen(false));
  const typed = text.trim();
  const needle = typed.toLowerCase();
  const have = new Set(skills.map((s) => String(s?.name ?? s).toLowerCase()));
  const matches = suggestions
    .filter((s) => !have.has(s.toLowerCase()) && (!needle || s.toLowerCase().includes(needle)))
    .slice(0, 8);
  const items = [
    ...(typed && !have.has(needle) && !matches.some((s) => s.toLowerCase() === needle)
      ? [{ value: typed, label: `Add “${typed}”` }]
      : []),
    ...matches.map((s) => ({ value: s, label: s })),
  ];
  const listId = `${id}-options`;
  const shown = open && items.length > 0;
  const commit = (value) => {
    const reason = onAdd?.(value) || '';
    setProblem(reason);
    setActive(-1);
    if (!reason) setText('');
  };
  const onKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (shown && active >= 0 && items[active]) commit(items[active].value);
      else if (typed) commit(text);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };
  return (
    <div ref={ref} className="relative flex min-w-0 flex-col gap-[6px]">
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={problem ? true : undefined}
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
          setActive(-1);
          if (problem) setProblem('');
        }}
        onKeyDown={onKeyDown}
        className={classNames(
          BOX,
          'font-medium outline-none placeholder:text-[#999] focus:border-[#387440] focus:bg-[#fffdf3]',
          problem ? BOX_ERROR : BOX_NORMAL
        )}
      />
      {shown ? (
        <div
          id={listId}
          role="listbox"
          className="absolute top-[50px] left-0 z-30 flex max-h-[320px] min-w-full flex-col overflow-y-auto rounded-[12px] border border-solid border-[#e1eae2] bg-white p-[6px] shadow-[0_12px_32px_rgba(15,15,10,0.14)]"
        >
          {items.map((item, index) => (
            <button
              key={item.value}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => commit(item.value)}
              className={classNames(
                'flex w-full cursor-pointer items-center rounded-[8px] border-0 px-[10px] py-[8px] text-left font-sans text-[14px] leading-[20px] text-[#111] hover:bg-[#f3f8f4]',
                index === active ? 'bg-[#f3f8f4]' : 'bg-transparent'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      {problem ? (
        <p role="alert" className="m-0 font-sans text-[12px] leading-[16px] text-[#c0392b]">
          {problem}
        </p>
      ) : null}
    </div>
  );
};

export const AreaBox = ({ id, value, onChange, placeholder, counter, rows = 3 }) => (
  <div className="flex flex-col">
    <textarea
      id={id}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange?.(event.target.value)}
      rows={rows}
      className="w-full resize-none rounded-[10px] border border-solid border-[#dbded9] border-b-2 border-b-[#387440] bg-white px-[14px] pt-[12px] pb-[28px] font-sans text-[14px] leading-[24px] text-[#111] outline-none placeholder:text-[#bbb] focus:bg-[#fffdf3]"
    />
    <span className="-mt-[28px] mr-[14px] mb-[8px] self-end font-sans text-[12px] leading-[16px] text-[#575755]">
      {counter}
    </span>
  </div>
);
