// Wrong: opens every non-null value whose typeof is 'object', so a class instance is taken apart into its fields.
// Fails: keeps Dates, functions, Maps and class instances as they are
// Fails: throws a TypeError when the input is not a plain object or an array
const isContainer = (value) => value !== null && typeof value === 'object';

export default function flattenObject(obj) {
  if (!isContainer(obj) || obj instanceof Date || obj instanceof Map) throw new TypeError('obj must be a plain object or an array');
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
