# Components

> Append entries as components are added. Group by category. Each entry: file path, purpose, props.

## Layout `✅ VERIFIED`

| Component                | Path                                    | Purpose                                                                                                                                                                                                                                             |
| ------------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MainLayout`             | `src/layout/MainLayout.jsx`             | Chrome switcher (landing Navbar+Footer vs OnboardingNavbar via `ONBOARDING_CHROME_PATHS`); fixed viewport shell (`h-screen overflow-hidden`) for institution + parent flows. See [routing.md](routing.md#layout-shells).                            |
| `ParentOnboardingLayout` | `src/layout/ParentOnboardingLayout.jsx` | Shell for all parent routes. `ParentOnboardingBreadcrumb` on step routes; `ParentLoginRightPanel` content switched per route (login / welcome / signup / done-simple / invited variants, `WARD_INVITE_STEP_PANELS`); panel hidden on parent-review. |
| `AvatarFlowLayout`       | `src/layout/AvatarFlowLayout.jsx`       | Thin shell wrapping `<Outlet />` in `AvatarSelectionProvider` for the 5-step avatar customiser.                                                                                                                                                     |

## Shared `✅ VERIFIED`

| Component                        | Path                                                                    | Figma source                    | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ~~`OnboardingRightPanel`~~       | _removed 2026-10-16_                                                    | `4704:50608` / `2858:23709`     | `🪦 STALE` Replaced by the shared `OnboardingPanel` (see below). Last version: `git show 49c3192:src/components/shared/OnboardingRightPanel.jsx`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `PhotoCard`                      | `src/components/sections/talentAuth/PhotoCard.jsx`                      | various talent panels           | Shared bordered+rotated photo card with corner ellipse glow. Props: `src`, `borderColor`, `rotation`, `left`, `top` or `bottom`, `ellipseSrc`, `cardWidth` (clamp string), `inset` (CSS inset shorthand), `cornerDecoration` (ReactNode, rendered inside rotation wrapper → rotates with card, use for sparkle at corner), `children` (ReactNode, rendered after card with `position:absolute` relative to the group's top-left — express as % of `cardWidth` so they scale with the card). Corner ellipse is always inside the photo container (clipped to rounded border). Outer group has no `overflow:hidden` so children can extend beyond card bounds. |
| `TalentLoginPanelContent`        | `src/components/sections/talentAuth/TalentLoginPanelContent.jsx`        | `4704:50608`                    | Foreground composition for the login right panel. Renders inside an `absolute inset-0` container: 3 `PhotoCard`s (photo1/2/3 at Figma positions), Data Protected chip, GDPR badge, Welcome Back stats card. Overlay chips remain at panel level (panel-level % positioning keeps them in formation). Imports `PhotoCard` from `./PhotoCard.jsx`.                                                                                                                                                                                                                                                                                                             |
| `TalentWelcomePanelContent`      | `src/components/sections/talentAuth/TalentWelcomePanelContent.jsx`      | `2858:23709`                    | Foreground composition for the onboarding welcome right panel. ONE `absolute inset-0` container holds the main photo card AND all 5 overlay cards so they always stay in formation. Props: `showToast` (bool). Overlay cards: Jobs Available, Saved pill, Verified profile, My Experience, Accra Girls SHS institution card.                                                                                                                                                                                                                                                                                                                                 |
| `TalentDobPanelContent`          | `src/components/sections/talentAuth/TalentDobPanelContent.jsx`          | `2236:901`                      | Foreground for the Date-of-Birth step right panel (talent onboarding step 1, 739×916 px). 3 `PhotoCard`s + overlays grouped with their card (Data Protected inside top-left card; GDPA badge + Adult/Youth card inside centre card). Sparkle at panel level. Uses `WatchTutorial` component (bottom-right). Props: none.                                                                                                                                                                                                                                                                                                                                     |
| `TalentPersonalInfoPanelContent` | `src/components/sections/talentAuth/TalentPersonalInfoPanelContent.jsx` | `2329:3963`                     | Foreground for the "Build Your Profile" step right panel (talent onboarding step 2, 739×916 px). Same `OnboardingRightPanel` shell. Differences vs DOB: centre card 312 px (CARD1_W clamp(125px,17.7vw,312px)), top-left rotation -8°, bottom-left rotation +4.74°, no corner decoration on bottom-left. Overlay grouping identical pattern. Two hand-drawn arrow SVG decorations. Sparkle-26 at panel top-centre. Props: none.                                                                                                                                                                                                                              |
| `Logo`                           | `src/components/shared/Logo.jsx`                                        | `2517:28662`                    | Brand mark + wordmark. PNG assets bundled under `src/assets/brand/`. Three sizes (`sm` / `md` / `lg`); `invert` flips the wordmark to dark for light backgrounds; `showWordmark={false}` for icon-only contexts.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `Navbar`                         | `src/components/shared/Navbar.jsx`                                      | landing-page nav `2513:28586`   | Floating top-nav pill (1107×88) with translucent dark fill, 0.8px brand-green border, 24px radius, drop shadow. Logo + 4 nav items + Sign In ghost button + Get Started primary button (with the exact `41:1545` arrow icon).                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `Footer`                         | `src/components/shared/Footer.jsx`                                      | landing-page footer `2638:4802` | Brand-green-darker (#142916) full-width footer. Logo + tagline + 3 link columns (Platform / Company / Legal) over a 1px hairline; copyright + contact line below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

## UI Primitives

| Component       | Path                                  | Figma source       | Purpose                                                                                                                                                                                                                                                            |
| --------------- | ------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`        | `src/components/ui/Button.jsx`        | frame `50:6295`    | Design-system button with 5 variants × 3 sizes × 4 states. Distinctive 4px "shelf" shadow + faux-3D press animation. See "Button details" below.                                                                                                                   |
| `Card`          | `src/components/ui/Card.jsx`          | frame `50:8153`    | Selection card (renders as `<button>`). Default → hover (6px grey shelf) → selected (6px brand-green shelf + green accents on icon/tag/headline). See "Card details" below.                                                                                        |
| `Loader`        | `src/components/ui/Loader.jsx`        | frame `2168:24062` | Brand-green circular spinner — SVG arc rotated via Tailwind's `animate-spin`. Three preset sizes (`sm` 32 / `md` 60 / `lg` 96). Renders `role="status"` with a visually-hidden label for screen readers. See "Loader details" below.                               |
| `Tag`           | `src/components/ui/Tag.jsx`           | frame `3167:29034` | Small status pill (rounded-full). Five colors (`brand` default / `success` / `warning` / `danger` / `neutral`) and two sizes (`sm` / `md`). Children are ReactNode for structured content. See "Tag details" below.                                                |
| `MiniCard`      | `src/components/ui/MiniCard.jsx`      | frame `3384:76788` | Horizontal step / task card: icon + heading + status + description + tag row + action button. `selected` flips to brand-green border + 3px green shelf. See "MiniCard details" below.                                                                              |
| `ProgressBar`   | `src/components/ui/ProgressBar.jsx`   | frame `2282:23906` | Horizontal progress indicator (`value` 0–max, default `max=100`). Brand-green fill on brand-green-light track. Two sizes (`sm` 4px / `md` 6px); `indeterminate` falls back to a pulsing bar. Renders `role="progressbar"`. See "ProgressBar details" below.        |
| `WatchTutorial` | `src/components/ui/WatchTutorial.jsx` | frame `2255:1597`  | Floating "watch tutorial" widget: a 72×72 brand-green play button with optional cream-pill label that overlaps slightly. Same shelf DNA as Button (4px green shelf, presses down on click). Use `showLabel={false}` for icon-only.                                 |
| `Breadcrumbs`   | `src/components/ui/Breadcrumbs.jsx`   | frame `2263:8179`  | Vertical step list (despite the Figma name — it's a wizard sidebar, not horizontal site breadcrumbs). Each item shows a check-circle + label; status is auto-derived from `currentIndex` or overridden per item.                                                   |
| `Captions`      | `src/components/ui/Captions.jsx`      | node `2374:15129`  | Horizontal "you are here" indicator. Soft green-tinted pill with an active-status dot + chevron-separated step labels. `variant='green'` (default, institution) or `'amber'` (parent onboarding). Used as a header strip on onboarding screens.                    |
| `PreviewField`  | `src/components/ui/PreviewField.jsx`  | node `2973:80567`  | Read-only summary field for review/confirmation screens: pale `#f8f8f4` box, 9px uppercase micro-label, value below. Props: `label`, `value` (ReactNode), `valueColor`, `muted`, `leftIcon`, `trailing`, `height`, `className`. Used by Parent Review & Link Ward. |
| `Modal`         | `src/components/ui/Modal.jsx`         | —                  | **Mandatory modal primitive.** Portal + overlay + centered content box. Handles ESC, body-scroll lock, overlay click-to-close, and built-in X button. Use for every dialog/popup — never reach for `createPortal` directly. See "Modal details" below.             |

### Modal details `✅ VERIFIED`

**Rule: every modal in this codebase must use this component.** Do not call `createPortal` or wire up ESC/scroll-lock manually in a modal component — Modal already handles all of that.

**Props**

| Prop               | Type                           | Default | Notes                                                                                                                                                                                                                |
| ------------------ | ------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isOpen`           | `boolean`                      | —       | Required. Renders nothing when `false`.                                                                                                                                                                              |
| `onClose`          | `() => void`                   | —       | Called on ESC, overlay click, or X button.                                                                                                                                                                           |
| `size`             | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'lg'`  | Max-width preset: sm → 420px, md → 640px, lg → 920px, xl → 1100px.                                                                                                                                                   |
| `ariaLabel`        | `string`                       | —       | `aria-label` on the `role="dialog"` wrapper. Required for accessibility.                                                                                                                                             |
| `showClose`        | `boolean`                      | `true`  | Renders the built-in X button (top-right, `size-9 rounded-full`).                                                                                                                                                    |
| `className`        | `string`                       | —       | Appended to the overlay `<div>` — use for overlay-level tweaks (rare).                                                                                                                                               |
| `contentClassName` | `string`                       | —       | Appended to the content box. Use to override the default `rounded-2xl` and `shadow-bottom-400` for Figma-specific shapes. Prefix overrides with `!` to beat the base classes (e.g. `!rounded-[24px] !shadow-[...]`). |
| `children`         | `ReactNode`                    | —       | Modal body rendered directly inside the content box.                                                                                                                                                                 |

**Minimal usage**

```jsx
import Modal from '../ui/Modal.jsx';

<Modal isOpen={isOpen} onClose={onClose} size="md" ariaLabel="Confirm deletion">
  <div className="p-8">
    <h2>Delete this item?</h2>
    <button onClick={onClose}>Cancel</button>
    <button onClick={handleConfirm}>Delete</button>
  </div>
</Modal>;
```

**Custom shadow / border-radius (Figma-specific override)**

When Figma specifies a non-standard card shape, override via `contentClassName` with `!` to beat the base `rounded-2xl` / `shadow-bottom-400`:

```jsx
<Modal
  size="sm"
  ariaLabel="Interests complete"
  isOpen={isOpen}
  onClose={onClose}
  contentClassName="!rounded-[24px] !shadow-[0px_24px_64px_0px_rgba(0,0,0,0.12),0px_4px_0px_0px_rgba(0,0,0,0.07),0px_0px_0px_1px_rgba(0,0,0,0.04)] overflow-hidden"
>
  {/* children */}
</Modal>
```

### Card details `✅ VERIFIED`

Renders as a clickable `<button>` so it's keyboard-accessible by default. Visual language matches Button — shelf shadow on hover/selected, faux-3D depth.

**Props**

| Prop          | Type                                                            | Default     | Notes                                                                                                                                        |
| ------------- | --------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `selected`    | `boolean`                                                       | `false`     | Pins the brand-green visual (1.5px green border + 6px green shelf + brand-green-light icon block + green tag/headline). Sets `aria-pressed`. |
| `disabled`    | `boolean`                                                       | `false`     | Sets HTML `disabled` + opacity 0.55 + `cursor-not-allowed`.                                                                                  |
| `state`       | `'default' \| 'hover' \| 'selected' \| 'disabled' \| undefined` | `undefined` | Showcase-only override. Production omits this — `:hover` drives the lift naturally.                                                          |
| `onClick`     | `(event) => void`                                               | —           | Selection handler.                                                                                                                           |
| `icon`        | `ReactNode`                                                     | —           | Renders inside the 62×62 icon block.                                                                                                         |
| `tag`         | `string`                                                        | —           | Small uppercase pill. Yellow-light bg by default; brand-green-light when selected.                                                           |
| `headline`    | `string`                                                        | —           | Instrument Serif 22px. Black by default, brand-green when selected.                                                                          |
| `description` | `string`                                                        | —           | SF Pro Rounded 14/20, neutral grey.                                                                                                          |
| `children`    | `ReactNode`                                                     | —           | If passed, overrides the structured icon/tag/headline/description layout — for fully custom card contents.                                   |
| `className`   | `string`                                                        | —           | Appended last (e.g. drop the fixed 267px height in compact layouts).                                                                         |
| ...rest       | —                                                               | —           | Forwarded (`name`, `aria-*`, `ref`, etc.).                                                                                                   |

**State visuals**

| State                                  | Border / Shadow / Bg                                                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Default                                | 2px `#e6e6e6` + bottom.200 elevation, `bg-yellow-light`                                                                                        |
| Hover (interactive `:hover` or pinned) | 2px `#cccccc` + 6px grey shelf `0_6px_0_0_rgba(204,204,204,0.8)`                                                                               |
| Selected                               | 1.5px `brand-green` + 6px green shelf `0_6px_0_0_rgba(34,70,38,0.8)`, `bg-white`. Icon block, tag, and headline switch to brand-green accents. |
| Disabled                               | Default visual + opacity 0.55 + no hover lift                                                                                                  |

**Selection-group pattern** (radio-style)

```jsx
const [role, setRole] = useState(null);
return (
  <div role="radiogroup" aria-label="Choose your role" className="grid grid-cols-3 gap-6">
    {ROLES.map((r) => (
      <Card
        key={r.id}
        icon={r.icon}
        tag={r.tag}
        headline={r.headline}
        description={r.description}
        selected={role === r.id}
        onClick={() => setRole(r.id)}
      />
    ))}
  </div>
);
```

No special "group" component — selection state lives in the parent. See `InteractiveCards` in HomePage.jsx for a working example.

## Form primitives `✅ VERIFIED`

Live under [src/components/ui/form/](../src/components/ui/form/) with a barrel export:

```js
import { Field, TextInput } from '../components/ui/form';
```

The form folder will grow to include `PasswordInput`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `VerificationCode`, `Upload` as those Figma frames are implemented.

| Component          | Path                                          | Figma source             | Purpose                                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Field`            | `src/components/ui/form/Field.jsx`            | frame `50:6914`          | Generic wrapper: label + required `*` + "optional" badge + helper / error row with alert icon. Used internally by every form primitive; exposed for composition with non-text controls.                                                                              |
| `TextInput`        | `src/components/ui/form/TextInput.jsx`        | frame `50:6914`          | Hybrid text input — accepts native `<input>` props plus `label` / `required` / `optional` / `helperText` / `error` / `verified` / `leftIcon` / `rightIcon`. Renders Field internally.                                                                                |
| `Textarea`         | `src/components/ui/form/Textarea.jsx`         | frame `2021:950`         | Hybrid multi-line input — same state ladder as TextInput with built-in character counter (gold near limit, red over). 100px default height with `resize-y` so users can drag. See "Textarea details" below.                                                          |
| `Select`           | `src/components/ui/form/Select.jsx`           | frame `50:6275`          | Hybrid dropdown — same closed-state visual as TextInput, plus a green-bordered popover menu with optional `searchable` filter. Cascading and grouped-options patterns documented under "Select details" below.                                                       |
| `PhoneInput`       | `src/components/ui/form/PhoneInput.jsx`       | institution contact step | Ghana +233 phone input. Read-only prefix (GhanaFlagRoundIcon + "+233") + hairline divider + numeric field. Field-compatible (label, required, labelTrailing, error). Same shelf-shadow states as TextInput. Use via `Controller`. `✅ VERIFIED`                      |
| `PasswordInput`    | `src/components/ui/form/PasswordInput.jsx`    | institution contact step | TextInput wrapper: LockIcon leftIcon (brand-green) + EyeIcon/EyeOffIcon toggle button as rightIcon. Controlled show/hide state. Passes `rightIconInteractive` to TextInput so the toggle stays accessible. Accepts all TextInput props. `✅ VERIFIED`                |
| `Checkbox`         | `src/components/ui/form/Checkbox.jsx`         | frame `2019:13564`       | 20×20 checkbox with the same shelf DNA as Button — 2px grey shelf collapses to a 1.2px brand-green shelf when checked (presses down on click). Accepts `label` as string or ReactNode for inline-link patterns (T&C / Privacy Policy). See "Checkbox details" below. |
| `VerificationCode` | `src/components/ui/form/VerificationCode.jsx` | frame `2021:911`         | Multi-box one-time-code input. External API exposes a single string; internally manages per-box state, focus advance, backspace-back, arrow nav, paste distribution. Optional `splitAfter` inserts a centered `·` separator. See "VerificationCode details" below.   |
| `Upload`           | `src/components/ui/form/Upload.jsx`           | frame `3014:57097`       | Drop-zone uploader with derived states (default / hover / loading / received / error / disabled). Native `<input type="file">` is visually hidden; the dashed dropzone forwards drag events. Loading + received are consumer-managed. See "Upload details" below.    |

### Hybrid pattern

The form primitives accept Field props directly so the common case is one component:

```jsx
<TextInput
  label="Email"
  required
  type="email"
  leftIcon={<MailIcon />}
  helperText="We’ll never share this"
  error={errors.email?.message}
  {...register('email')}
/>
```

For non-text controls (a custom date picker, file upload, etc.) compose Field manually:

```jsx
<Field label="Avatar" required helperText="PNG only">
  <Upload onChange={...} />
</Field>
```

### TextInput state derivation `✅ VERIFIED`

Highest-priority wins:

```
forced `state` prop  →  `disabled`  →  `error`  →  `verified`  →  interactive (focus-within)
```

| Resolved state                      | Visual                                                                                                                |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Interactive (no override)           | `border #ccc` + 2.5px grey shelf; on `:focus-within` → green-light-active border + warm white bg + green-tinted shelf |
| `verified` prop true                | Same green visual as focus, pinned (1.5px border)                                                                     |
| `error` prop set (non-empty string) | Red-light-active border (1.5px) + red-tinted shelf; helper row turns red                                              |
| `disabled` prop true                | Brand-green-light bg, 2px grey border, opacity 0.55, no shelf, no interaction                                         |
| Forced via `state` prop             | One of `'default' \| 'focus' \| 'verified' \| 'error' \| 'disabled'` — for showcase only                              |

Inner box: `h-51 px-20 pr-16 py-13 rounded-md w-full` matching Figma's "GTHInput" symbol. Left icon slot is 16×16, right icon slot is 20×20 (per Figma examples — eye toggle on password is 20px).

### Field props `✅ VERIFIED`

| Prop         | Type      | Notes                                                                                                                                                                  |
| ------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`      | `string`  | Optional. Rendered as `<label htmlFor={...}>`.                                                                                                                         |
| `htmlFor`    | `string`  | Tied to the inner input's id. Auto-generated via `useId()` when TextInput passes it through.                                                                           |
| `required`   | `boolean` | Renders the green `*` next to the label.                                                                                                                               |
| `optional`   | `boolean` | Renders the small "optional" badge on the right side of the label row.                                                                                                 |
| `helperText` | `string`  | Renders below the control with the alert icon.                                                                                                                         |
| `error`      | `string`  | Same row as helperText but in `text-danger`; takes precedence over `helperText` when both set. Adds `role="alert"` to the message row and `aria-invalid` to the input. |

### Select details `✅ VERIFIED`

Closed-state visuals reuse TextInput's state ladder. Open state renders a 2px green-bordered menu 12px below the trigger with an inverse 4px shelf shadow (`shadow-[0_-4px_0_<dark>]`), so the trigger and menu visually "hover" connected.

**Select-specific props** (in addition to Field props):

| Prop                     | Type                                                         | Notes                                                                                     |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `options`                | `Array<{ value, label } \| string>`                          | Strings auto-normalised to `{value: s, label: s}`.                                        |
| `value` / `defaultValue` | any                                                          | Controlled vs uncontrolled.                                                               |
| `onChange`               | `(value, option) => void`                                    | Receives both the raw value and the full option object.                                   |
| `placeholder`            | `string`                                                     | Shown when nothing is selected (default: `"Select an option"`).                           |
| `searchable`             | `boolean`                                                    | When true, the menu shows a filter input at top with a search icon; auto-focuses on open. |
| `verified`               | `boolean`                                                    | Pins the verified visual (1.5px green border + green shelf).                              |
| `disabled`               | `boolean`                                                    | Standard. Useful for cascading: `disabled={!parentValue}`.                                |
| `state`                  | `'default' \| 'open' \| 'verified' \| 'error' \| 'disabled'` | Showcase-only override.                                                                   |
| `leftIcon`               | `ReactNode`                                                  | Optional 16×16 icon on the left of the trigger.                                           |
| `name` / `id`            | `string`                                                     | Forwarded to the trigger button.                                                          |

**Keyboard**

| Key                     | Action                         |
| ----------------------- | ------------------------------ |
| `Tab`                   | Focus trigger                  |
| `Enter` / `Space` / `↓` | Open menu (when closed)        |
| `Esc`                   | Close menu, clear search query |

Click outside also closes. Full keyboard navigation (option highlight via ↑/↓, Enter to select) is a TODO — currently options are mouse/touch only once the menu is open. Tracked under "Open follow-ups" in [log.md](log.md).

**Patterns out of scope for v1** (compose at parent level):

| Pattern                              | How to use today                                                                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Cascading (Level → Grade)            | Render two `Select`s; pass `disabled={!level}` on the child. See `CascadingExample` in HomePage.jsx.                                    |
| Grouped options with section headers | Not yet supported — will need a `groups` prop or `OptionGroup` sub-component. Track in figma frame `50:6275` "Grouped Options" section. |
| Multi-select                         | Future variant. Single-select only for v1.                                                                                              |

### TextInput-specific props (in addition to Field props + native `<input>` attrs) `✅ VERIFIED`

| Prop                     | Type                                                                       | Notes                                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verified`               | `boolean`                                                                  | Pins the verified visual (green border + shelf).                                                                                                               |
| `leftIcon` / `rightIcon` | `ReactNode`                                                                | Icon slots inside the input box. The right slot can hold an interactive element (e.g. password eye toggle) — wrap it in a `<button>` yourself if so.           |
| `state`                  | `'default' \| 'focus' \| 'verified' \| 'error' \| 'disabled' \| undefined` | Showcase-only override — pins a state without interaction.                                                                                                     |
| ...native input          | —                                                                          | `type`, `value`, `defaultValue`, `placeholder`, `onChange`, `onBlur`, `name`, `id`, `ref` are all forwarded. Plays well with `react-hook-form`'s `register()`. |

### ProgressBar details `✅ VERIFIED`

Horizontal progress indicator. Figma's four fill-percentage variants collapse into a single `value`-driven primitive — only the fill width changes, so a generic component is more useful than enumerated variants.

**Props**

| Prop            | Type           | Default | Notes                                                                                          |
| --------------- | -------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `value`         | `number`       | —       | Current progress (0–`max`). Required unless `indeterminate`.                                   |
| `max`           | `number`       | `100`   | Upper bound. Useful when `value` represents bytes / steps / etc.                               |
| `size`          | `'sm' \| 'md'` | `'md'`  | `md` matches Figma (6px); `sm` is 4px (used inside Upload's loading state).                    |
| `indeterminate` | `boolean`      | `false` | Renders a full-width pulsing bar via Tailwind's `animate-pulse`. Use when duration is unknown. |
| `label`         | `string`       | —       | `aria-label` for screen readers (e.g. `"60% complete"`).                                       |
| `className`     | `string`       | —       | Appended last.                                                                                 |

ARIA: `role="progressbar"` is always set. In determinate mode, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` are populated; in indeterminate mode they're omitted (per WAI-ARIA spec).

### WatchTutorial details `✅ VERIFIED`

Floating helper widget. Renders as a single `<button>` so the whole widget is one tappable target.

**Props**

| Prop        | Type              | Default            | Notes                                                                              |
| ----------- | ----------------- | ------------------ | ---------------------------------------------------------------------------------- |
| `label`     | `string`          | `'Watch Tutorial'` | Text shown in the cream pill on the left.                                          |
| `showLabel` | `boolean`         | `true`             | Toggle the cream pill on / off. With `false`, only the circular play button shows. |
| `onClick`   | `(event) => void` | —                  | Click / press handler.                                                             |
| `className` | `string`          | —                  | Appended to the wrapping `<button>`.                                               |
| ...rest     | —                 | —                  | Forwarded to the wrapping `<button>`.                                              |

**Visual signature**

72×72 brand-green circular button with the `20-play-circle` icon (Figma `41:1185`). Same shelf DNA as Button — 4px brand-green-dark-hover shelf at rest, collapses on `:active` with a `translate-y-1` (sinks into the shelf). The cream-pill label shares a soft 8px shadow + 2px reflection and overlaps the button by 13px so they read as one element.

### Breadcrumbs details `✅ VERIFIED`

Vertical step list (Figma calls it "Breadcrumbs"; in practice it's a wizard sidebar). Items render in document order; status is auto-derived from `currentIndex` unless overridden per item.

**Props**

| Prop           | Type                                        | Default | Notes                                                                             |
| -------------- | ------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| `items`        | `Array<string \| { label, status?, key? }>` | `[]`    | Strings auto-normalise to `{ label }`. Pass `status` to override auto-derivation. |
| `currentIndex` | `number`                                    | `0`     | Index of the active step. Items before are "completed", after are "pending".      |
| `className`    | `string`                                    | —       | Appended to the `<ol>`.                                                           |

**Status visuals**

| Status      | Icon                        | Label                 |
| ----------- | --------------------------- | --------------------- |
| `pending`   | grey `#babab7` filled check | grey `#babab7` medium |
| `active`    | brand-green filled check    | brand-green semibold  |
| `completed` | brand-green filled check    | grey `#babab7` medium |

ARIA: each step is an `<li>` inside an `<ol role="list">`. The active step gets `aria-current="step"`.

### Captions details `✅ VERIFIED`

Horizontal step indicator. Renders as a soft green-tinted pill with a leading active-status dot and chevron-separated step labels.

**Props**

| Prop           | Type                           | Default   | Notes                                                                                                                                                                                                                                                                                                                   |
| -------------- | ------------------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `string[] \| {index?,label}[]` | `[]`      | Step labels (or `{index,label}` objects) in order.                                                                                                                                                                                                                                                                      |
| `currentIndex` | `number`                       | `0`       | Index of the active step. The active label is themed; others are grey.                                                                                                                                                                                                                                                  |
| `variant`      | `'green' \| 'amber' \| 'step'` | `'green'` | Theme. `green` = institution look (green pill/dot/label). `amber` = parent onboarding look (white pill, `#eedeb8` border, amber dot, `#c8951a` active label). Replaces the per-section in-file badges in the parent sign-up wizard. `step` (opt-in, institution sign-up) = white pill with an upright 15px step number. |
| `className`    | `string`                       | —         | Appended last.                                                                                                                                                                                                                                                                                                          |

The leading dot is a fixed visual anchor — it doesn't move with `currentIndex`. The Figma intent is "you are progressing through this multi-step journey, here's where you are." Colour/padding tokens differ per `variant` and live in a `VARIANTS` map inside the component (because `classNames` is a plain join, not tailwind-merge, so passing overrides via `className` is unreliable).

### Tag details `✅ VERIFIED`

Small status indicator rendered as `<span>`. Two visual shapes correspond to the two distinct shapes used in Figma:

- **`pill` (default)** — Source: Figma frame `3167:29034`, symbol `3167:22477`. Rounded-pill (100px) bordered chip with a soft 1.5px shadow. Used standalone for status callouts ("11% Completed", "Verified").
- **`chip`** — Source: meta-tags inside MiniCard (Figma `3179:29793` brand-green chip, `3179:29795` neutral chip). Flat 4px corners, denser padding (px-8 py-3px), semibold weight, slightly different colour palette per family (brand-green-light bg with brand-green-DARK text vs the pill's white bg + brand-green text). No shadow.

**Props**

| Prop        | Type                                                         | Default   | Notes                                                                                                   |
| ----------- | ------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------- |
| `variant`   | `'pill' \| 'chip'`                                           | `'pill'`  | Selects the shape. Pill matches Figma `3167:22477`; chip matches the MiniCard meta-tags.                |
| `color`     | `'brand' \| 'success' \| 'warning' \| 'danger' \| 'neutral'` | `'brand'` | Color family. Each variant flips its own bg / border / text within the family.                          |
| `size`      | `'sm' \| 'md'`                                               | `'md'`    | Pill only. `md` matches Figma (px-12 py-8); `sm` is denser for inline-with-text. Chip is fixed-density. |
| `children`  | `ReactNode`                                                  | —         | The tag content.                                                                                        |
| `className` | `string`                                                     | —         | Appended last.                                                                                          |
| ...rest     | —                                                            | —         | Forwarded to the wrapping `<span>`.                                                                     |

**Color visuals — pill variant**

| Color     | Bg              | Border                    | Text             |
| --------- | --------------- | ------------------------- | ---------------- |
| `brand`   | white           | `brand-green-light-hover` | `brand-green`    |
| `success` | `success-light` | `success-light-active`    | `success`        |
| `warning` | `accent-light`  | `accent-light-active`     | `accent-dark`    |
| `danger`  | `danger-light`  | `danger-light-active`     | `danger`         |
| `neutral` | `neutral`       | `#dfdfdc`                 | `neutral-darker` |

**Color visuals — chip variant**

| Color     | Bg                  | Border                     | Text               |
| --------- | ------------------- | -------------------------- | ------------------ |
| `brand`   | `brand-green-light` | `brand-green-light-active` | `brand-green-dark` |
| `success` | `success-light`     | `success-light-active`     | `success-dark`     |
| `warning` | `accent-light`      | `accent-light-active`      | `accent-dark`      |
| `danger`  | `danger-light`      | `danger-light-active`      | `danger-dark`      |
| `neutral` | `neutral`           | `#dfdfdc`                  | `neutral-darker`   |

The pill carries a 1.5px shadow + 100px radius; the chip has no shadow + 4px radius and uses a denser semibold typeface. Children inheriting `text-` class will adopt the variant's text color unless overridden inline.

### MiniCard details `✅ VERIFIED`

Horizontal step / task card. Figma shows two variants: default (grey border + 4px grey shelf) and selected (brand-green border + 3px green shelf). The right-side action button uses a `bottom.300` dropshadow to stay floating against the card body.

Renders as a `<div>` by default — the whole card is _not_ clickable. The right action is a separate `<button>`. Wrap in a `<button>` or `<a>` at the consumer level if you need the entire row to be a link.

**Props**

| Prop          | Type                                   | Default      | Notes                                                                     |
| ------------- | -------------------------------------- | ------------ | ------------------------------------------------------------------------- |
| `icon`        | `ReactNode`                            | —            | Renders inside the 40×40 brand-green-light icon block on the left.        |
| `heading`     | `string`                               | —            | Primary text (medium 14/24).                                              |
| `status`      | `string \| ReactNode`                  | —            | Small green-success badge inline with the heading (e.g. `"✓ Done"`).      |
| `description` | `string \| ReactNode`                  | —            | Secondary line below heading (small grey 10/16).                          |
| `tags`        | `ReactNode`                            | —            | Horizontal tag row below the description. Compose with `<Tag>` instances. |
| `selected`    | `boolean`                              | `false`      | Flips border + shelf to brand-green.                                      |
| `state`       | `'default' \| 'selected' \| undefined` | `undefined`  | Showcase-only override. Production usage drives state via `selected`.     |
| `onAction`    | `(event) => void`                      | —            | When provided, renders the right-side action button. Omit to hide.        |
| `actionLabel` | `string`                               | `'Continue'` | `aria-label` for the action button.                                       |
| `actionIcon`  | `ReactNode`                            | ChevronRight | Optional override for the action button icon.                             |
| `className`   | `string`                               | —            | Appended last.                                                            |
| ...rest       | —                                      | —            | Forwarded to the outer `<div>`.                                           |

**Selection-group pattern** (single-active step)

```jsx
const [active, setActive] = useState(null);
return STEPS.map((step) => (
  <MiniCard
    key={step.id}
    {...step}
    selected={active === step.id}
    onAction={() => setActive(step.id)}
  />
));
```

No special "group" component — same pattern as Card.

### Upload details `✅ VERIFIED`

Drop-zone uploader. The native `<input type="file">` is visually hidden inside the component; the dashed dropzone is a `<div>` that listens to drag events and clicks via the visible "browse to choose a file" `<button>`.

State is _derived from props_ — Upload doesn't own upload progress. Pass `progress={Number}` to render the loading bar; pass `filename={'foo.csv'}` to render the success state. `error` and `disabled` take precedence over progress / filename so a server error overrides any in-flight indicator.

**State derivation priority** (highest first)

```
forced `state` prop  →  `disabled`  →  `error`
→  filename + !progress     ⇒  received
→  progress != null          ⇒  loading
→  drag-over (interactive)   ⇒  hover
→  default
```

**Props** (in addition to standard Field props)

| Prop           | Type                                                                                    | Default     | Notes                                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `accept`       | `string`                                                                                | —           | Forwarded to native input (e.g. `".csv,.xlsx,.xls"` or `"image/*"`).                                                                    |
| `acceptLabels` | `string[]`                                                                              | —           | Pills shown beneath the prompt to advertise allowed extensions (e.g. `['.csv', '.xlsx', '.xls']`). Hidden in loading / received states. |
| `multiple`     | `boolean`                                                                               | `false`     | When true, `onFileSelect` receives an `Array<File>` instead of a single `File`.                                                         |
| `onFileSelect` | `(file \| File[]) => void`                                                              | —           | Fires when the user picks via the file dialog or drops files. Argument shape depends on `multiple`.                                     |
| `progress`     | `number` (0–100)                                                                        | —           | When set (including `0`), renders the loading state with a thin progress bar at the bottom.                                             |
| `filename`     | `string`                                                                                | —           | When set without `progress`, renders the received state.                                                                                |
| `state`        | `'default' \| 'hover' \| 'loading' \| 'received' \| 'error' \| 'disabled' \| undefined` | `undefined` | Showcase-only — pins a visual variant. Production usage omits this.                                                                     |
| `height`       | `number`                                                                                | `173`       | Minimum dropzone height in px (matches Figma's 173).                                                                                    |
| `disabled`     | `boolean`                                                                               | `false`     | Disables both the file input and the browse button.                                                                                     |

**Visual ladder**

| Resolved state | Bg                            | Border                                 |
| -------------- | ----------------------------- | -------------------------------------- |
| `default`      | `#fefefd`                     | dashed `brand-green-light-active`      |
| `hover` (drag) | `brand-green-light` (#ebf1ec) | dashed `brand-green`                   |
| `loading`      | `brand-green-light`           | dashed `brand-green` + bottom progress |
| `received`     | `brand-green-light`           | solid `brand-green`                    |
| `error`        | white                         | dashed `danger`                        |
| `disabled`     | `#fefefd`                     | dashed `#cccccc` + opacity 0.55        |

**Consumer-driven flow**

```jsx
const [progress, setProgress] = useState(null);
const [done, setDone] = useState(null);

const handlePick = async (file) => {
  setProgress(0);
  await uploadWithXhr(file, (pct) => setProgress(pct));
  setProgress(null);
  setDone(file.name);
};

return (
  <Upload
    accept=".csv,.xlsx"
    acceptLabels={['.csv', '.xlsx']}
    onFileSelect={handlePick}
    progress={progress}
    filename={done}
  />
);
```

**A11y**: native `<input type="file">` retains its keyboard / form-integration behaviour. Drop-zone wrapper announces nothing; the visible "browse" button + the file input handle accessibility. `aria-invalid` is forwarded to the input when `error` is set; the progress bar is `role="progressbar"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax`.

### Textarea details `✅ VERIFIED`

Multi-line cousin of TextInput. Same Field wrapper, same state-derivation priority (`state` → `disabled` → `error` → `verified` → interactive `:focus-within`), but with two visual differences:

- Active / verified bg is a slight green tint (`#eef7f2`) rather than TextInput's `bg-yellow-light`.
- Shelf shadow is 3px deep (matches VerificationCode) rather than TextInput's 2.5px.

Defaults: `rows={4}` → ~100px tall; `resize-y` so users can drag the bottom-right handle to grow it. The native `<textarea>` resize control replaces Figma's painted `hugeicons:arrow-expand-01` glyph.

**Textarea-specific props** (in addition to standard Field props + native `<textarea>` attrs):

| Prop          | Type                                                                       | Default              | Notes                                                                                                                                                                                    |
| ------------- | -------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verified`    | `boolean`                                                                  | `false`              | Pins the verified visual (green tint + green border + green shelf).                                                                                                                      |
| `maxLength`   | `number`                                                                   | —                    | Drives the character counter. Note: not forwarded to the native textarea — we let the consumer overflow so the counter can show `503/500` and the consumer applies their own validation. |
| `showCounter` | `boolean`                                                                  | `Boolean(maxLength)` | Force the counter on / off. Defaults to true when `maxLength` is set.                                                                                                                    |
| `warnAt`      | `number` (0–1)                                                             | `0.9`                | Fraction of `maxLength` at which the counter turns gold. `length > maxLength` always renders red regardless.                                                                             |
| `rows`        | `number`                                                                   | `4`                  | Forwarded to the native textarea — sets the initial height before resize.                                                                                                                |
| `state`       | `'default' \| 'focus' \| 'verified' \| 'error' \| 'disabled' \| undefined` | `undefined`          | Showcase-only override.                                                                                                                                                                  |
| ...native     | —                                                                          | —                    | `value`, `defaultValue`, `placeholder`, `onChange`, `onBlur`, `name`, `id`, `ref` are all forwarded. Plays well with `react-hook-form`'s `register()`.                                   |

**Counter visual ladder**

| Length condition        | Counter colour                  |
| ----------------------- | ------------------------------- |
| `< warnAt × maxLength`  | `text-neutral-darker` (#575755) |
| `>= warnAt × maxLength` | `text-accent` (#c8951a — gold)  |
| `> maxLength`           | `text-danger` (#c0392b — red)   |

The counter row uses `aria-live="polite"` so screen readers announce it without interrupting.

### Loader details `✅ VERIFIED`

Single brand-green circular spinner. Renders an SVG with two concentric circles — a faint `brand-green-light` track ring and a brand-green arc covering 75% of the circumference. The whole SVG rotates via Tailwind's built-in `animate-spin` (CSS keyframes — no JS animation loop, no asset dependencies).

The Figma source (`2168:24062`) uses a layered raster + repeated keyframe symbols to produce a single dot orbiting the circle; the React implementation captures the same visual intent more cheaply.

**Props**

| Prop        | Type                   | Default      | Notes                                                                                              |
| ----------- | ---------------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `size`      | `'sm' \| 'md' \| 'lg'` | `'md'`       | `sm` 32×32 (inline w/ text), `md` 60×60 (default — matches Figma), `lg` 96×96 (full-page loading). |
| `label`     | `string`               | `'Loading…'` | Visually-hidden text announced by screen readers via `role="status"` + `aria-live="polite"`.       |
| `className` | `string`               | —            | Appended to the wrapping `<span>` (e.g. for spacing inside a button).                              |
| ...rest     | —                      | —            | Forwarded to the wrapping `<span>` (e.g. `data-*`, `aria-*`).                                      |

**Stroke widths** are proportional to size (~10% of diameter) so the arc reads the same at every scale: 3 / 5 / 8 px.

**Composition examples**

```jsx
// Standalone — full-page loading state
<Loader size="lg" />

// Inline with text
<span className="inline-flex items-center gap-2">
  <Loader size="sm" /> Loading your profile…
</span>

// Inside a disabled button
<Button disabled variant="primary">
  <span className="inline-flex items-center gap-2">
    <Loader size="sm" /> Submitting
  </span>
</Button>
```

### Checkbox details `✅ VERIFIED`

Renders the native `<input type="checkbox">` visually hidden (`sr-only`) inside a clickable `<label>` that wraps a 20×20 visual proxy box. Native focus / form-integration behaviour is preserved. Field is _not_ used — checkboxes don't need a separate label row above the control; helper / error text renders below in the same alert-icon style as Field.

**Props**

| Prop             | Type                                                                                       | Default     | Notes                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `label`          | `string \| ReactNode`                                                                      | —           | Inline label next to the box. Accepts ReactNode so you can embed links (e.g. T&C / Privacy Policy).                              |
| `required`       | `boolean`                                                                                  | `false`     | Appends a brand-green `*` after the label text.                                                                                  |
| `helperText`     | `string \| ReactNode`                                                                      | —           | Below-row helper.                                                                                                                |
| `error`          | `string \| ReactNode`                                                                      | —           | Overrides helperText, paints the box red, sets `aria-invalid` and `role="alert"`.                                                |
| `checked`        | `boolean`                                                                                  | —           | Controlled.                                                                                                                      |
| `defaultChecked` | `boolean`                                                                                  | —           | Uncontrolled.                                                                                                                    |
| `onChange`       | `(event) => void`                                                                          | —           | Receives the native change event (use `e.target.checked`).                                                                       |
| `disabled`       | `boolean`                                                                                  | `false`     | Sets HTML `disabled` + opacity 0.55, no shelf, `cursor-not-allowed`.                                                             |
| `state`          | `'default' \| 'checked' \| 'error' \| 'error-checked' \| 'disabled' \| 'disabled-checked'` | `undefined` | **Showcase-only** — pins a visual variant for documentation. Production usage omits this; visuals derive from `checked` + props. |
| `name` / `id`    | `string`                                                                                   | —           | Forwarded to the native input.                                                                                                   |
| ...native input  | —                                                                                          | —           | Standard `<input>` props are forwarded (incl. `value`, `ref`).                                                                   |

**State derivation priority** (highest first):

```
forced `state` prop  →  `disabled`  →  `error`  →  `checked`  →  default
```

**State visuals**

| State            | Box border      | Box bg             | Shelf shadow                  | Tick  |
| ---------------- | --------------- | ------------------ | ----------------------------- | ----- |
| Default          | `1.5px #ccc`    | white              | `0 2px 0 #ccc`                | —     |
| Checked          | `1.5px #19341d` | `#387440`          | `0 1.2px 0 #19341d` (presses) | white |
| Error            | `1.5px #ebc2bd` | white              | `0 2px 0 rgba(146,43,33,0.8)` | —     |
| Error + checked  | `1.5px #902b20` | `#c0392b` (danger) | `0 1.2px 0 #561a13`           | white |
| Disabled         | `1.5px #ccc`    | white              | none, opacity 0.55            | —     |
| Disabled+checked | `1.5px #19341d` | `#387440`          | none, opacity 0.55            | white |

**Selection-group pattern** — checkboxes are independent by default (each toggles its own `checked`). For a "select all that apply" group, the consumer composes:

```jsx
const [interests, setInterests] = useState(new Set());
return INTERESTS.map((opt) => (
  <Checkbox
    key={opt.value}
    label={opt.label}
    checked={interests.has(opt.value)}
    onChange={(e) => {
      const next = new Set(interests);
      e.target.checked ? next.add(opt.value) : next.delete(opt.value);
      setInterests(next);
    }}
  />
));
```

No special `CheckboxGroup` component — the showcase in HomePage demonstrates a 3-row T&C / consent / marketing pattern with rich-label ReactNode and required `*`.

### VerificationCode details `✅ VERIFIED`

Multi-box one-time-code input. External API exposes a single string value (`onChange(code)`); internally the component manages an array of single-char digits with refs, distributing pastes / advancing focus on input / backspacing back across boxes. Wrapped in `Field` so label/helper/error are consistent with TextInput/Select.

**Props** (in addition to standard Field props):

| Prop           | Type                                             | Default     | Notes                                                                                                      |
| -------------- | ------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `length`       | `number`                                         | `6`         | Number of digit boxes. Common values: 4 (PIN), 6 (SMS / email OTP).                                        |
| `value`        | `string`                                         | —           | Controlled. Non-digit chars are stripped; longer strings are truncated to `length`.                        |
| `defaultValue` | `string`                                         | —           | Uncontrolled.                                                                                              |
| `onChange`     | `(code: string) => void`                         | —           | Fires on every digit change with the joined string (may be partial, e.g. `"123"`).                         |
| `onComplete`   | `(code: string) => void`                         | —           | Fires only when all `length` digits are filled.                                                            |
| `splitAfter`   | `number`                                         | —           | Inserts a centered `·` separator after the Nth box (Figma's example: `splitAfter={3}` for a 6-digit code). |
| `autoFocus`    | `boolean`                                        | `false`     | Focus the first box on mount.                                                                              |
| `disabled`     | `boolean`                                        | `false`     | Disables every box, applies disabled visual.                                                               |
| `state`        | `'default' \| 'active' \| 'error' \| 'disabled'` | `undefined` | **Showcase-only** — pins every box to one variant for documentation. Production usage omits this.          |

**Per-box state derivation** (when not forced):

| Box state  | When                                  | Visual                                                             |
| ---------- | ------------------------------------- | ------------------------------------------------------------------ |
| `default`  | empty, not focused                    | white bg, `2px #ccc` border, `0 3px 0 rgba(191,191,191,0.8)` shelf |
| `active`   | focused or filled                     | white bg, `2px #c1d4c4` border, `0 3px 0 rgba(34,70,38,0.8)` shelf |
| `error`    | `error` prop set (applies to all)     | white bg, `2px #ebc2bd` border, `0 3px 0 #922b21` shelf            |
| `disabled` | `disabled` prop true (applies to all) | `#ebf1ec` bg, `2px #ccc` border, no shelf                          |

**Keyboard behaviour**

| Key                               | Action                                            |
| --------------------------------- | ------------------------------------------------- |
| `0–9`                             | Write digit, advance focus to next box            |
| `Backspace` (filled)              | Clear current digit, focus stays                  |
| `Backspace` (empty)               | Move focus back, clear that previous digit        |
| `←` / `→`                         | Move focus between boxes                          |
| `Home` / `End`                    | Jump to first / last box                          |
| Paste a multi-digit string        | Distribute starting at current box, advance focus |
| Mobile autofill (`one-time-code`) | Native autofill into the first box, distributes   |

ARIA: each box gets `aria-label="Digit N of M"`; `aria-invalid` flips on the first box when `error` is set.

### Button details `✅ VERIFIED`

**Props**

| Prop                     | Type                                                                                        | Default     | Notes                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`                | `'primary' \| 'secondary' \| 'tertiary' \| 'tertiary-subtle' \| 'tertiary-cream' \| 'icon'` | `'primary'` | Visual treatment per Figma section. `'icon'` is a separate code path (see below) — bypasses the shared text-button chrome entirely.                                              |
| `size`                   | `'lg' \| 'md' \| 'sm'` (`'icon'` variant: `'md' \| 'sm'` only)                              | `'lg'`      | Padding + border-radius preset.                                                                                                                                                  |
| `disabled`               | `boolean`                                                                                   | `false`     | Sets HTML `disabled` + applies disabled visual.                                                                                                                                  |
| `state`                  | `'default' \| 'hover' \| 'active' \| 'disabled' \| undefined`                               | `undefined` | **Showcase-only override** that pins a visual state without user interaction. Real usage omits this — `:hover`, `:active`, `:disabled` pseudo-classes drive state automatically. |
| `leftIcon` / `rightIcon` | `ReactNode`                                                                                 | —           | 20×20 icon slot, rendered inside a flex sibling with 8px gap.                                                                                                                    |
| `type`                   | `'button' \| 'submit' \| 'reset'`                                                           | `'button'`  | Forwarded to `<button>`.                                                                                                                                                         |
| `className`              | `string`                                                                                    | —           | Appended last so consumers can override.                                                                                                                                         |
| ...rest                  | —                                                                                           | —           | Forwarded (`onClick`, `aria-*`, `ref`, etc.).                                                                                                                                    |

**Variant visual rules (Figma exact)**

| Variant           | Bg (default)                      | Border                             | Shelf shadow                        | Text                                                      |
| ----------------- | --------------------------------- | ---------------------------------- | ----------------------------------- | --------------------------------------------------------- |
| `primary`         | `#387440` brand-green             | `#2a5730`                          | `0 4px 0 #224626`                   | Peach→mint gradient (`bg-clip-text`); white when disabled |
| `secondary`       | `#c8951a` accent                  | `#967014`                          | `0 4px 0 #967014`                   | `#faf4e8` accent-light                                    |
| `tertiary`        | white                             | `rgba(17,17,17,0.3)`               | `0 4px 0 rgba(17,17,17,0.25)`       | `#111` black                                              |
| `tertiary-subtle` | `#e1eae2` brand-green-light-hover | `#c1d4c4` brand-green-light-active | `bottom.100` shadow only (no shelf) | `#165d3a` success-dark                                    |
| `tertiary-cream`  | `#faf4e8` accent-light            | `rgba(17,17,17,0.3)`               | `0 4px 0 rgba(17,17,17,0.25)`       | `#575755` neutral-darker                                  |

**State transitions**

| State       | Visual change                                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `:hover`    | Shelf deepens 4px → 5px; primary border colour shifts to `brand-green-active`; secondary fill darkens to `accent-hover`                                           |
| `:active`   | Shelf collapses (no drop-shadow); button `translate-y-1` (4px down — sinks into shelf space); primary fill darkens to `brand-green-active`; border colour darkens |
| `:disabled` | Bg `#bfbfbf`, border `#cccccc`, shelf greyed; text white (primary) or opacity 0.5 (tertiaries); cursor not-allowed                                                |

**Sizes**

| Size | Padding     | Radius |
| ---- | ----------- | ------ |
| `lg` | px-34 py-16 | 14px   |
| `md` | px-28 py-14 | 10px   |
| `sm` | px-18 py-12 | 10px   |

Showcase: see [src/pages/HomePage.jsx](../src/pages/HomePage.jsx) — renders all 60 variant/size/state permutations + interactive examples + icon slots.

**`icon` variant `✅ VERIFIED` (2026-07-24)** — added for the Career Buddy chat input bar (Figma `5132:43389` default state, `5132:45079` hover state). A circular icon-only button with no border, shelf, or text chrome — takes an early-return path in `Button.jsx` (`ICON_BASE_CLASSES` / `ICON_SIZE_CLASSES` / `ICON_VARIANT_CLASSES`, all separate from the text-button constants, so no other variant's classes changed). Pass the icon as `children` directly (no `leftIcon`/`rightIcon` wrapping for this variant).

| Property   | Default                          | Hover                                                                     |
| ---------- | -------------------------------- | ------------------------------------------------------------------------- |
| Background | `#f0f0f0`                        | `linear-gradient(135deg, rgba(20,41,22,0.9) 0%, rgba(42,87,48,0.9) 100%)` |
| Icon/text  | `text-content-secondary` (grey)  | `white`                                                                   |
| Size `md`  | `size-10 p-[10px]` (40px circle) | —                                                                         |
| Size `sm`  | `size-8 p-2` (32px circle)       | —                                                                         |

Used by: `ChatThread.jsx` — attach / mic / voice-notes buttons in the Career Buddy input bar.

**`chip` variant `✅ VERIFIED` (2026-07-28)** — added for the ChatThread suggested-reply pills (Figma `5132:43427` default, `5132:45078` hover). Pill-shaped (`rounded-[16px]`), thin uniform border, regular-weight text — none of which fit the text-button `BASE_CLASSES` shelf/bold-border assumptions, so it's an isolated early-return (`CHIP_BASE_CLASSES` / `CHIP_SIZE_CLASSES` / `CHIP_VARIANT_CLASSES`) same as `icon`.

| Property  | Default              | Hover                                                                         |
| --------- | -------------------- | ----------------------------------------------------------------------------- |
| Border    | `#e5e7eb`            | transparent                                                                   |
| Text      | `#575755`            | `#ebf1ec`                                                                     |
| Bg        | white                | `linear-gradient(173.211deg, rgba(20,41,22,0.9) 0%, rgba(42,87,48,0.9) 100%)` |
| Size `md` | `px-[16px] py-[8px]` | —                                                                             |

Used by: `ChatThread.jsx` — welcome/FAQ suggested-reply chips.

**`ghost-icon` variant `✅ VERIFIED` (2026-07-29)** — added for the `EngagementTopBar` stage-trail overflow scroll chevrons (Figma `5132:44983`). Bare icon-only button with NO background/border chrome at all (distinct from `icon`'s filled `#f0f0f0` circle) — just a colour shift on hover/active. Default `text-neutral-dark`, hover/active `#737373` (Figma's documented Neutrals/White/Dark active colour). Sizes: `md` = `size-9 p-2`, `sm` = `size-7 p-1.5`.

Used by: `EngagementTopBar.jsx` — left/right chevrons that appear only on the edge with hidden overflow, paired with a `mask-image` fade on that same edge.

## Sections `✅ VERIFIED`

| Component       | Path                                                | Figma source                   | Purpose                                                                                                                                                                                                                                                                                                                                                      |
| --------------- | --------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HeroSection`   | `src/components/sections/landing/HeroSection.jsx`   | landing hero `2513:27809`      | Full-width landing hero (1729×1084 in Figma). Dark green bg with decorative orb gradients, two-column layout: left = career-level pill + 120px Instrument Serif headline (mixed italic / regular with brand-green & cream accents) + sub-copy + Get Started CTA + ★★★★★ stats; right = `HeroPhotoCard`. Bottom row: `ScrollIndicator` + `TrustedBy` marquee. |
| `HeroPhotoCard` | `src/components/sections/landing/HeroPhotoCard.jsx` | photo composition `2517:28762` | Two stacked rotated photo cards (gold-bordered front + neutral back) holding the students PNG with a Ghana-flag stripe at the bottom, plus 6 floating UI cards (1,580 stat, ♥ Power your career, ✓ Quiz Complete, My Experience form, ⚡ +350 XP, Lift your talent / Find your match).                                                                       |

## Cards `✅ VERIFIED` (2026-07-06)

| Component                | Path                                              | Purpose                                                                                   |
| ------------------------ | ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `EntryMethodCard`        | `src/components/cards/EntryMethodCard.jsx`        | Option card in the "How would you like to add your details?" modal; `highlighted` variant |
| `LeaderboardsLockedCard` | `src/components/cards/LeaderboardsLockedCard.jsx` | Locked leaderboards teaser (engagement right rail)                                        |
| `MilestoneStatTile`      | `src/components/cards/MilestoneStatTile.jsx`      | Stat box on milestone unlock screen (e.g. "3/9 STAGES DONE")                              |
| `ProfileStageCard`       | `src/components/cards/ProfileStageCard.jsx`       | Row in the Profile Engagement stage list                                                  |
| `StageMapNode`           | `src/components/cards/StageMapNode.jsx`           | Circular badge node on the Identity Map (done/active/locked variants)                     |
| `UnlockedFeatureCard`    | `src/components/cards/UnlockedFeatureCard.jsx`    | Card in the "What you just unlocked" grid                                                 |

## Later UI primitives (catalog stubs) `✅ VERIFIED` (2026-07-06)

Added after the initial DS build-out; full prop docs live in the source files.

| Component                     | Path                                                | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Modal`                       | `src/components/ui/Modal.jsx`                       | Generic centered modal (X/Esc/overlay close, body-scroll lock, sizes sm–xl)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `StatusToast`                 | `src/components/ui/StatusToast.jsx`                 | The ONE engine of every plain status toast: polite live region, auto-dismiss (`duration`, `resetKey`), optional `portal`, `wrapperClassName` (position) + `faceClassName` (look), enter / exit motion (`.gth-toast-*`, exit via `utils/ghostOut.js`). Variants: `ActionToast` (parent), `SavedToast` (settings), `ShareToast` / `BriefingToast`, `QueryToast`, `InstitutionRosterToast`, `CredentialToast`, `VoiceSavedToast`, `CircleToast`, `OwnerLiveToast`, `LearningSavedToast`, `LanguageToast`, `WalletToast`. ✅ VERIFIED 2026-10-28 |
| `Toast`                       | `src/components/ui/Toast.jsx`                       | Portal notification system (`Toast`, `ToastItem`, `ToastContainer`). `compact` prop renders the single-line banner (success/error/warning — official 22×22 icons in `assets.jsx` `Toast*Icon`: success `#387440`, error `#C0392B`, warning `#F59638`; exact bg/border-bottom/drop-shadow per variant, title+body `#404040`). `welcome` variant (Figma `5624:67780`): pale green `#f4faf5` / border `#2e7d32`, person-available icon, stacked title/body                                                                                      |
| `ChatBubble`                  | `src/components/ui/ChatBubble.jsx`                  | Rounded speech bubble (AI Career Buddy), `tail` positions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ProgressRing`                | `src/components/ui/ProgressRing.jsx`                | Circular SVG percentage badge                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `StatusDot`                   | `src/components/ui/StatusDot.jsx`                   | Small indicator dot (brand/neutral/warning/danger)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `EngagementProgressIndicator` | `src/components/ui/EngagementProgressIndicator.jsx` | "Step N of M · X% complete" label + track (engagement top bar)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ScrollToTop`                 | `src/components/ui/ScrollToTop.jsx`                 | Route-change scroll reset (window + `[data-scroll-container]`); renders nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

## Career Buddy (AI Engagement) `✅ VERIFIED` (2026-07-29)

| Component                       | Path                                                                  | Figma source                                                                                                                                     | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WelcomeBackToast`              | `src/components/ui/WelcomeBackToast.jsx`                              | `7958:161260`                                                                                                                                    | One-line greeting card of the recruiter Career Buddy (white, r12, green-to-gold border, exported hand-wave icon, 5 % ink wash with blur 0.9px). A `StatusToast` variant. Props `name`, `open`, `duration` (5000), `onClose`. ✅ VERIFIED 2026-11-04                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `RecruiterCompanyEditForm`      | `src/components/sections/profileFilling/RecruiterCompanyEditForm.jsx` | `7958:162027`                                                                                                                                    | Company Info. edit mode of the recruiter panel: photo + Change Photo, Name, collapsible Bio, Email, size select, phone (code + number), Address, removable Culture & Values / Services rows with Add, KYB/KYC upload box, Update. Props `fields`, `onChange(label, value)`, `onUpdate()`. ⚠️ ASSUMPTION: option lists. ✅ VERIFIED 2026-11-04                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `ChatThread` (recruiter props)  | `src/components/ui/ChatThread.jsx`                                    | `7958:160961`, `7958:163938`, `7958:164437`                                                                                                      | Additive props, defaults unchanged: `inlineSuggestedReplies` (chips under the last bot bubble), `wideBubbles` (822), `plainBotBubbles` (no fill after the welcome), `modeCardTitleFont='heading'` (Bricolage 21), `uploadingFile` + `onCancelUpload` (file chip with progress above the composer), `scrollToTop`. ✅ VERIFIED 2026-11-04                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `EngagementTopBar` `trailLook`  | `src/components/sections/engagement/EngagementTopBar.jsx`             | `7958:160880`                                                                                                                                    | `'muted-checks'`: future steps are a grey check circle with a #babab7 label, done and current labels green, arrowheads green up to the last done step. Default unchanged. ✅ VERIFIED 2026-11-04                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `CareerBuddyHero` `sansHeading` | `src/components/sections/profileFilling/CareerBuddyHero.jsx`          | `7958:160927`                                                                                                                                    | SF Pro 32 headline (eyebrow 600 green), 508-wide one-line buddy card, lower start. Recruiter only. `RecruiterPanel` gained `jobsRowOnlyWhenStarted` and `initialEditingId`. ✅ VERIFIED 2026-11-04                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ChatThread`                    | `src/components/ui/ChatThread.jsx`                                    | `5132:43308-46274`, `5132:57368` (mode-picker)                                                                                                   | Reusable chat primitive. Bot/user bubbles, suggested-reply chips, message actions (thumbs/retry), edit/version pagination, file-attachment bubble, mic→recording→send input morph, New Chat/History chrome row (restyled 2026-07-29 to Figma `5132:47988`/`47992` — translucent `bg-black/[0.21]` pill, `rounded-[12px]`, white 15px text, 20px icon). `message.auto` (Figma `5132:47342`/`47617`) renders a system-generated confirmation bubble — right-aligned like a user message, a small `[Auto]` label line, copy+edit actions (no thumbs/retry, no fake version pagination). `message.options` (Figma `5132:58211`) renders a 2-col lettered-answer grid inside a bot bubble (MCQ). `message.modeCards` (Figma `5132:57368`, 2026-07-30) renders icon+title+description picker cards — NOT inside the message bubble; `ChatThread` reads the trailing message's `modeCards` and renders them in its own bottom section, sharing ONE `bg-white rounded-[16px] p-[20px] gap-[20px]` box with the input bar (input placeholder swaps to "Curious about any of these?", border becomes `border-t` instead of a full box border) — verified via Figma's `get_metadata`, not just its screenshot, after a first pass wrongly nested the cards inside the bot's text bubble. No knowledge of Career Buddy specifically — reusable for future recruiter/invitee chat surfaces. NB: distinct from the older, simpler `src/components/ui/ChatBubble.jsx` (a promo-card speech-bubble-with-tail from Figma `3384:82014`) — internal bubble renamed `MessageBubble` to avoid confusion between the two.                                                                                                                                           |
| `CareerBuddySection`            | `src/components/sections/profileFilling/CareerBuddySection.jsx`       | `4830:169704-194488`, `5132:43308-46274`, `5132:46553-47551`, `5132:55364-57377`                                                                 | Page composition + FSM state machine. 11-stage breadcrumb (via `EngagementTopBar` non-interactive mode) + `ChatThread` + `TalentProfilePanel`. Route: `/profile/filling/career-buddy`. Real save flow generalized across stages (`STAGE_SAVE_META`/`STAGE_QA_NODE_PREFIX`/`STAGE_TRAIL_INDEX`, 2026-07-30 — originally Educational-Background-only, 2026-07-29): reaching a stage's confirm node sets status `'awaiting-review'` (data collected, not yet saved), distinct from `'done'` which only happens once the panel's own Confirm click succeeds. `handleConfirmStage` simulates one async round-trip per stage: the FIRST attempt always errors (`Error, No internet connection` toast), the retry always succeeds (`Success, {label}` toast + an auto-confirmation chat bubble), then chains into `STAGE_SAVE_META[stageId].nextNodeId` if set (`'post-personality-prompt'` for `personality` as of 2026-08-03 — was `null` pending verified content; `null` for `work-experience`, the current end of the built chain). `MODE_CARD_ICONS` + `enrichedMessages` (renamed from `messagesWithModeCardIcons` 2026-07-30, now also wires the `games-intro` message's `linkButton.onClick`) resolve each `modeCards` entry's icon component and the Game Store link's open-handler at render time (the script file itself stays icon/callback-free). Owns `gameStoreOpen` state and renders `GameStoreModal`; `handlePlayGameStub` shows a stub toast for "Let's Play" since gameplay isn't built yet. `handleConfirmStage`'s second param (`fieldsOrEntries`) branches on whether `STAGE_FIELD_DATA[stageId]` uses `entries` (Work Experience) or flat `fields` (every other stage) when writing the confirmed value back onto `stages`. |
| `GameStoreModal`                | `src/components/sections/profileFilling/GameStoreModal.jsx`           | `5132:60815` (Game Store), `5132:61301` (Game details)                                                                                           | Games-mode catalog + detail modal (2026-07-30), reuses `ui/Modal.jsx` for the backdrop/portal/ESC-close/scroll-lock. Internal `view` state ('grid'\|'details') switches between the search+category-filter+7-card grid and a selected game's About/traits/how-to-play page, matching Figma's in-modal "← Back to Game Store" nav. Game data lives in `gameStoreData.js` (only "The Escape Room" has real detail-page copy — others render card-level fields only, no fabricated content). Per-game art is an initial-letter placeholder pending real illustrated thumbnails. Gameplay itself (4-stage Escape Room) is stubbed via a `warning` toast on "Let's Play →".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `JobPostFormModal`              | `src/components/sections/profileFilling/JobPostFormModal.jsx`         | `5132:69702` / `70013`–`71289` / upload `75730`                                                                                                  | Shared job form. `mode`: `manual` \| `upload` \| `conversation` switches Figma header/subtitle. Controlled `value`/`onChange` draft; live Jobs panel via parent. `onRequestPost` → confirm. Data in `jobPostFormData.js`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ConfirmJobPostModal`           | `src/components/sections/profileFilling/ConfirmJobPostModal.jsx`      | `5132:72577` / `72890`                                                                                                                           | Nested confirm after Post Job / Jobs panel Confirm / file-upload review. Success → toast + `job-posted-success` (`5132:72901`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `WardAccountSetupModal`         | `src/components/sections/profileFilling/WardAccountSetupModal.jsx`    | `5132:80134` / `5132:80489` / success `5132:80762`                                                                                               | Parent ward account setup when not initiated. Steps: `details` (form + Ghana Card) → `password` (Create / I'll do this later). Data: `wardAccountSetupData.js`. Wired from Guide chip + DemoNavigator `?cb=ward-*`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `jobConversationData`           | `src/components/sections/profileFilling/jobConversationData.js`       | `5132:73294` / `73460`                                                                                                                           | Conversation-with-AI copy + `applyJobConvAnswer` / `buildJobsPanelFields`. Unmapped form fields stay empty.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `RecruiterPanel`                | `src/components/sections/profileFilling/RecruiterPanel.jsx`           | `5132:65996` / `66804` / Jobs reuse                                                                                                              | Company Info. + Jobs rows. Jobs: live preview from chat; Modify / View full form → JobPostFormModal; Confirm → ConfirmJobPostModal.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `TalentProfilePanel`            | `src/components/sections/profileFilling/TalentProfilePanel.jsx`       | `4830:169704-194488`, `5132:40348`, `5132:47002` (view-details), `5132:47182` (edit-details), `5132:50598`/`50994` (Work Experience multi-entry) | Right-panel checklist. Expand/Modify/Confirm per row; `fields` (confirmed, live-collected) vs `previewFields` (dimmed, no actions — static reference data for sections not yet chat-collected) vs `entries` (2026-08-03, Work Experience only; **2026-08-07 layout overflow fix** vs Figma 5132:50598 — titles wrap, chevron accordion, value flex-1 min-w-0 break-words, card #e8e8e8/#f8f8f8 — a LIST of collapsible job sub-cards instead of a flat field list, since Figma shows multiple job entries are supported; only entries with real Q&A-collected `fields` are expandable, checked via a single `expandedEntryId` accordion state). Row styling re-verified 2026-07-29 (was wrongly at `text-[12px]`, corrected to Figma's `text-[16px]`/`text-[17px]`). Modify now switches the row into a real **edit-details** mode — every non-verified field becomes a controlled `<input>` in a bordered box, single "Update" button, values held in local `fieldOverrides` state and merged back over `stage.fields` on render (entries mode swaps the same Modify/Confirm ↔ Update buttons and adds a visual-only "+ Add Experience" row — its click just logs, since a real second-entry flow needs its own Q&A this session doesn't have). Completion label shows amber "In Progress" (not a stale percentage) for both `'in-progress'` and `'awaiting-review'` status. Props gained `confirming` (stage id mid-save → spinner on Confirm, both buttons disabled).                                                                                                                                                                                                                                                                      |
| `CareerBuddyHistoryDrawer`      | `src/components/sections/profileFilling/CareerBuddyHistoryDrawer.jsx` | `5132:45345`                                                                                                                                     | Slide-in chat-history panel, grouped by date, verbatim entries from Figma.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `careerBuddyScript.js`          | `src/components/sections/profileFilling/careerBuddyScript.js`         | `5132:43308-46274`, `5132:40348`, `5132:52485`/`64380` (guidance)                                                                                | Deterministic conversation FSM (no `careerBuddy.service.js` yet) + panel field data. Guidance flow (2026-08-08): `guidance-intro*` → Career Exposure Q&A → Career Options confirm; other 6 guidance areas stubbed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `parentBuddyScript.js`          | `src/components/sections/profileFilling/parentBuddyScript.js`         | `5132:77628` / Guide `5132:78578`–`79168` / resume `5132:79750`                                                                                  | Parent FSM: welcome, ward setup, Guide ward edu+interests, **Build own** → talent `CAREER_BUDDY_NODES`, resume fill. `seedParentJump` + `PARENT_STAGE_SAVE_META`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `VoiceCallOverlay`              | `src/components/sections/profileFilling/VoiceCallOverlay.jsx`         | `5146:75913` / `75964`                                                                                                                           | Dual-avatar live voice call. Mic mute/unmute (real `getUserMedia`); X hang-up; settings → Choose a voice. Debug: `VoiceCallOverlay`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `VoiceSettingsOverlay`          | `src/components/sections/profileFilling/VoiceSettingsOverlay.jsx`     | `5146:76230` / `76269`                                                                                                                           | Choose a voice (Sol / Bruce / Tali). Done persists; Cancel discards. Data: `careerBuddyVoices.js`. Debug: `VoiceSettingsOverlay`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `AudioLevelWaveform`            | `src/components/ui/AudioLevelWaveform.jsx`                            | `5146:76424` / `76547`                                                                                                                           | 8-bar live waveform for voice-to-text; flat when silent. Driven by `useVoiceCapture` level.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `useVoiceCapture`               | `src/hooks/useVoiceCapture.js`                                        | —                                                                                                                                                | Real mic + AnalyserNode levels + Web Speech API transcript. Used by VTT input and voice call mute.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

## Section directories `✅ VERIFIED` (2026-07-06)

Section components are feature-scoped and documented via [figma-node-map.md](figma-node-map.md) + [log.md](log.md) rather than individually here.

| Directory                           | Files | Summary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sections/landing/`                 | 2     | Landing hero composition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `sections/engagement/` (+`avatar/`) | 16+   | Profile-engagement experience: hero, top bar/nav, identity stage map, stage list, milestone panels/modals, Career-Buddy promo, avatar customiser                                                                                                                                                                                                                                                                                                                                                                                                              |
| `sections/parentLogin/`             | 27    | Parent Flow A + Flow B step sections, matching `*PanelContent` right-panel components, consent modals                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `sections/profileFilling/`          | 60+   | Career Buddy (chat + games + voice, see table above) + page-based stages: Interests/Skills intro+stage2, Work intro+stage2 (Add/Edit/Delete/Success modals, 2026-09-06), Portfolio intro+stage2 (Add/Edit/Delete/Success modals + project-type style map, 2026-09-07), Certs intro+stage2 (Add/Edit/Delete/Success modals + `certTypeStyles.js`, 2026-09-08/09), Goals intro+stage2 (Add/Edit/Delete/Success modals + `goalTypeStyles.js`, 2026-09-09), Pitch intro+stage2 (`PitchRecorder.jsx` + Published/Delete modals + `pitchModeStyles.js`, 2026-09-09) |

**Profile-filling stage flows — shared shape `✅ VERIFIED` (2026-09-09):** every page-based stage from Work onward ships the same six-file set — `<Stage>IntroSection.jsx` + `<Stage>IntroPage.jsx`, `<Stage>Stage2Section.jsx` + `<Stage>Stage2Page.jsx`, `AddEdit<Stage>Modal.jsx` (one component for both modes via a `mode` prop), `<Stage>SavedModal.jsx`, `Delete<Stage>Modal.jsx`, plus a `<stage>TypeStyles.js` data/helper module (needed because `react-refresh/only-export-components` forbids non-component exports from a component file). The intro page always reuses the shared `ProfileFillingJourneyPanel`; the stage-2 page always builds its own small right aside **inline** (there is deliberately no shared institution-style right-panel component for this flow). Routes are `/profile/filling/<stage>` and `/profile/filling/<stage>/<list-noun>`, registered in `App.jsx` and pointed at from `EngagementTopBar.jsx`'s `STAGE_ROUTES` map; each stage-2 "Next" CTA falls back to `/profile/engagement` until its successor stage exists, then is repointed. As of 2026-09-09 the built chain runs Interests → Skills → Work → Portfolio → Certs → Goals → **Pitch** (the 9th and final stage); only Personality still falls back to the engagement hub.

**Pitch breaks the shared shape on purpose `✅ VERIFIED` (2026-09-09):** the Pitch stage is the one page-based stage that is **not** a CRUD list, so it has **no `AddEdit…Modal.jsx`** and no card list. Figma ships exactly one pitch per profile expressed three mutually-exclusive ways, so `PitchStage2Section.jsx` is a single-item **mode switcher** (`record` / `upload` / `written`, plus a `null` empty state) at `/profile/filling/pitch/record`. Its file set is `PitchIntroSection.jsx` + `PitchIntroPage.jsx`, `PitchStage2Section.jsx` + `PitchStage2Page.jsx`, `PitchRecorder.jsx`, `PitchPublishedModal.jsx` (the success modal — named for Figma's own "Pitch published." headline rather than the sibling `…SavedModal` convention, because publishing is what it confirms), `DeletePitchModal.jsx` and `pitchModeStyles.js`. Being the last stage, its success CTA ("View your live profile") and every skip link route to `/profile/engagement` rather than to another filling stage.

### PitchRecorder details `✅ VERIFIED` (2026-09-09)

`src/components/sections/profileFilling/PitchRecorder.jsx` — the dark "Camera Viewfinder" (Figma `6083:46917` / `6107:57918` / `6083:47113`). **Not a `Modal` instance**: it is an inline block inside the stage-2 main column, with no scrim, no close button and no focus trap; the page's nav, top bar, aside and footer stay live around it.

| Prop                | Type                                                     | Notes                                                                   |
| ------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| `state`             | `'needs-access' \| 'ready' \| 'recording' \| 'recorded'` | Required. Drives which overlay/controls render                          |
| `elapsedSeconds`    | number (default `0`)                                     | Feeds the `mm:ss` timer; the owner runs the clock                       |
| `onAllowCamera`     | fn                                                       | "Allow camera" pill (mock — no `getUserMedia` call)                     |
| `onToggleRecording` | fn                                                       | 72px shutter; start ⇄ stop                                              |
| `onOpenSettings`    | fn                                                       | 44px settings button (Figma draws no settings panel — no-op by default) |
| `onPreview`         | fn                                                       | The recorded state's 72px play button                                   |

Figma draws only two of the four states (`needs-access` and `recorded`). `ready` is that same frame minus the access card and the "Allow camera" pill; `recording` is the same frame with the already-present REC dot turned `#ef4444` + pulsing, the already-present timer counting up, and the already-present shutter's inner circle morphing into a red rounded square. Both are pure subtractions/deltas from verified nodes — no invented chrome, no waveform (Figma draws none). **No real media capture anywhere:** nothing calls `navigator.mediaDevices.getUserMedia`, instantiates `MediaRecorder`, or persists a byte; the owner's `setInterval` clock and the design's real 60-second hard limit are the whole mechanism.

**Notable component note (2026-09-09):** `AddEditGoalModal.jsx` is the first stage modal with **four** numbered sections rather than three, and the first where Figma marks more fields required than the surrounding design supports — its salary inputs render Figma's green required asterisk but deliberately do not gate submission (the intro page's own stage card calls compensation range "Optional but high-value"). `GoalSalaryIcon` was added to `shared/assets.jsx` using path data copied verbatim from Figma's Dev-Mode asset server, since no money/currency glyph existed; every other icon in the Goals flow reuses an existing export. See `wiki/figma-node-map.md` § "Goals (Desired Career Options) — profile filling page flow" for the open `❓ NEEDS-CLARIFICATION` items carried into code comments.

**Notable component note (2026-09-09, Pitch):** the Pitch flow added **9 new icon exports** to `shared/assets.jsx` (`PitchFilmSlateIcon`, `PitchUploadTabIcon`, `PitchWriteIcon`, `PitchCameraVideoIcon`, `PitchComputerUploadIcon`, `PitchCameraIcon`, `PitchSettingsIcon`, `PitchBatteryIcon`, `PitchPlayIcon`, `PitchMedalIcon`, `PitchDropUploadIcon`) — all copied verbatim from Figma's Dev-Mode asset server with the baked-in colour swapped for `currentColor`. The pre-existing `PitchStepIcon` (the journey-panel/showcase glyph) was **not** duplicated, and `UploadCertificateIcon` / `WorkRoleIcon` / `CheckIcon` / `WorkEditPencilIcon` / `WorkDeleteWarningIcon` are reused as-is; `WorkDeleteWarningIcon` covers every delete affordance in the flow per the standing icon-consolidation instruction. The upload drop zone reuses the shared `ui/form/Upload.jsx` primitive (Figma's node is literally an instance of that design-system component) rather than re-drawing it inline, accepting two small visual deltas documented at the call site. The written-pitch textarea reuses `ui/form/Textarea.jsx` with `showCounter={false}` because Figma splits the counter into a left-hand word count and a right-hand DM-Mono character budget.

**Notable component note (2026-09-07):** `AddEditPortfolioModal.jsx`'s pinned-project toggle is a hand-rolled track/knob switch (`role="switch"`, `aria-checked`) — there is still no shared `Toggle`/`Switch` primitive under `ui/form/` (checked before building; only `Checkbox` exists, and its shelf-button visual language doesn't fit a toggle). Track a shared `Toggle` component if a 3rd caller needs this same visual, per this codebase's "3rd duplicate → extract to shared" rule (see `ProfileFillingJourneyPanel.jsx`'s own header comment for the precedent). Separately, this build's browser verification pass caught 4 pre-existing kebab-case SVG prop bugs in `shared/assets.jsx` (`BriefcaseIcon`, `WorkEditPencilIcon`, `WorkDeleteWarningIcon`) firing React "Invalid DOM property" console warnings — fixed in place (see `wiki/log.md` 2026-09-07 entry).

---

## Talent Community Engagement `✅ VERIFIED` (2026-09-17)

Lives in `src/components/sections/community/`. **Distinct from `sections/engagement/`**, which is the unrelated 9-stage profile-completion feature — nothing here is named "engagement". Routes: `/community` and `/community/:communityId`, both mounted outside `MainLayout`. Node map: [figma-node-map.md](figma-node-map.md) § "Talent Community Engagement".

| Component               | Path                                           | Figma source             | Purpose                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------- | ---------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CommunityShell`        | `sections/community/CommunityShell.jsx`        | frames `7025:85167` etc. | Page chrome for both routes: grid-texture + 3-ellipse background, `CommunityTopNav`, `CommunitySidebar`, content column. Fixed viewport shell (`h-screen overflow-hidden`; only the content column scrolls) — same pattern as `MainLayout`. Props: `defaultSidebarCollapsed`, `contentClassName`, `mainClassName`. Reads `useCareerBuddyRole()` — see role note below. |
| `CommunityTopNav`       | `sections/community/CommunityTopNav.jsx`       | `7025:85392`             | Dashboard top bar: logo + global search with ⌘K badge, streak pill, help / notifications / messages icon buttons with count badges, language switcher, accessibility toggle, profile chip. **Not** `EngagementTopNav` — see note below.                                                                                                                                |
| `CommunitySidebar`      | `sections/community/CommunitySidebar.jsx`      | `7025:85256` / `:86125`  | Left rail in both Figma states: expanded 339px (profile card, getting-started bar, stats strip, labelled nav, public-profile card) and collapsed 126px icon rail. Chevron toggles. Collapsed rail's public-profile popover opens on hover **or** pins on click (annotation `7025:87865`). Props: `collapsed`, `onToggle`, `className`.                                 |
| `CommunityIcon`         | `sections/community/CommunityIcon.jsx`         | —                        | Renders one Figma SVG from `communityIcons.js` at an exact size. **Uses `object-contain`** — Figma exports with `preserveAspectRatio="none"` and several glyphs are not square. Props: `src`, `size` (number px or CSS length), `className`, `alt`.                                                                                                                    |
| `CategoryFilterBar`     | `sections/community/CategoryFilterBar.jsx`     | `7025:85211` / `:85526`  | Sticky category chip row on the index. Annotation: "This remains fixed on scroll". Default vs active chip states both from Figma.                                                                                                                                                                                                                                      |
| `CommunityCard`         | `sections/community/CommunityCard.jsx`         | `7025:85246` / `:85247`  | Index grid tile. Whole card navigates; the Join ⇄ Joined shelf button is a separate control that stops propagation. Props: `community`, `onToggleJoin`.                                                                                                                                                                                                                |
| `CommunityHero`         | `sections/community/CommunityHero.jsx`         | `7025:86234` / `:87528`  | Full detail header: "Go to Community" chip, 52.6px Instrument Serif title, members, description, fanned 4-photo stack, and either the green "Join" button or the "Joined" + "Invite Friends" pair. Props: `community`, `joined`, `onToggleJoin`, `onInvite`.                                                                                                           |
| `CommunityStickyHeader` | `sections/community/CommunityStickyHeader.jsx` | `7025:87493`             | Compact header shown once the hero scrolls away. Annotation: "This appears on scroll and remains fixed". Title drops to 36px, description + photo stack dropped, tabs and actions move onto the same row. Stickiness lives on the page's wrapper, not here.                                                                                                            |
| `CommunityTabs`         | `sections/community/CommunityTabs.jsx`         | `7025:86265` / `:88146`  | Feed / About / Members. Shell sets `border-right` only (Figma's actual spec, reproduced).                                                                                                                                                                                                                                                                              |
| `GuidelinesToast`       | `sections/community/GuidelinesToast.jsx`       | `7062:54239`             | Dismissible community-guidelines banner. Present in frame `7025:86093`, absent in the otherwise identical `:86728` — i.e. the first-visit state.                                                                                                                                                                                                                       |
| `PostFilterBar`         | `sections/community/PostFilterBar.jsx`         | `7025:86283`             | Post-type chips + feed search + "Create Post" shelf button. Chips are **plural** here and singular in `CreatePostModal` — two different Figma nodes, both verbatim.                                                                                                                                                                                                    |
| `PostCard`              | `sections/community/PostCard.jsx`              | `7025:86386` / `:86431`  | One feed post in both states (comments collapsed / expanded — the same card, verified by subtree diff). Mixed-style body runs, triptych or single photo layout, grey shelf reaction buttons, overflow menu → Report. Comments/Share carry the two Figma hover annotations.                                                                                             |
| `CommentThread`         | `sections/community/CommentThread.jsx`         | `7025:86471`             | Header + composer + comment list with like/dislike/Reply, "N replies ⌄" expander and an inline reply composer. Post/Reply buttons are **not** dimmed when empty — Figma draws them full green; the empty case is guarded + `aria-disabled`.                                                                                                                            |
| `CommunityLeftRail`     | `sections/community/CommunityLeftRail.jsx`     | `7025:86317` / `:86328`  | "Community Info" + "Top Contributors" cards. Online/offline dots are two distinct Figma SVGs, not one recoloured glyph.                                                                                                                                                                                                                                                |
| `CommunityRightRail`    | `sections/community/CommunityRightRail.jsx`    | `7025:86544` / `:86565`  | "Trending Topics" (Figma's exact six-row wrap grouping preserved) + "Related Communities". Carries the Figma annotation about category-based relatedness as the card's `title`.                                                                                                                                                                                        |
| `CreatePostModal`       | `sections/community/CreatePostModal.jsx`       | `7025:89210`             | Type chips, body textarea with 0/1000 counter, dashed photo dropzone, Links + Add, Cancel / Post. Uses shared `ui/Modal.jsx` with `showClose={false}`.                                                                                                                                                                                                                 |
| `ReportPostModal`       | `sections/community/ReportPostModal.jsx`       | `7025:90562`             | Four-reason radio group ("Inappropriate" selected by default, per Figma), Cancel / Submit Report.                                                                                                                                                                                                                                                                      |
| `ShareMilestoneModal`   | `sections/community/ShareMilestoneModal.jsx`   | `7025:89865`             | "Milestone unlocked!" — trophy badge, editable message, three audience chips, "No, keep this private" / Share. The bridge from a profile milestone into the community feed.                                                                                                                                                                                            |

Data lives in `sections/community/communityData.js` and the icon asset map in `sections/community/communityIcons.js` (both plain `.js` so the `.jsx` files stay `react-refresh/only-export-components` clean).

### Why not `EngagementTopNav`? `✅ VERIFIED`

`EngagementTopNav.jsx` was read before building and deliberately not reused. It is the profile-filling header — logo, "Save & Exit", a circular help button and a user chip, with no search field and no notification cluster. Figma's community header (`7025:85392`) shares only the logo asset: it adds a 553px global search with a ⌘K badge, a streak pill, three badged icon buttons, a language switcher and an accessibility toggle. Bending `EngagementTopNav` with flags for all of that would have been worse than a sibling component. The committed `assets/engagement/GTHLogo 1.svg` **is** reused.

### Role gating `❓ NEEDS-CLARIFICATION`

All ten Figma frames are titled "Recruiter Home-Existing user", and the only role-specific surface is the sidebar (HR Lead chip, Talent Search / Job Postings / Application Pipeline nav, Active Jobs / Applicants stats, `gth.com/recruiter/…`, "Preview as talent"). The feed, hero, rails and modals are identical regardless of viewer, and Figma ships no talent or parent variant. So the routes do **not** fork by role: `CommunityShell` reads the existing app-root `CareerBuddyRoleContext` for the sidebar dataset instead. Only the `recruiter` dataset exists; other roles render it and emit `log.warn`. A talent sidebar frame is needed to finish this.

### Mock data `✅ VERIFIED`

`communityData.js` is a plain local dataset the pages seed component state from — no backend, no fake API call, matching Certs / Work / Portfolio / Goals / Pitch. Join state, comments, replies, likes, filters and newly created posts are all local `useState`. Every string is Figma's literal `characters` value, with Figma's own trailing spaces and typos reproduced and flagged inline (notably the index headline, which really does read **"Find you People"**).

---

> Recruiter V2.0 additions (home applicants table, messages panels, pipeline URL state, shell changes) are listed in [recruiter-job-prospecting.md](recruiter-job-prospecting.md).

## Recruiter dashboard home

Lives in `src/components/sections/recruiterHome/`. Route `/recruiter/home`, mounted outside `MainLayout` inside `CommunityShell` (the chrome is shared with `/community` — see the note below). Node map: [figma-node-map.md](figma-node-map.md) § "Recruiter dashboard home".

| Component                | Path                                               | Figma source      | Purpose                                                                                                                                                                                                                                               |
| ------------------------ | -------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RecruiterHomeSection`   | `sections/recruiterHome/RecruiterHomeSection.jsx`  | `7249:73913`      | Composes the four blocks inside `CommunityShell`. Content column: `flex-col`, gap 30, py 28, left pad clamped to 40px (Figma gap from rail), right pad clamped to 56px. Debug scope `RecruiterHomeSection`. No props.                                 |
| `RecruiterWelcomeHero`   | `sections/recruiterHome/RecruiterWelcomeHero.jsx`  | `7249:73914`      | Green-gradient greeting banner. h176, r16, 1.5px `neutral-light` border, `shadow-card`. Headline is the only Instrument Serif text on the screen (26/31.2, ls −0.13). Props: `onCustomize`, `className`.                                              |
| `RecruiterQuickActions`  | `sections/recruiterHome/RecruiterQuickActions.jsx` | `7249:73932`      | Four tinted shortcut cards (h88, r16, `shadow-card`, 44×44 white icon tile). Tint + icon colour per card from `recruiterHomeData.js`. Props: `onSelect`, `className`.                                                                                 |
| `RecruiterGetReadyCard`  | `sections/recruiterHome/RecruiterGetReadyCard.jsx` | `7249:73965`      | Onboarding checklist. Uses `shadow-bottom-100` (NOT `shadow-card` — Figma gives this card the flatter single-layer shadow). Row 1 is the completed state: filled green circle + strikethrough title + "Done". Props: `onItemAction`, `className`.     |
| `RecruiterUnlockCards`   | `sections/recruiterHome/RecruiterUnlockCards.jsx`  | `7249:74005`      | Three locked feature cards. Node-level `opacity-[0.92]`. Dashed outline drawn as an inline SVG `rect` with `stroke-dasharray="7 5"` — Tailwind cannot express a dash array, so this is a justified raw-SVG case. Props: `className`.                  |
| `recruiterHomeData.js`   | `sections/recruiterHome/recruiterHomeData.js`      | `7249:73913`      | Verbatim `characters` for every string, `titleCase` flags for Figma `textCase: TITLE`, derived progress percentages, and `HERO_GRADIENT`.                                                                                                             |
| `recruiterHomeIcons.jsx` | `sections/recruiterHome/recruiterHomeIcons.jsx`    | `7249:73935` etc. | Seven hand-drawn glyphs (bounding box + stroke colour/weight only, no Figma path data). Local rather than in `shared/assets.jsx` because the nearest shared equivalents (`LockIcon`, `EyeIcon`) hardcode size/fill and have 9 and 8 other call sites. |

**Navigation.** Figma ships no destination frames for any control on this screen, so only controls with a real counterpart in the app navigate: "Complete profile" → `/profile/filling/career-buddy`, "Post a job" → `/profile/filling/recruiter-buddy`, and the "Add skills" CTA → `/profile/filling/skills`. Those render as `<Link>`; "Search Talents" and "Review Pipeline" have no screens anywhere yet and stay `<button>`s that log their intent (SOP §17 — `<a>` for navigation, `<button>` for actions). The "3 min" / "10 min" row labels are static text in Figma, not buttons, and were left non-interactive. ✅ VERIFIED

**Reuse.** `SearchIcon` and `BriefcaseIcon` come from `shared/assets.jsx` (both already `className` + `currentColor`). `SearchIcon`'s 1.3 stroke on a 16 viewBox scales to ≈1.79 at 22px, matching Figma's 1.8 exactly. ✅ VERIFIED

**Chrome is shared, not duplicated.** `CommunityShell` is named for the screens that first used it but is really the recruiter dashboard shell — all ten community frames are themselves titled "Recruiter Home-Existing user". Renaming it to `DashboardShell` would touch both shipped community pages and was deliberately not done. `⚠️ ASSUMPTION` that the name should eventually change.

**Sidebar deltas vs this frame.** `7249:74069` shows three stats; `SIDEBAR_PROFILE.stats` has four (adds `80% Profile`). The frame reads `Accra, GH` where the existing data reads `Accra, Ghana`. Both left as-is — the existing component was built from the `7025:*` frames. `❓ NEEDS-CLARIFICATION`

## Recruiter dashboard chrome (`sections/dashboard/`)

Renamed 2026-10-01 from `Community*`. The shell was built from frames titled "Recruiter Home-Existing user" and is used by the community routes **and** all seven recruiter routes, so the community-specific naming was wrong. VERIFIED

| Component                 | Path                                             | Figma                      | Notes                                                                                                                                                                                                                                                                                                  |
| ------------------------- | ------------------------------------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DashboardShell`          | `sections/dashboard/DashboardShell.jsx`          | `7025:85167`, `7249:73882` | Background + top nav + rail + scrolling `<main>`. `<main>` deliberately carries NO padding so `sticky` children can be full-bleed. Props: `defaultSidebarCollapsed`, `contentClassName`, `mainClassName`. No longer reads `CareerBuddyRoleContext` - this chrome is the recruiter dashboard per Figma. |
| `DashboardTopNav`         | `sections/dashboard/DashboardTopNav.jsx`         | `7025:85392`               | Logo, search, streak, notification/message badges, profile chip.                                                                                                                                                                                                                                       |
| `DashboardSidebar`        | `sections/dashboard/DashboardSidebar.jsx`        | `7025:85256`, `7249:74821` | Expanded 339 / collapsed 126. `active` derived from `useLocation()`. Stats trimmed to 3 (see `dashboardData.js`).                                                                                                                                                                                      |
| `DashboardPageBackground` | `sections/dashboard/DashboardPageBackground.jsx` | `7025:85168-172`           | Grid + 3 ellipses via `background-attachment: fixed`, so sticky bars stay aligned with the page.                                                                                                                                                                                                       |
| `dashboardData.js`        | `sections/dashboard/dashboardData.js`            | -                          | `SIDEBAR_PROFILE`, `SIDEBAR_PUBLIC_PROFILE`, `TOP_NAV`, `NAV_SEARCH_PLACEHOLDER`.                                                                                                                                                                                                                      |

The icon registry (`community/communityIcons.js` + `community/CommunityIcon.jsx`) intentionally stayed in `community/` - 18 files import it. ASSUMPTION that it should eventually move to a neutral location.

## Recruiter dashboard screens

| Component                    | Path                                                          | Figma             | Purpose                                                                                                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RecruiterPageHeading`       | `sections/recruiterShared/RecruiterPageHeading.jsx`           | `7249:74317` etc. | Two-tone Instrument Serif page title (lead #111111 + italic accent #387440) from Figma `characterStyleOverrides`. `accent` omitted renders a single-tone title (Job Postings, Messages).                                                                                              |
| `RecruiterJobTabs`           | `sections/recruiterShared/RecruiterJobTabs.jsx`               | `7249:75085`      | Your Postings / Templates / Screening Criteria; links, active from route.                                                                                                                                                                                                             |
| `TalentSearchSection`        | `sections/talentSearch/TalentSearchSection.jsx`               | `7249:74283`      | Results screen: header, sticky filter bar, two 3-card grids split by the insight banner.                                                                                                                                                                                              |
| `TalentSearchFilterBar`      | `sections/talentSearch/TalentSearchFilterBar.jsx`             | `7249:74327`      | **Sticky** - Figma annotates "This section becomes fixed on scroll". Full-bleed with its own `DashboardPageBackground`.                                                                                                                                                               |
| `CandidateCard`              | `sections/talentSearch/CandidateCard.jsx`                     | `7249:74364`      | Avatar + match badge, progress bar, tags, Match Explanation, Top Skills, Availability, 2 CTAs.                                                                                                                                                                                        |
| `TalentPoolInsightBanner`    | `sections/talentSearch/TalentPoolInsightBanner.jsx`           | `7249:74582`      | 427px stat tile + 878px green insight panel.                                                                                                                                                                                                                                          |
| `JobTemplatesSection`        | `sections/jobTemplates/JobTemplatesSection.jsx`               | `7249:75046`      | Category pills, search, 4-col template grid + dashed blank tile.                                                                                                                                                                                                                      |
| `JobPostingsSection`         | `sections/jobPostings/JobPostingsSection.jsx`                 | `7249:75818`      | Status pills (filtering), posting cards with stat strip and overflow menu.                                                                                                                                                                                                            |
| `JobScreeningSection`        | `sections/jobScreening/JobScreeningSection.jsx`               | `7249:78066`      | Criteria list + Talent Funnel Preview + Performance/Context + Market Insights.                                                                                                                                                                                                        |
| `ApplicationPipelineSection` | `sections/applicationPipeline/ApplicationPipelineSection.jsx` | `7249:79017`      | 7-column kanban, horizontally scrollable (2056px of columns in a 1329px canvas).                                                                                                                                                                                                      |
| `RecruiterMessagesSection`   | `sections/recruiterMessages/RecruiterMessagesSection.jsx`     | `7249:83993`      | 371px conversation list + 948px thread with an inline job-proposal card. Thread content is per-conversation (`THREADS` map keyed by id, `dayGroups`), swapped on row click — only Kofi's thread is Figma-sourced, the other three are `⚠️ ASSUMPTION` (see `wiki/log.md` 2026-10-03). |

**Not yet built** - modal overlays Figma draws as separate frames over these screens: Close Post confirmation (`7249:77582`), Schedule Interview panels (`7249:79940` / `:80546` / `:81163` / `:82719` / `:83356`), Cancel Interview (`7249:81797`) and Schedule Interview (`7249:82258`) confirmations.

**Rebuilt 2026-10-01 from full-depth walks.** The five screens below were
first built from text-only dumps, which produced correct copy but inferred
layout. Every one was re-extracted node by node — see the `fix` entry in
log.md for the specific defects. Notably the Job Postings overflow menu items
had been invented; they are now the real Figma strings and the close
confirmation modal ships with them.

**Figma quirks reproduced, not corrected:** "Job Postings" has an EMPTY `characterStyleOverrides` so it renders single-tone unlike its siblings; pipeline columns are labelled "ACCEPTED" and "rejected" in inconsistent casing; several subtitles carry double spaces; Godfred Ansah match bar is drawn at 66.7% while labelled 76% (bars are driven from the label). Banner heading uses Playfair Display in Figma - not loaded in this project and used on that one node only, so it renders in `font-display` (Instrument Serif). All recorded in `figma-node-map.md`.

## Talent Wallet components (2026-10-21) `✅ VERIFIED`

`sections/talentWallet/` — 33 screens, see [talent-wallet.md](talent-wallet.md) for the full file list. `WalletFrame` (shell + `activeNav="wallet"`), `WalletHeader` + `WalletTabs`, `WalletHome`, `WalletTransactions`, `WalletDialogs` (mounts the dialogs,
toasts and `ReceiptDrawer`), `WalletPanels` (`HeroCard`, `HeroHead`, `SideCard`, `CreditMiniCard`, …), `WalletDialogParts` (`WalletModal`, `ModalHead`, `AmountField`, `QuickChips`, `OptionList`), `walletUi` (`WalletButton` 14px radius / 56px high, `StatusChip`,
`KycSticker`, `TxRow`, `HERO_CARD`, `PLAIN_CARD`). Reuses `helpUi` (`HelpModal`, `HEADING`, `FOCUS_RING`). Icons: `Wallet*Icon` in `assets.jsx`.

## Conventions

- One component per file, named export default.
- Prefix every component with a `debug(scope)` log on render/mount per [debugging-workflow.md](debugging-workflow.md).
- Co-locate component-specific styles in the same file (Tailwind classes inline). Cross-component styles live in `src/index.css`.
- For forms: use `react-hook-form` + `zod` schema. See [api.md](api.md) for related patterns.

## Responsive primitives `✅ VERIFIED` (2026-10-10)

| Component / hook                                                                         | Path                                      | Purpose                                                                                                       |
| ---------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `ClampText`                                                                              | `ui/ClampText.jsx`                        | Long copy clamps to N lines with "Read more" below lg; full text from lg. Toggle only appears when truncated. |
| `TagRow`                                                                                 | `ui/TagRow.jsx`                           | Chips/skills on one line with a round "+N" button that expands; wraps normally from lg.                       |
| `useMediaQuery` / `useIsDesktop`                                                         | `hooks/useMediaQuery.js`                  | Subscribe to a media query (DOM that differs per breakpoint).                                                 |
| `DashboardMobileTabBar`, `DashboardMoreSheet`, `DashboardSearchSheet`, `dashboardNav.js` | `sections/dashboard/`                     | Phone navigation for the recruiter dashboard (shared nav data with the desktop rail).                         |
| `StageLayout` / `StageAsideAccordion`                                                    | `sections/profileFilling/StageLayout.jsx` | Content + insight aside → stacked with a collapsible "Why this matters" row below lg.                         |

## Onboarding redesign components (2026-10-16) `✅ VERIFIED`

Details, Figma nodes and open items: [onboarding-redesign.md](onboarding-redesign.md).

| Component                                                                                                                                                                            | Path                                                                   | Figma                                                                                   | Notes                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OnboardingPanel`                                                                                                                                                                    | `src/components/shared/OnboardingPanel.jsx`                            | parent panel `2884:*`, recruiter `7991:60605`                                           | Shared responsive right panel (cards = % of panel width, overlays = % of panel, short-panel scaling, container units). Props: `bgColor`, `ellipseColor/TopRightColor/BottomLeftColor`, `variant`, `photoCards`, `overlayContent`, `centerContent`, `showWatchTutorial`, `tutorialAriaLabel`, `onWatchTutorial` + geometry props. Exports `PhotoCard`.              |
| `ParentLoginRightPanel`                                                                                                                                                              | `sections/parentLogin/ParentLoginRightPanel.jsx`                       | `2884:64826`                                                                            | Thin wrapper over `OnboardingPanel` (gold `#967014`); behaviour unchanged.                                                                                                                                                                                                                                                                                         |
| `TalentOnboardingPanel`                                                                                                                                                              | `sections/talentAuth/TalentOnboardingPanel.jsx`                        | `2165:*`                                                                                | Green wrapper over `OnboardingPanel` (amber TR + coral BL ellipses).                                                                                                                                                                                                                                                                                               |
| `TalentPanelParts` (`PanelStage`, `StageCard`, chips, `StageWatchTutorial`)                                                                                                          | `sections/talentAuth/TalentPanelParts.jsx`                             | `8027:203076`, `204534`, `202190`                                                       | Aspect-locked letter-boxed stage (739x916 / 739x976) used by Welcome/DOB/Personal panels.                                                                                                                                                                                                                                                                          |
| `TalentContactPanelContent`, `TalentLoginPanelContent`, `TalentWelcomePanelContent`, `TalentDobPanelContent`, `TalentPersonalInfoPanelContent`                                       | `sections/talentAuth/`                                                 | `8027:206158`, `214198`, `202190`, `203076`, `204534`                                   | Rewritten in the parent-panel style; Figma photos.                                                                                                                                                                                                                                                                                                                 |
| `RoleTutorialModal` (+ `roleTutorials.js`)                                                                                                                                           | `shared/RoleTutorialModal.jsx`                                         | `8027:207819`, `208116`; parents `2951:85862`, `2951:88966`, `2952:94350`               | ✅ VERIFIED. The ONE sign-up tutorial dialog: video view + N-step walkthrough, content per role from `roleTutorials.js` (talent, parent, recruiter, institution, roleSelect, agency). Props `role, isOpen, onClose, initialView`. Got It / play circle → step 1; last step button 'Done' closes. `LoginTutorialModal` and `ParentTutorialModal` are thin wrappers. |
| `LoginTutorialModal`                                                                                                                                                                 | `sections/talentAuth/LoginTutorialModal.jsx`                           | `8027:207819`, `208116`                                                                 | Video view + 4-step walkthrough; dialog semantics, focus trap, Esc, arrows. Props `isOpen,onClose,initialView`.                                                                                                                                                                                                                                                    |
| `OnboardingDonePage`                                                                                                                                                                 | `pages/onboarding/OnboardingDonePage.jsx`                              | `8027:213532`, `213887`                                                                 | Talent success page, `/onboarding/talent/done`.                                                                                                                                                                                                                                                                                                                    |
| `ScrollChevronRow`                                                                                                                                                                   | `components/ui/ScrollChevronRow.jsx`                                   | -                                                                                       | Hidden scrollbar + chevrons only when overflow in that direction. Props `as, wrapperClassName, className, scrollStep, focusSelector, focusKey, edgeFrom, edgeBg`. Used by the 3 breadcrumbs.                                                                                                                                                                       |
| `Card` (`headlineVariant`)                                                                                                                                                           | `components/ui/Card.jsx`                                               | `8027:200660`, `7374:3747`                                                              | `'heading'` = Bricolage 600 21/26.25 (GetStarted, RecruiterType); default unchanged.                                                                                                                                                                                                                                                                               |
| `RecruiterOnboardingShell`                                                                                                                                                           | `sections/recruiterOnboarding/RecruiterOnboardingShell.jsx`            | R01-R09                                                                                 | Header + scrolling left column + panel. Props `routeKey, panel, hideHeader`.                                                                                                                                                                                                                                                                                       |
| `RecruiterOnboardingPanel`                                                                                                                                                           | `sections/recruiterOnboarding/RecruiterOnboardingPanel.jsx`            | `7991:60605`                                                                            | Variants `profile/affiliation/orgCreated/paystack`, optional `copy`.                                                                                                                                                                                                                                                                                               |
| `SplitPageLayout` / `SplitPanel`                                                                                                                                                     | `src/components/shared/SplitPageLayout.jsx`, `SplitPanel.jsx`          | `8589:82`, `8596:82`, `8640:415409`                                                     | School, agency, staff sign-in: fixed screen-high page, only the form scrolls; the panel picture scales as one stage. Sizes go through `splitPx()`.                                                                                                                                                                                                                 |
| `RecruiterOnboardingProvider` / `useRecruiterOnboarding`                                                                                                                             | `providers/`, `hooks/`                                                 | -                                                                                       | Mock state `{ data, setSection, reset }`.                                                                                                                                                                                                                                                                                                                          |
| Recruiter step components                                                                                                                                                            | `sections/recruiterOnboarding/{profile,organisation,billing,closing}/` | R01-R09                                                                                 | See node tables in `onboarding-redesign.md`; API seams in `profileApi.js`, `organisationData.js`, `paymentApi.js`.                                                                                                                                                                                                                                                 |
| `LegalModalShell` + Terms / Privacy / DataProcessingConsent / TermsAccepted modals                                                                                                   | `src/components/shared/*Modal.jsx`                                     | `8027:211051`, `211501`, `211943`, `213119`                                             | Restyled to Figma (Bricolage title, banner, callouts, focus trap). New prop `bannerIcon` (`'shield'`/`'doc'`) and callout variants `blueSoft`/`green`. Used by the talent Review page; institution Activate has its own `LegalDocModal`.                                                                                                                           |
| `NotificationPopover` / `NotificationRow` / `NotificationsScreen` / `HelpPopover` / `NotifButton`                                                                                    | `src/components/sections/notifications/*.jsx`                          | `7466:5683…`, `7471:55872`, `8376:10399`                                                | Talent notifications (pop-up, full screen, help overlay, compact action pill). See `wiki/talent-notifications.md`.                                                                                                                                                                                                                                                 |
| `TalentRailCollapsed`                                                                                                                                                                | `src/components/sections/talentHome/TalentRailCollapsed.jsx`           | `7471:54993`                                                                            | 126px collapsed talent rail with » toggle; used when `TalentDashboardShell` gets `rail="collapsed"`.                                                                                                                                                                                                                                                               |
| `PublicProfileView` / `ProfilePreviewBanner` / `ManageVisibilityDrawer`                                                                                                              | `src/components/sections/talentProfile/*.jsx`                          | `7573:602`, `7584:1691`, `7584:2347`, `7584:3137`                                       | Recruiter / public-link profile previews (inside the talent shell), the "Who sees what" drawer. `ProfileHeader` takes `mode` (owner/recruiter/public). See `wiki/talent-profile.md`.                                                                                                                                                                               |
| `ProfileA11yPopover` / `ProfileA11yPills` / `useProfileA11y`                                                                                                                         | `src/components/sections/talentProfile/`                               | `8343:520316`, `7590:3379`                                                              | Profile accessibility settings popover (`?ax=panel`), the "what is on" pills, stored prefs `gth:profile-a11y`. Modes are CSS in `src/styles/profileA11y.css` keyed to `data-profile-*` on the page wrapper.                                                                                                                                                        |
| `ProfileReadAloud`, `ProfilePitchAccessibility`, `ProfileImageDescriptions` + `ProfileAltTextModal`, `ProfileFocusOrderOverlay`, `ProfileLandmarksOverlay`, `ProfileShareModalNotes` | `src/components/sections/talentProfile/`                               | AX-04..AX-08 (`7591:2279` …)                                                            | Accessibility feature + annotation frames; routed by `ProfileAccessibilityPanel` / the tab bodies.                                                                                                                                                                                                                                                                 |
| `TalentJobsPage` / `JobsScreen` / `JobsChrome` / `JobCards`                                                                                                                          | `src/pages/talentJobs/`, `src/components/sections/talentJobs/`         | `7503:104`, `7559:6406`, `7512:1575`, `7512:2376`, `7509:991`, `7507:1216`, `7510:2357` | Job Postings list screens (matched cards/list, browse, saved, applied, empty, loading). See `wiki/talent-jobs.md`.                                                                                                                                                                                                                                                 |

## Parent notifications (canvas 09, 2026-10-28) — see [parent-notifications.md](parent-notifications.md)

| Component                                                                                                 | Path / props                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NotificationsPanel`                                                                                      | `src/components/sections/parent/notifications/` — bell pop-up PN-01 (`onClose`; `both` added by parent-spaces). Rendered by `ParentFrame` for `?notif=open`. Non-modal dialog, Esc / outside click close |
| `NotificationsPage` / `NotificationRow`                                                                   | same folder — PN-04 body (`UnderlineTabs`, two cards, "Where you get these"); row = icon tile + title/sub + `StatusPill` chip, a `Link` when `to` is set                                                 |
| `MilestoneShared` / `AbenaJoinedNotice`                                                                   | same folder — PN-03 / PN-03b (radio-group reactions + `ParentToast`) and PN-05b (`DialogCard` 640)                                                                                                       |
| `ui/StatusPill` — new tone `ink`                                                                          | "Needs you" chip (Figma `10043:1757`); other tones unchanged                                                                                                                                             |
| `ParentTopBar` — new props `onBell`, `bellOpen`; icon buttons now spread extra props (`data-*`, `aria-*`) | defaults unchanged                                                                                                                                                                                       |

## Talent Games v2 (`components/sections/talentSkillsLab/gamesV2/`) `✅ VERIFIED` (2026-11-01)

| Component                              | Role                                                           | Notes                                                                                                                                                                                                      |
| -------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GameV2Shell`                          | Page frame of every Games v2 game / result                     | Reuses `LabTopBar` / `LabHeaderBar` / `LabProgressStrip`; props `name`, `subtitleLead`, `subtitle`, `sticker`, `progress`, `footer`, `timeUp`, `overlay`; mounts quit / time's up / offline from `?modal=` |
| `GameV2Footer`                         | 88px footer: note · link · secondary · primary                 | `link.size: 'lg'` = 15px                                                                                                                                                                                   |
| `GameV2Dialogs`                        | `GameV2QuitDialog`, `GameV2TimeUpCard`, `GameV2OfflineBanner`  | GV-06 / 07 / 08                                                                                                                                                                                            |
| `GameV2Result`                         | Result card for all 13 games                                   | `finish({ score, skills, summary, verifies })`; GV-11 under 18, GV-12 play style                                                                                                                           |
| `useGameClock`                         | Shared countdown / count-up, pausable, seedable                |                                                                                                                                                                                                            |
| `GamesV2Section` / `GameV2DialogLayer` | New "Skill games" block and details / resume / expired dialogs | data: `gamesV2Data.js`                                                                                                                                                                                     |

Details and URLs: [talent-games-v2.md](talent-games-v2.md).

## Platform Admin 7.8 (Site copy) components

Under `src/components/sections/admin/siteCopy/`: `browse/` (SiteCopyChip, PageGroup, SectionRow), `editor/`, `publish/` (PublishToast, dialogs), `preview/`, `history/`, `names/`, `sync/` (SyncChip, SyncPagesTree), `media/`, `fields/` (ImageField, VideoField), `roles/`. Pattern used to keep one-line buttons responsive: secondary text rendered as generated content (`data-x` + `after:content-[attr(data-x)]`) with an `aria-label`. See [admin.md](admin.md).

## Recruiter Messages (V2.0)

Under `src/components/sections/recruiterMessages/`: `MessagesInboxPanel`, `MessagesThreadPanel`, `ThreadOptionsMenu` (plain + iconed variant), `JobProposalCard` (light recruiter / dark talent), `RecruiterMessagesTalentShell` (talent shell for `?view=talent`), `useRecruiterMessagesUrlState.js` (URL keys + frame table), `recruiterMessagesIcons.jsx`. `RecruiterPageHeading` gained `titleStyle="sans"` (Bricolage 600). `✅ VERIFIED` 2026-11-04.

## Recruiter dashboard (2026-11-04)

New shared primitives in `src/components/ui/` (all Figma-drawn in `OHG2xsfCCskT8xEn356njv`, copy and icons from the frames; details in [recruiter-dashboard.md](recruiter-dashboard.md)):

| Component       | Path                   | Figma                                    | Purpose                                                                                                                                                                                                                                                       |
| --------------- | ---------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Chip`          | `ui/Chip.jsx`          | `8158:2202`, `Chip · …` in `10049:58645` | 26px status pill (`tone`: mint / success / danger / amber / neutral / outline-success / outline-amber / outline-danger, optional 12px `icon`) and the 32px white `variant="action"` pill (quick actions). `as` makes it a button or link.                     |
| `WidgetCard`    | `ui/WidgetCard.jsx`    | `Widget · …` (`10049:58724` …)           | Dashboard widget shell: white card, 30px mint icon tile, 16/600 title (+ `titleChip`), subtitle, right-hand `controls`; `radius` 24 / 16, `gap` 16 / 14.                                                                                                      |
| `FilterSelect`  | `ui/FilterSelect.jsx`  | `8158:2218`, `10049:58737`               | 36px filter dropdown with an optional leading glyph and a menu (group label, rows with icon / description / tag, check on the selected one, `{ kind: 'label' }` headings). Controlled (`open` / `onOpenChange`, used to put the open menu in the URL) or not. |
| `Callout`       | `ui/Callout.jsx`       | `8232:9405`, `10064:37726`               | Full-width context banner (tone warning / danger / success), 40px icon tile, title, body, trailing action.                                                                                                                                                    |
| `BannerToast`   | `ui/BannerToast.jsx`   | `10057:64881` / `10068:41181`            | Light two-line toast with optional action and close; a variant of `StatusToast` (portal, live region, timer). Not the scrim-and-queue `ui/Toast`.                                                                                                             |
| `InlineState`   | `ui/InlineState.jsx`   | `10084:84047`, `10084:85289`             | Dashed, tinted empty / error / blocked box that replaces a widget body: 56px tile + glyph, title, message, actions (tone mint / danger).                                                                                                                      |
| `SkeletonBlock` | `ui/SkeletonBlock.jsx` | `10050:61097`, `10194:87990`             | Pulsing loading placeholder (stops under reduced motion).                                                                                                                                                                                                     |

Add-only changes to existing components (defaults unchanged): `form/Textarea` got `counterSuffix` and `counterErrorTone`; `dashboard/DashboardShell` got `orgSlot`, `panels`, `renderSidebar`; `dashboard/DashboardTopNav` got `orgSlot` and `panels` (notifications / language pop-ups, shared `TalentA11yMenu` for the accessibility button).

Section components under `src/components/sections/recruiterDashboard/`: `RecruiterDashboardSection` (page), `useRecruiterDashboardState` (URL state), `recruiterDashboardData.js` / `recruiterDashboardIcons.js`, widgets (`DashHero`, `ActiveJobsWidget`, `VerificationWidget`, `PipelineWidget`, `FeedbackWidget`, `TalentsWidget`, `SkillsWidget`, `OrgLinkCard`), `OrgSwitcher`, `WorkspaceSidebar`, `DashboardSkeleton`, dialogs (`JobDialogs`, `TalentDialogs`, `UploadDialog`, `StageDrawer`, `FeedbackParts`) and `TopBarPanels`. Assets: `src/assets/recruiter-dashboard/` (purpose-named, e.g. `clock-urgent.svg`, `org-logo-hubtel.png`).

| Component | File | Figma | Notes |
| `IconTileDialog` | `ui/IconTileDialog.jsx` | `10102:42398`, `10102:44650` | Recruiter form / confirm dialog: 44px icon tile, Bricolage 24/600 title, body, round close, children, footer slot, `widthClassName`; on `ui/Modal` (added opt-in `initialFocus="dialog"`). `form/Textarea` got add-only `counterInside`. |

Candidate profile (`/recruiter/talent-search/:candidateId`, TS-11 … TS-19) lives in `src/components/sections/talentCandidateProfile/` (section, header, body, match panel, menus, dialogs, URL-state hook, icons, mock data).

Talent Search list (`/recruiter/talent-search`, TS-01 … TS-10), added 2026-11-06:

| Component | File | Figma | Notes |
| `MenuPanel` (+ `MenuGroupLabel`, `MenuRow`, `MenuDivider`) | `ui/MenuPanel.jsx` | `10102:36674`, `37457`, `38243`, `39005`, `39790` | White r16 popover card with 12/600 group labels and 14px option rows (selected = mint wash + check, `checked` = check only, `muted`). Positioning and dismissal are the caller's. ✅ VERIFIED 2026-11-06 |
| `TogglePill` | `ui/TogglePill.jsx` | `10102:40554` | Multi-select pill (selected = #ebf1ec, 1.5px green border, 2px shelf). `aria-pressed`. ✅ VERIFIED 2026-11-06 |
| `useDismissableLayer` | `hooks/useDismissableLayer.js` | n/a | Escape / outside press closes a popover. |
| Talent search menus, suggestions, More filters, states | `sections/talentSearch/TalentSearch{Menus,Suggestions,MoreFilters,States,FilterBar}.jsx`, `useTalentSearchState.js` | TS-02 … TS-10 | URL-driven; see the header of `TalentSearchSection.jsx`. |

## Recruiter job flows components (2026-11-06)

No new `ui/` primitives. Form-local family in `src/components/sections/recruiterJobs/`: `jobFormControls.jsx` (`Field`, `TextBox`, `Select` with controlled `open`, `SetupPills`, `CheckRow`, `SkillPill`, `AreaBox`; 44px, unlike `ui/form/*` at 51px), `JobFormFields` (five section cards shared by create / template / edit), `jobFlowDialogs.jsx` (`CenterDialog` on `ui/Modal`, `SaveTemplateDialog` on `ui/IconTileDialog`), `jobButtons.jsx` (`JobButton`), `jobFlowParts.jsx` (`PageFrame`, `BackCrumb`, `FlowBanner`). Toasts reuse `ui/BannerToast`. ⚠️ ASSUMPTION: candidates to promote to `ui/` once a second flow needs them: `Select`/`CheckRow`. Gotcha: `ui/Modal`'s box has `sm:pb-0`, so dialog bottom padding needs `sm:!pb-[…]`. See [recruiter-job-postings.md](recruiter-job-postings.md).

## Community variants (2026-11-06)

`talentCommunity/communityVariant.js` (`useCommunityVariant`, `communityHref`), `communityContent.js`, `create/useCreateCommunityCopy.js`, `circle/useCircleVariantData.js`, `ClubsSwitchRow`, `circle/Network*` cards, `CirclePersonLink`. Components read copy/links from the hook, never branch on the audience. See [recruiter-community.md](recruiter-community.md).

## Application Pipeline actions (2026-11-07)

`ui/CenteredIconDialog.jsx` (centred 56px icon tile, Bricolage 28 title, centred body, left-aligned children, centred footer; sibling of `IconTileDialog`; Figma PL-07 / PL-12 / PL-13); `ui/IconTileDialog` got add-only `iconTileClassName` (red tile for "Not progressing"). Section code in `sections/applicationPipeline/actions/`: `PipelineActionLayer` (URL-driven drawer / dialogs / toasts), `CandidateDrawer`, `ActionDialogs` (bulk move, Not progressing, offer accepted / declined), `OfferInterviewDialogs` (extend offer, interview feedback), `PipelineToast` (`ui/BannerToast` + the 3 % page tint), `ActionFormParts` (`HintCheckbox`, `RadioOptionRow`), `actionIcons.jsx` (Figma `Icon/*` exports), `pipelineActionData.js`, `pipelineActionScenarios.js`. URL keys are listed in the header of `PipelineActionLayer.jsx`.

## Recruiter inbox components (2026-11-07)

No new `ui/` primitives. `recruiterMessages/`: `RecruiterInboxSection`, `RecruiterInboxList`, `RecruiterThreadView`, `recruiterInboxParts.jsx` (`Avatar`, `StageChip`, `EmptyTile`). `ui/BannerToast` for toasts; `ThreadOptionsMenu` reused. See [recruiter-messages-inbox.md](recruiter-messages-inbox.md).

## Application Pipeline board components (2026-11-07)

No new `ui/` primitives (`Button` primary / tertiary reused). `sections/applicationPipeline/`: `PipelineBoard`, `PipelineCandidateCard`, `PipelineCardMenu` (265px r18 popover, not `MenuPanel`: different radius, dividers and two-line rows), `PipelineMeetingCard` (shared with the legacy board; `secondaryFirst`), `pipelineStageIcons.jsx`. `recruiterDashboard/WorkspaceSidebar` prop `showSettings`. See [recruiter-application-pipeline.md](recruiter-application-pipeline.md).

## Recruiter Settings & Help (2026-11-07)

`ui/RecruiterSettingsCard` (card / row / link), `recruiter` props on `SettingsBUi` (`GroupCard`, `SettingRow`, `SettingsToggle`), `SettingsLayout` `heading` / `subheading` / item `Icon`, `WorkspaceSidebar settingsActive`, `DashboardTopNav panels` help / profile slots, `help/useRecruiterHelpPanels`, `data` / `copy` props on the talent help components, `recruiterSettings/settingsNavIcons`. See [recruiter-settings.md](recruiter-settings.md).

## School upload and sign-up parts (2026-12-24)

- `InstitutionUploadProblems` (`sections/institution/roster/`): "What to fix" box, problems by type. Props `fixes`, `columns`. Logic in `problemGroups.js`.
- `InstitutionDownloadLink` (same folder): the green download link button of the upload dialog's footer. Props `onClick`, `children`.
- Step 04 of the school sign-up reuses the shared `Checkbox` for its three consent boxes.
- Deleted with the first institution flow: `sections/institutionOnboarding/` (18 files), `InstitutionOnboardingLayout`, `InstitutionOnboardingBreadcrumb`, icons `LocationIcon` and `MapPinIconTwo`.
