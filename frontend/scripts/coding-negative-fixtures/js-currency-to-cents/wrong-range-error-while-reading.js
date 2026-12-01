// Wrong: throws the RangeError as soon as the running total passes the limit, so a long string with a typo after its digits gets a RangeError instead of a SyntaxError.
// Fails: throws a SyntaxError for a malformed amount even when it is also too large
const DIGITS = '0123456789';
const digitValue = (ch) => {
  for (let d = 0; d < 10; d += 1) if (ch === DIGITS[d]) return d;
  return -1;
};
const tooLarge = () => new RangeError('too large');

export default function currencyToCents(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const bad = () => new SyntaxError('not a dollar amount');
  let i = 0;
  const negative = text[i] === '-';
  if (negative) i += 1;
  if (text[i] === '$') i += 1;
  let dollars = 0;
  let digits = 0;
  let groups = 0;
  let size = 0;
  for (; i < text.length && text[i] !== '.'; i += 1) {
    if (text[i] === ',') {
      if (size === 0 || size > 3 || (groups > 0 && size !== 3)) throw bad();
      groups += 1;
      size = 0;
      continue;
    }
    const d = digitValue(text[i]);
    if (d === -1) throw bad();
    dollars = dollars * 10 + d;
    if (dollars * 100 > Number.MAX_SAFE_INTEGER) throw tooLarge();
    digits += 1;
    size += 1;
  }
  if (digits === 0 || (groups > 0 && size !== 3)) throw bad();
  let cents = 0;
  if (i < text.length) {
    const tens = digitValue(text[i + 1]);
    const ones = i + 2 < text.length ? digitValue(text[i + 2]) : 0;
    if (tens === -1 || ones === -1 || i + 3 < text.length) throw bad();
    cents = tens * 10 + ones;
  }
  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw tooLarge();
  return negative && total !== 0 ? -total : total;
}
