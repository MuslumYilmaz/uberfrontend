// Wrong: drops every whitespace character, not only the ones at the ends, so 'a  b' becomes 'ab'.
// Fails: keeps whitespace between other characters as it is
const WHITESPACE = new Set([' ', '\t', '\n', '\r']);

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let out = '';
  for (const ch of text) {
    if (!WHITESPACE.has(ch)) out += ch;
  }
  return out;
}
