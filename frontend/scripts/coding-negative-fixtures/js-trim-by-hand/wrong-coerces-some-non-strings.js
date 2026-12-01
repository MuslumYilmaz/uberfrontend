// Wrong: throws only for null, undefined, numbers and objects, and converts true, functions, symbols and bigints with String() instead of refusing them.
// Fails: throws a TypeError when the argument is not a string
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

export default function trimWhitespace(text) {
  if (typeof text !== 'string') {
    if (text === null || text === undefined || typeof text === 'number' || typeof text === 'object') {
      throw new TypeError('trimWhitespace: text must be a string');
    }
    text = String(text);
  }
  let start = 0;
  while (start < text.length && WHITESPACE.has(text[start])) start += 1;
  let end = text.length;
  while (end > start && WHITESPACE.has(text[end - 1])) end -= 1;
  return text.slice(start, end);
}
