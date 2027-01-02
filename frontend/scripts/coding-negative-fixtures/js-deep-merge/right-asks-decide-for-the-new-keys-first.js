// Right: goes through changes first, and puts the keys into the right order at the end
const isPlain = (value) => [Object.prototype, null].includes(value !== null && typeof value === 'object' ? Object.getPrototypeOf(value) : undefined);

function copy(value) {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  return isPlain(value) ? deepMerge({}, value) : value;
}

function deepMerge(base, changes, decide = (_, newValue) => newValue, path = []) {
  const values = Object.create(null);
  for (const key of Object.keys(changes).reverse()) {
    const place = [...path, key];
    if (key === '__proto__') continue;
    if (!Object.hasOwn(base, key) || Object.is(base[key], changes[key])) values[key] = copy(changes[key]);
    else if (isPlain(base[key]) && isPlain(changes[key])) values[key] = deepMerge(base[key], changes[key], decide, place);
    else values[key] = copy(decide(base[key], changes[key], place));
  }
  const result = {};
  for (const key of [...Object.keys(base), ...Object.keys(changes)]) {
    if (key !== '__proto__') result[key] = key in values ? values[key] : copy(base[key]);
  }
  return result;
}

export default deepMerge;
