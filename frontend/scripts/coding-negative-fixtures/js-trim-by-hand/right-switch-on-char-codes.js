// Right: reads character codes and decides with a switch, moving the end first and the start second.
function isWhitespaceCode(code) {
  switch (code) {
    case 9:
    case 10:
    case 13:
    case 32:
      return true;
    default:
      return false;
  }
}

export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let last = text.length - 1;
  while (last >= 0 && isWhitespaceCode(text.charCodeAt(last))) last -= 1;
  let first = 0;
  while (first <= last && isWhitespaceCode(text.charCodeAt(first))) first += 1;
  return last < first ? '' : text.substring(first, last + 1);
}
