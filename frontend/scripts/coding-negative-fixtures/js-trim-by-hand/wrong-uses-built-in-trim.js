// Wrong: calls the built-in trim, which the page leaves out, and which also removes the no-break space, the byte order mark, the vertical tab and the form feed.
// Fails: keeps every other character, the no-break space included
export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  return text.trim();
}
