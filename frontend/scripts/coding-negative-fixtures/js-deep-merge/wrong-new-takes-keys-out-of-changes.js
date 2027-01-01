// Wrong: deletes every key of changes that is done
// Fails: without decide, the new value wins
// Fails: null, 0, false, an empty text and undefined are values like all others
// Fails: a list from changes replaces the whole old list
// Fails: an object and another kind of value are one conflict
// Fails: the keys of base come first, then the new keys of changes
// Fails: every call gets a path of its own
// Fails: base and changes stay as they are
// Fails: shares nothing with the value that decide returns
// Fails: takes dates, maps, functions and class objects as they are
// Fails: one object can stand in two places
// Fails: two class objects, two maps or two dates are a conflict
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
        result[key] = copy(decide(oldValue, newValue, [...path, key]));
      }
    }
    for (const key of Object.keys(right)) {
      if (key === '__proto__' || hasKey(left, key)) continue;
      result[key] = copy(right[key]);
    }
    for (const key of Object.keys(left)) if (hasKey(right, key)) delete right[key];
    return result;
  };
  return merge(base, changes, []);
}

export default deepMerge;
