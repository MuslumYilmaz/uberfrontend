// Right: a generator yields [key, value] pairs depth-first and passes the ancestors down as an array; Object.fromEntries builds the result.
function isPlain(value) {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

function* entriesOf(container, prefix, ancestors) {
  if (ancestors.includes(container)) throw new TypeError('flattenObject: circular reference');
  const below = ancestors.concat([container]);
  for (const [key, value] of Object.entries(container)) {
    const path = prefix === null ? key : `${prefix}.${key}`;
    if (isPlain(value) && Object.keys(value).length) yield* entriesOf(value, path, below);
    else yield [path, value];
  }
}

export default function flattenObject(obj) {
  if (!isPlain(obj)) throw new TypeError('flattenObject: expected a plain object or an array');
  return Object.fromEntries(entriesOf(obj, null, []));
}
