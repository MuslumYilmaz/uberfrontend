// Wrong: expects a dollar sign after a minus, so '-5' and '-12.50' are refused although the dollar sign is optional.
// Fails: accepts an amount with or without the dollar sign
const DIGITS = '0123456789';

function digitValue(ch) {
  for (let digit = 0; digit < 10; digit += 1) {
    if (ch === DIGITS[digit]) return digit;
  }
  return -1;
}

export default function currencyToCents(text) {
  if (typeof text !== 'string') {
    throw new TypeError('currencyToCents: text must be a string');
  }
  const malformed = () => new SyntaxError(`currencyToCents: not a dollar amount: "${text}"`);
  let i = 0;
  const negative = text[i] === '-';
  if (negative) {
    i += 1;
    if (text[i] !== '$') throw malformed();
  }
  if (text[i] === '$') i += 1;

  let dollars = 0;
  let digits = 0;
  let groups = 0;
  let groupSize = 0;
  for (; i < text.length && text[i] !== '.'; i += 1) {
    if (text[i] === ',') {
      if (groupSize === 0 || groupSize > 3 || (groups > 0 && groupSize !== 3)) throw malformed();
      groups += 1;
      groupSize = 0;
      continue;
    }
    const digit = digitValue(text[i]);
    if (digit === -1) throw malformed();
    dollars = dollars * 10 + digit;
    digits += 1;
    groupSize += 1;
  }
  if (digits === 0 || (groups > 0 && groupSize !== 3)) throw malformed();

  let cents = 0;
  if (i < text.length) {
    const tens = digitValue(text[i + 1]);
    const ones = i + 2 < text.length ? digitValue(text[i + 2]) : 0;
    if (tens === -1 || ones === -1 || i + 3 < text.length) throw malformed();
    cents = tens * 10 + ones;
  }

  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('currencyToCents: the amount is past Number.MAX_SAFE_INTEGER cents');
  }
  return negative && total !== 0 ? -total : total;
}
