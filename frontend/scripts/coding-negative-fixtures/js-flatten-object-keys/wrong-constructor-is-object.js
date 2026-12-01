// Wrong: recognises plain objects by value.constructor === Object, which an object with a null prototype does not have.
// Fails: opens objects with a null prototype like plain objects
const isContainer = (value) => Array.isArray(value) || (value !== null && typeof value === 'object' && value.constructor === Object);

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('obj must be a plain object or an array');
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
