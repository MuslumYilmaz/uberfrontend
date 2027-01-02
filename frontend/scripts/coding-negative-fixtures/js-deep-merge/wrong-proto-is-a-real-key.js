// Wrong: keeps the key __proto__ as a real key of the result
// Fails: a key with the name __proto__ is left out
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

const copy = (value) => {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  return isPlainObject(value) ? deepMerge(value, {}) : value;
};

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue, path = []) {
  const names = [...new Set([...Object.keys(base), ...Object.keys(changes)])];
  return Object.fromEntries(names.map((key) => {
    if (!Object.hasOwn(changes, key)) return [key, copy(base[key])];
    if (!Object.hasOwn(base, key) || Object.is(base[key], changes[key])) return [key, copy(changes[key])];
    const place = [...path, key];
    if (isPlainObject(base[key]) && isPlainObject(changes[key])) return [key, deepMerge(base[key], changes[key], decide, place)];
    return [key, copy(decide(base[key], changes[key], place))];
  }));
}

export default deepMerge;
