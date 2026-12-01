// Wrong: skips values that are undefined, so their keys are missing from the result.
// Fails: keeps null, undefined and other primitives as values
function isContainer(value) {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export default function flattenObject(obj) {
  if (!isContainer(obj)) {
    throw new TypeError('flattenObject: obj must be a plain object or an array');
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
      else if (value !== undefined) entries.push([flatKey, value]);
    }
    path.delete(container);
  };
  walk(obj, null);
  return Object.fromEntries(entries);
}
