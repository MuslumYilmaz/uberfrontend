// Wrong: treats every character code up to 32 as whitespace, so the vertical tab and the form feed are removed too.
// Fails: keeps every other character, the no-break space included
export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let start = 0;
  while (start < text.length && text.charCodeAt(start) <= 32) start += 1;
  let end = text.length;
  while (end > start && text.charCodeAt(end - 1) <= 32) end -= 1;
  return text.slice(start, end);
}
