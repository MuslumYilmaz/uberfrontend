// Right: splits the text into parts with split, then groups the integer digits recursively, three at a time from the right.
const group = (digits, separator) =>
  digits.length <= 3 ? digits : `${group(digits.slice(0, -3), separator)}${separator}${digits.slice(-3)}`;

export default function formatThousands(value, separator) {
  if (separator === undefined) separator = ',';
  if (typeof value !== 'number' || typeof separator !== 'string') {
    throw new TypeError('formatThousands expects a number and an optional string separator');
  }
  const text = String(value);
  if (/[^\d.-]/.test(text)) return text;
  const [whole, fraction] = text.split('.');
  const sign = whole.startsWith('-') ? '-' : '';
  return sign + group(whole.slice(sign.length), separator) + (fraction === undefined ? '' : `.${fraction}`);
}
