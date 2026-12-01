// Wrong: calls anything deeper than 50 levels a cycle, so a deep object without any cycle throws a TypeError.
// Fails: flattens an object nested 200 levels deep, which is not a cycle
function isContainer(value) {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

const MAX_DEPTH = 50;

export default function flattenObject(obj) {
  if (!isContainer(obj)) {
    throw new TypeError('flattenObject: obj must be a plain object or an array');
  }
  const entries = [];
  const walk = (container, prefix, depth) => {
    if (depth > MAX_DEPTH) {
      throw new TypeError('flattenObject: circular reference');
    }
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isContainer(value) && Object.keys(value).length > 0) walk(value, flatKey, depth + 1);
      else entries.push([flatKey, value]);
    }
  };
  walk(obj, null, 0);
  return Object.fromEntries(entries);
}
