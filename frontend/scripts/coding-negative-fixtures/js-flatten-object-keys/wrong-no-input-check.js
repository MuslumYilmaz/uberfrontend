// Wrong: walks whatever it is given, so a number flattens to {}, a string to its characters and a Date to {}.
// Fails: throws a TypeError when the input is not a plain object or an array
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export default function flattenObject(obj) {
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
