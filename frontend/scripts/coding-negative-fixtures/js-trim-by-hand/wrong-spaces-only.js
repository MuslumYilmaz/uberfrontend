// Wrong: treats only ' ' as whitespace, so tabs and line breaks at the ends stay.
// Fails: removes tabs, line feeds and carriage returns as well
// Fails: returns an empty string for an empty or all-whitespace string
export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let start = 0;
  while (start < text.length && text[start] === ' ') start += 1;
  let end = text.length;
  while (end > start && text[end - 1] === ' ') end -= 1;
  return text.slice(start, end);
}
