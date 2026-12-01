// Wrong: remembers every container ever visited instead of the current path, so an object that appears twice is reported as a cycle.
// Fails: flattens an object that appears in two places, which is not a cycle
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('obj must be a plain object or an array');
  const result = {};
  const seen = new WeakSet();
  const walk = (container, prefix) => {
    if (seen.has(container)) throw new TypeError('circular reference');
    seen.add(container);
    for (const key of Object.keys(container)) {
      const value = container[key];
      const flatKey = prefix === null ? key : `${prefix}.${key}`;
      if (isContainer(value) && Object.keys(value).length > 0) walk(value, flatKey);
      else result[flatKey] = value;
    }
  };
  walk(obj, null);
  return result;
}
