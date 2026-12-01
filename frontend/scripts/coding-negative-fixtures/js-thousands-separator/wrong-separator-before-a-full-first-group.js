// Wrong: adds the separator after every third digit from the right, so a full first group gets one in front: ',123,456'.
// Fails: puts no separator in front of the first group, even when it has three digits
// Fails: keeps a minus sign in front of the first group
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const unsigned = text.slice(sign.length);
  const dot = unsigned.indexOf('.');
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot);
  const fraction = dot === -1 ? '' : unsigned.slice(dot);
  let out = '';
  let count = 0;
  for (let i = integer.length - 1; i >= 0; i -= 1) {
    out = integer[i] + out;
    count += 1;
    if (count % 3 === 0) out = separator + out;
  }
  return sign + out + fraction;
}
