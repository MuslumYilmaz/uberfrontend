// Wrong: uses only the first character of the separator, so ', ' and '--' are cut to one character.
// Fails: puts a separator of several characters between the groups as it is
// Fails: uses a separator such as $& or $1 as plain text
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') {
    throw new TypeError('formatThousands: value must be a number');
  }
  if (typeof separator !== 'string') {
    throw new TypeError('formatThousands: separator must be a string');
  }
  const sep = separator.charAt(0);
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) {
    groups.unshift(integer.slice(Math.max(0, end - 3), end));
  }
  return sign + groups.join(sep) + fraction;
}
