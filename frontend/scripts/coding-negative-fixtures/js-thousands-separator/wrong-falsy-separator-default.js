// Wrong: defaults with separator || ',', which turns '' into a comma and lets null and 0 through as a comma.
// Fails: uses a comma for an undefined separator and nothing for an empty one
// Fails: throws a TypeError when the separator is not a string, even when there is nothing to group
export default function formatThousands(value, separator) {
  const sep = separator || ',';
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof sep !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) groups.unshift(integer.slice(Math.max(0, end - 3), end));
  return sign + groups.join(sep) + fraction;
}
