// Right: finds the dot first, checks the cents, then walks the whole dollars knowing that with commas every fourth character from the right is a comma.
const DIGIT_VALUES = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };
const valueOf = (ch) => (ch !== undefined && ch.length === 1 && DIGIT_VALUES[ch] !== undefined ? DIGIT_VALUES[ch] : -1);

export default function currencyToCents(text) {
  if (typeof text !== 'string') throw new TypeError('currencyToCents: text must be a string');
  const bad = () => new SyntaxError('currencyToCents: malformed amount');
  let start = 0;
  const negative = text[start] === '-';
  if (negative) start += 1;
  if (text[start] === '$') start += 1;
  let dot = start;
  while (dot < text.length && text[dot] !== '.') dot += 1;

  let cents = 0;
  if (dot < text.length) {
    const count = text.length - dot - 1;
    if (count < 1 || count > 2) throw bad();
    const tens = valueOf(text[dot + 1]);
    const ones = count === 2 ? valueOf(text[dot + 2]) : 0;
    if (tens < 0 || ones < 0) throw bad();
    cents = tens * 10 + ones;
  }

  if (dot === start || text[start] === ',') throw bad();
  let hasComma = false;
  for (let i = start; i < dot; i += 1) if (text[i] === ',') hasComma = true;
  let dollars = 0;
  for (let i = start; i < dot; i += 1) {
    const fromRight = dot - i; // 1 for the last digit of the whole dollars
    const commaBelongsHere = hasComma && fromRight % 4 === 0;
    if (commaBelongsHere !== (text[i] === ',')) throw bad();
    if (commaBelongsHere) continue;
    const digit = valueOf(text[i]);
    if (digit < 0) throw bad();
    dollars = dollars * 10 + digit;
  }

  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('currencyToCents: amount out of range');
  return negative && total !== 0 ? -total : total;
}
