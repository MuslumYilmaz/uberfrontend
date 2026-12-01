// Wrong: counts the space, the tab and the line feed but not the carriage return, so Windows line endings leave a '\r' behind.
// Fails: removes tabs, line feeds and carriage returns as well
// Fails: returns an empty string for an empty or all-whitespace string
const isWhitespace = (ch) => ch === ' ' || ch === '\t' || ch === '\n';

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let start = 0;
  while (start < text.length && isWhitespace(text[start])) start += 1;
  let end = text.length;
  while (end > start && isWhitespace(text[end - 1])) end -= 1;
  return text.slice(start, end);
}
