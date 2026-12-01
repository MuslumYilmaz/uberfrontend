// Wrong: also trims the other Unicode spaces, such as the em space, the thin space, the line separator and the ideographic space, which the page says stay.
// Fails: keeps the no-break space and other Unicode spaces at the ends
function isWhitespace(ch) {
  const code = ch.charCodeAt(0);
  return (
    ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' ||
    code === 0x1680 ||
    (code >= 0x2000 && code <= 0x200a) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0x202f ||
    code === 0x205f ||
    code === 0x3000
  );
}

export default function trimWhitespace(text) {
  if (typeof text !== 'string') {
    throw new TypeError('trimWhitespace: text must be a string');
  }
  let start = 0;
  while (start < text.length && isWhitespace(text[start])) start += 1;
  let end = text.length;
  while (end > start && isWhitespace(text[end - 1])) end -= 1;
  return text.slice(start, end);
}
