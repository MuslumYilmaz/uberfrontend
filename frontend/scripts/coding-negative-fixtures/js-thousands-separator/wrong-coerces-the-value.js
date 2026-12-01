// Wrong: converts the argument with Number(), so '1234', 1234n, null and a Number object are formatted instead of refused.
// Fails: throws a TypeError when the value is not a number
export default function formatThousands(input, separator = ',') {
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const value = Number(input);
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) groups.unshift(integer.slice(Math.max(0, end - 3), end));
  return sign + groups.join(separator) + fraction;
}
