// Right: walks the integer digits from the right with a counter and adds the separator before every third digit that is not the first one.
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  if (!Number.isFinite(value)) return String(value);
  const negative = value < 0;
  const text = String(negative ? -value : value);
  if (text.includes('e')) return String(value);
  let dot = text.length;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '.') {
      dot = i;
      break;
    }
  }
  let out = text.slice(dot);
  for (let i = dot - 1, count = 0; i >= 0; i -= 1, count += 1) {
    if (count > 0 && count % 3 === 0) out = separator + out;
    out = text[i] + out;
  }
  return (negative ? '-' : '') + out;
}
