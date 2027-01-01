// Wrong: calls decide one time to look at the answer and one time to use it
// Fails: merges objects that are 300 levels deep
// Fails: gets the old value, the new value and the path
// Fails: is called once for each conflict, and for nothing else
// Fails: two lists or two dates are not equal, also when they look the same
// Fails: values of different types are not equal, and NaN equals only NaN
// Fails: gets the whole object when the other value is not an object
// Fails: is also asked when both have the key and one value is undefined
// Fails: every call gets a path of its own
// Fails: a key with a dot, a space or another sign is one item of the path
// Fails: can call deepMerge itself
// Fails: one object can stand in two places
// Fails: objects without a prototype are plain too
// Fails: two class objects, two maps or two dates are a conflict
// Fails: names such as constructor and toString are normal keys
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

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue) {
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
        result[key] = decide(oldValue, newValue, [...path, key]) === undefined
          ? undefined
          : copy(decide(oldValue, newValue, [...path, key]));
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
