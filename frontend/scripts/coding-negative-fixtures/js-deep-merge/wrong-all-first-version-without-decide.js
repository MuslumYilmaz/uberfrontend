// Wrong: an older version without decide is still in the code, and it does not know the rule for __proto__
// Fails: a key with the name __proto__ is left out
function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasKey(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function copy(value) {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  if (!isPlainObject(value)) return value;
  const result = {};
  for (const key of Object.keys(value)) {
    if (key === '__proto__') continue;
    result[key] = copy(value[key]);
  }
  return result;
}

function deepMerge(base, changes, decide) {
  const simpleCopy = (value) => {
    if (Array.isArray(value)) return value.map((item) => simpleCopy(item));
    return isPlainObject(value) ? simpleMerge(value, {}) : value;
  };
  const simpleMerge = (left, right) => {
    const result = {};
    for (const key of Object.keys({ ...left, ...right })) {
      if (!hasKey(right, key)) result[key] = simpleCopy(left[key]);
      else if (hasKey(left, key) && isPlainObject(left[key]) && isPlainObject(right[key])) result[key] = simpleMerge(left[key], right[key]);
      else result[key] = simpleCopy(right[key]);
    }
    return result;
  };
  if (!decide) return simpleMerge(base, changes);
  const merge = (left, right, path) => {
    const result = {};
    for (const key of Object.keys(left)) {
      if (key === '__proto__') continue;
      const oldValue = left[key];
      const newValue = right[key];
      if (!hasKey(right, key)) {
        result[key] = copy(oldValue);
      } else if (isPlainObject(oldValue) && isPlainObject(newValue)) {
        result[key] = merge(oldValue, newValue, [...path, key]);
      } else if (Object.is(oldValue, newValue)) {
        result[key] = copy(oldValue);
      } else {
        result[key] = copy(decide(oldValue, newValue, [...path, key]));
      }
    }
    for (const key of Object.keys(right)) {
      if (key === '__proto__' || hasKey(left, key)) continue;
      result[key] = copy(right[key]);
    }
    return result;
  };
  return merge(base, changes, []);
}

export default deepMerge;
