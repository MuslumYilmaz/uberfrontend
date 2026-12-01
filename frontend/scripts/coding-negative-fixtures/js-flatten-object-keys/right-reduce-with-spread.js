// Right: a recursive reduce that returns a fresh object per level and merges it with spread, passing the path of ancestors down.
const isContainer = (value) => {
  if (Array.isArray(value)) return true;
  if (typeof value !== 'object' || value === null) return false;
  const proto = Reflect.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

const flattenInto = (container, prefix, ancestors) => {
  if (ancestors.has(container)) throw new TypeError('flattenObject: circular reference');
  const inner = new Set(ancestors).add(container);
  return Object.keys(container).reduce((acc, key) => {
    const value = container[key];
    const path = prefix === undefined ? key : prefix + '.' + key;
    return isContainer(value) && Object.keys(value).length > 0
      ? { ...acc, ...flattenInto(value, path, inner) }
      : { ...acc, [path]: value };
  }, {});
};

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('flattenObject: obj must be a plain object or an array');
  return flattenInto(obj, undefined, new Set());
}
