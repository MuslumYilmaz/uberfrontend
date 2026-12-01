// Wrong: marks each visited object with a hidden property and never removes it, which changes the input and turns a shared object into a false cycle.
// Fails: flattens an object that appears in two places, which is not a cycle
// Fails: leaves the input unchanged
const VISITED = Symbol('visited');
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
    if (container[VISITED]) throw new TypeError('circular reference');
    Object.defineProperty(container, VISITED, { value: true, configurable: true });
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
