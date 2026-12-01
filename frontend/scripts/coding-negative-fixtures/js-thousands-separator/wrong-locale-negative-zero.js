// Wrong: groups the integer part with toLocaleString, which the page leaves out, and which writes -0 as '-0'.
// Fails: writes both 0 and -0 as 0
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const dot = text.indexOf('.');
  const fraction = dot === -1 ? '' : text.slice(dot);
  const grouped = Math.trunc(value).toLocaleString('en-US').split(',').join(separator);
  // Math.trunc(-0.5) is -0, which the locale writes with its sign.
  return (value < 0 && grouped[0] !== '-' ? '-' : '') + grouped + fraction;
}
