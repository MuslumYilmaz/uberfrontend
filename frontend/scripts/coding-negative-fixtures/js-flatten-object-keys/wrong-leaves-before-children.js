// Wrong: writes the leaves of an object first and walks its nested containers afterwards, which is not depth-first order.
// Fails: lists the keys depth-first, in the order each object lists its own
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('obj must be a plain object or an array');
  const result = {};
  const path = new Set();
  const walk = (container, prefix) => {
    if (path.has(container)) throw new TypeError('circular reference');
    path.add(container);
    const later = [];
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isContainer(value) && Object.keys(value).length > 0) later.push([value, flatKey]);
      else result[flatKey] = value;
    }
    for (const [value, flatKey] of later) walk(value, flatKey);
    path.delete(container);
  };
  walk(obj, null);
  return result;
}
