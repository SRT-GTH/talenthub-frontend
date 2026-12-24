// Digits typed one after another ("10052012", the phone keypad): shape them as DD-MM-YYYY while typing,
// including after our own dashes appear. Anything with other separators ("1/5/2012", "1-5-2012") is left as typed.
export const shapeDob = (raw) => {
  if (!/^(\d*|\d{2}-\d*|\d{2}-\d{2}-\d*)$/.test(raw)) return raw;
  const d = raw.replace(/-/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}-${d.slice(2)}`;
  return `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`;
};
