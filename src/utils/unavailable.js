/*
 * A drawn control that cannot work yet keeps its look, says why (title) and does nothing. It stays focusable,
 * so it is `aria-disabled`, never `disabled`. Spread the props LAST so they win over the control's own onClick.
 * The `!` classes beat the control's own cursor and press movement.
 */
export const UNAVAILABLE_CLASS =
  '!cursor-not-allowed active:!translate-x-0 active:!translate-y-0 hover:!translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';

export const unavailableProps = (reason) =>
  reason ? { 'aria-disabled': true, title: reason, onClick: undefined } : {};
