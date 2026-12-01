// Wrong: refuses only null, primitives, Dates and Maps as the input, so a class instance, a Set or a regular expression is walked instead of refused.
// Fails: throws a TypeError when the input is not a plain object or an array
function isContainer(value) {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export default function flattenObject(obj) {
  if (obj === null || typeof obj !== 'object' || obj instanceof Date || obj instanceof Map) {
    throw new TypeError('flattenObject: obj must be an object');
  }
  const entries = [];
  const path = new Set();
  const walk = (container, prefix) => {
    if (path.has(container)) {
      throw new TypeError(`flattenObject: circular reference at "${prefix}"`);
    }
    path.add(container);
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isContainer(value) && Object.keys(value).length > 0) walk(value, flatKey);
      else entries.push([flatKey, value]);
    }
    path.delete(container);
  };
  walk(obj, null);
  return Object.fromEntries(entries);
}
