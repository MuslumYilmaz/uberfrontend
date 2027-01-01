// Wrong: makes only one new object for an object that stands in two places, so the changes for one place show up in both
// Fails: one object can stand in two places
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

function copyAnswer(value) {
  if (Array.isArray(value)) return value.map((item) => copyAnswer(item));
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(Object.keys(value).filter((key) => key !== '__proto__').map((key) => [key, copyAnswer(value[key])]));
}

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue) {
  const known = new Map();
  const copy = (value) => {
    if (Array.isArray(value)) return value.map((item) => copy(item));
    return isPlainObject(value) ? known.get(value) ?? merge(value, {}, []) : value;
  };
  const merge = (left, right, path) => {
    const result = {};
    known.set(left, result);
    for (const key of Object.keys(left)) {
      if (key === '__proto__') continue;
      const place = [...path, key];
      if (!Object.hasOwn(right, key)) result[key] = copy(left[key]);
      else if (isPlainObject(left[key]) && isPlainObject(right[key])) result[key] = merge(left[key], right[key], place);
      else if (Object.is(left[key], right[key])) result[key] = copy(left[key]);
      else result[key] = copyAnswer(decide(left[key], right[key], place));
    }
    for (const key of Object.keys(right)) {
      if (key !== '__proto__' && !Object.hasOwn(left, key)) result[key] = copy(right[key]);
    }
    return result;
  };
  return merge(base, changes, []);
}

export default deepMerge;
