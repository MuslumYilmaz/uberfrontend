// Wrong: opens plain objects only and keeps arrays as values, so their items never get index keys.
// Fails: uses array indexes as keys, at any depth
// Fails: throws a TypeError for a circular reference
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
  if (!isPlainObject(obj) && !Array.isArray(obj)) throw new TypeError('obj must be a plain object or an array');
  const result = {};
  const path = new Set();
  const walk = (container, prefix) => {
    if (path.has(container)) throw new TypeError('circular reference');
    path.add(container);
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isPlainObject(value) && Object.keys(value).length > 0) walk(value, flatKey);
      else result[flatKey] = value;
    }
    path.delete(container);
  };
  walk(obj, null);
  return result;
}
