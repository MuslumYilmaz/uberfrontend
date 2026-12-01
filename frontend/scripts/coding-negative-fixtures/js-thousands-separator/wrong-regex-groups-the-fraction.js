// Wrong: runs the well-known lookahead regular expression over the whole text, so it groups the fraction digits too.
// Fails: keeps the decimal point and the fraction digits as String writes them
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, () => separator);
}
