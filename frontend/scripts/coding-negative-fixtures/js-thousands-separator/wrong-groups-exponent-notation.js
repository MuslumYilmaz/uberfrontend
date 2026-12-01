// Wrong: handles NaN and Infinity but not exponent notation, so 1e21 becomes '1e,+21'.
// Fails: returns values written in exponent notation unchanged
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value)) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) groups.unshift(integer.slice(Math.max(0, end - 3), end));
  return sign + groups.join(separator) + fraction;
}
