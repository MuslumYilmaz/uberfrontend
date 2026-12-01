// Wrong: checks the format with a regular expression, then multiplies a parsed float by 100 and rounds; above about 35 trillion dollars that loses a cent.
// Fails: keeps every cent exact up to Number.MAX_SAFE_INTEGER
const FORMAT = /^(-?)\$?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/;

export default function currencyToCents(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const match = FORMAT.exec(text);
  if (!match) throw new SyntaxError('not a dollar amount');
  const [, minus, whole, cents = ''] = match;
  const total = Math.round(parseFloat(`${whole.split(',').join('')}.${cents || '0'}`) * 100);
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('too large');
  return minus && total !== 0 ? -total : total;
}
