// Wrong: An empty list or an empty object goes into the result without a copy.
// Fails: shares no object and no list with base and changes

function isPlain(value) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

const keys = (object) => Object.keys(object).filter((key) => key !== '__proto__');
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function copy(value) {
  if (Array.isArray(value)) {
    if (value.length === 0) return value;
    return value.map(copy);
  }
  if (!isPlain(value)) return value;
  // Nothing to copy in an empty object with the normal prototype.
  if (Object.keys(value).length === 0 && Object.getPrototypeOf(value) === Object.prototype) {
    return value;
  }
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
      else if (Object.is(a, b)) result[key] = copy(a);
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
