// Wrong: isNaN("19:00") is true, so two different texts count as equal
// Fails: without decide, the new value wins
// Fails: null, 0, false, an empty text and undefined are values like all others
// Fails: a list from changes replaces the whole old list
// Fails: an object and another kind of value are one conflict
// Fails: the keys of base come first, then the new keys of changes
// Fails: gets the old value, the new value and the path
// Fails: its answer goes into the result, also null, 0, false, an empty text and undefined
// Fails: is called once for each conflict, and for nothing else
// Fails: two lists or two dates are not equal, also when they look the same
// Fails: gets the whole object when the other value is not an object
// Fails: is also asked when both have the key and one value is undefined
// Fails: every call gets a path of its own
// Fails: a key with a dot, a space or another sign is one item of the path
// Fails: can call deepMerge itself
// Fails: shares nothing with the value that decide returns
// Fails: one list can be the answer for two conflicts
// Fails: takes dates, maps, functions and class objects as they are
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
      } else if (oldValue === newValue || (isNaN(oldValue) && isNaN(newValue))) {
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
