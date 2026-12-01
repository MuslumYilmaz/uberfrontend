// Wrong: lets the end index run below the start, and substring swaps reversed arguments, so an all-whitespace string comes back whole.
// Fails: returns an empty string for an empty or all-whitespace string
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let start = 0;
  while (start < text.length && WHITESPACE.has(text[start])) start += 1;
  let end = text.length - 1;
  while (end >= 0 && WHITESPACE.has(text[end])) end -= 1;
  return text.substring(start, end + 1);
}
