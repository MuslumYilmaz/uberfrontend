// Wrong: skips commas wherever they are in the whole dollars, so '$12,34' is read as 1234 dollars instead of being refused.
// Fails: rejects commas that do not split the whole dollars into groups of three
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
  for (; i < text.length && text[i] !== '.'; i += 1) {
    if (text[i] === ',') continue;
    const d = digitValue(text[i]);
    if (d === -1) throw bad();
    dollars = dollars * 10 + d;
    digits += 1;
  }
  if (digits === 0) throw bad();
  let cents = 0;
  if (i < text.length) {
    let count = 0;
    for (i += 1; i < text.length; i += 1) {
      if (text[i] === ',') continue;
      const d = digitValue(text[i]);
      if (d === -1) throw bad();
      cents += count === 0 ? d * 10 : d;
      count += 1;
    }
    if (count < 1 || count > 2) throw bad();
  }
  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('too large');
  return negative && total !== 0 ? -total : total;
}
