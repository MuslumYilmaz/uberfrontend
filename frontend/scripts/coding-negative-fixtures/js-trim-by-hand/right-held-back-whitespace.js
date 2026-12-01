// Right: one pass from the left that skips leading whitespace and holds back each run of whitespace until a later character shows it is inner whitespace.
export default function trimWhitespace(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  let out = '';
  let pending = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      if (out !== '') pending += ch;
    } else {
      out += pending + ch;
      pending = '';
    }
  }
  return out;
}
