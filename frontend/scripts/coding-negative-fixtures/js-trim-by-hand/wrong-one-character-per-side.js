// Wrong: uses if instead of while, so it removes at most one whitespace character from each end.
// Fails: removes spaces at the start and at the end
// Fails: removes tabs, line feeds and carriage returns as well
// Fails: returns an empty string for an empty or all-whitespace string
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let start = 0;
  let end = text.length;
  if (start < end && WHITESPACE.has(text[start])) start += 1;
  if (end > start && WHITESPACE.has(text[end - 1])) end -= 1;
  return text.slice(start, end);
}
