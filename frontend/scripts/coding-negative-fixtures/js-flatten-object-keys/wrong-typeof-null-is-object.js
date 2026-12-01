// Wrong: forgets that typeof null is 'object' when deciding what to open, so a null value makes Object.keys throw.
// Fails: keeps null, undefined and other primitives as values
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (typeof value !== 'object') return false;
  const proto = value === null ? null : Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
  if (obj === null || !isContainer(obj)) throw new TypeError('obj must be a plain object or an array');
  const result = {};
  const path = new Set();
  const walk = (container, prefix) => {
    if (path.has(container)) throw new TypeError('circular reference');
    path.add(container);
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isContainer(value) && Object.keys(value).length > 0) walk(value, flatKey);
      else result[flatKey] = value;
    }
    path.delete(container);
  };
  walk(obj, null);
  return result;
}
