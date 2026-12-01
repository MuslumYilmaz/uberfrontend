// Wrong: calls the built-in trim, which the page leaves out, and which also removes the no-break space, the byte order mark, the vertical tab and the form feed.
// Fails: keeps the no-break space and other Unicode spaces at the ends
// Fails: keeps the vertical tab and the form feed at the ends
// Fails: keeps a byte order mark at either end
export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  return text.trim();
}
