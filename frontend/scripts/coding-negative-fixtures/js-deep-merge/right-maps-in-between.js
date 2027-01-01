// Right: collects the entries in a Map and makes an object of them at the end
const isPlain = (value) => value !== null && typeof value === 'object' && (Object.getPrototypeOf(value) ?? Object.prototype) === Object.prototype;
const copy = (value) => (Array.isArray(value) ? value.map((item) => copy(item)) : isPlain(value) ? merge(value, {}, null, []) : value);

function merge(base, changes, decide, path) {
  const entries = new Map(Object.entries(base));
  for (const [key, value] of Object.entries(changes)) {
    if (key === '__proto__') continue;
    if (!entries.has(key)) {
      entries.set(key, value);
      continue;
    }
    const old = entries.get(key);
    if (isPlain(old) && isPlain(value)) entries.set(key, merge(old, value, decide, [...path, key]));
    else if (!Object.is(old, value) && decide) entries.set(key, copy(decide(old, value, [...path, key])));
    else if (!decide) entries.set(key, value);
  }
  entries.delete('__proto__');
  return Object.fromEntries([...entries].map(([key, value]) => [key, copy(value)]));
}

const deepMerge = (base, changes, decide) => merge(base, changes, decide, []);

export default deepMerge;
