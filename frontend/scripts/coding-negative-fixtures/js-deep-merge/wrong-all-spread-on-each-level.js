// Wrong: copies each level with a spread, so everything that only one side has is shared
// Fails: merges objects that are 300 levels deep
// Fails: is not called for equal values
// Fails: two lists or two dates are not equal, also when they look the same
// Fails: shares no object and no list with base and changes
// Fails: two calls give two results that share nothing
// Fails: is new too when both sides have the same object or the same list
// Fails: shares nothing with the value that decide returns
// Fails: one list can be the answer for two conflicts
// Fails: takes dates, maps, functions and class objects as they are
// Fails: objects without a prototype are plain too
// Fails: two class objects, two maps or two dates are a conflict
// Fails: names such as constructor and toString are normal keys
// Fails: a key with the name __proto__ is left out
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue, path = []) {
  const result = { ...base };
  for (const key of Object.keys(changes)) {
    const place = [...path, key];
    if (!(key in base)) result[key] = changes[key];
    else if (isObject(base[key]) && isObject(changes[key])) result[key] = deepMerge(base[key], changes[key], decide, place);
    else if (base[key] !== changes[key]) result[key] = decide(base[key], changes[key], place);
  }
  return result;
}

export default deepMerge;
