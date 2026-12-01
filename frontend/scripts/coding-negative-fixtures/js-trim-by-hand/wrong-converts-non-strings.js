// Wrong: converts the argument with String(), so null, numbers, arrays and String objects are trimmed instead of refused.
// Fails: throws a TypeError when the argument is not a string
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

export default function trimWhitespace(value) {
  const text = String(value);
  let start = 0;
  while (start < text.length && WHITESPACE.has(text[start])) start += 1;
  let end = text.length;
  while (end > start && WHITESPACE.has(text[end - 1])) end -= 1;
  return text.slice(start, end);
}
