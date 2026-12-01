// Right: finds the first and the last character that is not whitespace with findIndex and findLastIndex on the code units, then joins the part between them.
const isWhitespace = (ch) => ' \t\n\r'.includes(ch);

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError(`trimWhitespace expects a string, got ${typeof text}`);
  const units = text.split('');
  const first = units.findIndex((ch) => !isWhitespace(ch));
  if (first === -1) return '';
  const last = units.findLastIndex((ch) => !isWhitespace(ch));
  return units.slice(first, last + 1).join('');
}
