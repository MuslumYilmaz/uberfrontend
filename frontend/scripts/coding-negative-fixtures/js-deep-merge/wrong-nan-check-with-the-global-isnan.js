// Wrong: Number.isNaN is missing: the global isNaN is also true for undefined, for most texts and for objects.
// Fails: values of different types are not equal, and NaN equals only NaN

function isPlain(value) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

const keys = (object) => Object.keys(object).filter((key) => key !== '__proto__');
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const same = (a, b) => a === b || (typeof a === 'number' && isNaN(a) && isNaN(b));

function copy(value) {
  if (Array.isArray(value)) return value.map(copy);
  if (!isPlain(value)) return value;
  const result = {};
  for (const key of keys(value)) result[key] = copy(value[key]);
  return result;
}

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue) {
  const merge = (left, right, path) => {
    const result = {};
    for (const key of keys(left)) {
      const a = left[key];
      if (!own(right, key)) {
        result[key] = copy(a);
        continue;
      }
      const b = right[key];
      if (isPlain(a) && isPlain(b)) result[key] = merge(a, b, [...path, key]);
      else if (same(a, b)) result[key] = copy(a);
      else result[key] = copy(decide(a, b, [...path, key]));
    }
    for (const key of keys(right)) {
      if (!own(left, key)) result[key] = copy(right[key]);
    }
    return result;
  };
  return merge(base, changes, []);
}

export default deepMerge;
