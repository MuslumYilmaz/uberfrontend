// Wrong: builds the integer groups with % 1000 and Math.floor; past Number.MAX_SAFE_INTEGER the divisions round, so 2 ** 64 gives '18,446,744,073,709,552,616'.
// Fails: groups the digits String writes for integers past Number.MAX_SAFE_INTEGER
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const dot = text.indexOf('.');
  const fraction = dot === -1 ? '' : text.slice(dot);
  let rest = Math.trunc(Math.abs(value));
  const groups = [];
  while (rest >= 1000) {
    groups.unshift(String(rest % 1000).padStart(3, '0'));
    rest = Math.floor(rest / 1000);
  }
  groups.unshift(String(rest));
  return (value < 0 ? '-' : '') + groups.join(separator) + fraction;
}
