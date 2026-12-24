const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
// "04-03-1980" -> "4 March 1980"
export const readableDob = (raw) => {
  const [d, m, y] = String(raw || '').split('-');
  const month = MONTHS[Number(m) - 1];
  return month && y ? `${Number(d)} ${month} ${y}` : raw || '—';
};
// "0241234567" -> "+233 24 ••• ••• •67" (same masking as the sample)
export const maskedPhone = (raw) => {
  const digits = String(raw || '')
    .replace(/\D/g, '')
    .replace(/^233/, '')
    .replace(/^0/, '');
  if (digits.length < 4) return raw || '—';
  return `+233 ${digits.slice(0, 2)} ••• ••• •${digits.slice(-2)}`;
};
