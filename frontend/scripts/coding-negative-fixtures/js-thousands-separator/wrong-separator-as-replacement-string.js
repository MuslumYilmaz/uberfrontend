// Wrong: passes the separator to replace() as a replacement string, which reads $& as the matched text instead of inserting it as it is.
// Fails: uses a separator such as $& or $1 as plain text
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') {
    throw new TypeError('formatThousands: value must be a number');
  }
  if (typeof separator !== 'string') {
    throw new TypeError('formatThousands: separator must be a string');
  }
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  const grouped = integer.replace(/\B(?=(?:\d{3})+$)/g, separator);
  return sign + grouped + fraction;
}
