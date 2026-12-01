// Wrong: checks the separator only when there are groups to join, so formatThousands(12, null) and formatThousands(NaN, 0) do not throw.
// Fails: throws a TypeError when the separator is not a string, even when there is nothing to group
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') {
    throw new TypeError('formatThousands: value must be a number');
  }
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  if (integer.length <= 3) return text;
  if (typeof separator !== 'string') {
    throw new TypeError('formatThousands: separator must be a string');
  }
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) {
    groups.unshift(integer.slice(Math.max(0, end - 3), end));
  }
  return sign + groups.join(separator) + fraction;
}
