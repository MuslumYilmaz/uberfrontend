// Wrong: never checks for cycles, so a circular reference recurses until the stack overflows with a RangeError.
// Fails: throws a TypeError for a circular reference
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('obj must be a plain object or an array');
  const result = {};
  const walk = (container, prefix) => {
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
