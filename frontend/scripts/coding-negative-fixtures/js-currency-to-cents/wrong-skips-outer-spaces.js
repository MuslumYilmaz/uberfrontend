// Wrong: skips spaces before and after the amount to be forgiving, so ' $1' and '$1 ' are accepted instead of refused.
// Fails: rejects spaces, a plus sign, a misplaced sign and any other character
const DIGITS = '0123456789';
const digitValue = (ch) => {
  for (let d = 0; d < 10; d += 1) if (ch === DIGITS[d]) return d;
  return -1;
};

export default function currencyToCents(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const bad = () => new SyntaxError('not a dollar amount');
  let i = 0;
  let end = text.length;
  while (i < end && text[i] === ' ') i += 1;
  while (end > i && text[end - 1] === ' ') end -= 1;
  const negative = text[i] === '-';
  if (negative) i += 1;
  if (text[i] === '$') i += 1;
  let dollars = 0;
  let digits = 0;
  let groups = 0;
  let size = 0;
  for (; i < end && text[i] !== '.'; i += 1) {
    if (text[i] === ',') {
      if (size === 0 || size > 3 || (groups > 0 && size !== 3)) throw bad();
      groups += 1;
      size = 0;
      continue;
    }
    const d = digitValue(text[i]);
    if (d === -1) throw bad();
    dollars = dollars * 10 + d;
    digits += 1;
    size += 1;
  }
  if (digits === 0 || (groups > 0 && size !== 3)) throw bad();
  let cents = 0;
  if (i < end) {
    const tens = i + 1 < end ? digitValue(text[i + 1]) : -1;
    const ones = i + 2 < end ? digitValue(text[i + 2]) : 0;
    if (tens === -1 || ones === -1 || i + 3 < end) throw bad();
    cents = tens * 10 + ones;
  }
  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('too large');
  return negative && total !== 0 ? -total : total;
}
