// Wrong: reads any number of cent digits and keeps the first two, so '$1.234' becomes 123 instead of being refused.
// Fails: rejects a dot with no digit after it and three or more cent digits
const DIGITS = '0123456789';
const digitValue = (ch) => {
  for (let d = 0; d < 10; d += 1) if (ch === DIGITS[d]) return d;
  return -1;
};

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
    digits += 1;
    size += 1;
  }
  if (digits === 0 || (groups > 0 && size !== 3)) throw bad();
  let cents = 0;
  if (i < text.length) {
    let count = 0;
    for (i += 1; i < text.length; i += 1) {
      const d = digitValue(text[i]);
      if (d === -1) throw bad();
      if (count === 0) cents += d * 10;
      else if (count === 1) cents += d;
      count += 1;
    }
    if (count === 0) throw bad();
  }
  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('too large');
  return negative && total !== 0 ? -total : total;
}
