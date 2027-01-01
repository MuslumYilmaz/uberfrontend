// Wrong: takes lists for plain objects and merges them item by item, as Lodash does
// Fails: a list from changes replaces the whole old list
// Fails: an object and another kind of value are one conflict
// Fails: its answer goes into the result, also null, 0, false, an empty text and undefined
// Fails: two lists or two dates are not equal, also when they look the same
// Fails: can call deepMerge itself
// Fails: shares nothing with the value that decide returns
// Fails: takes dates, maps, functions and class objects as they are
// Fails: one object can stand in two places
// Fails: two class objects, two maps or two dates are a conflict
const isObject = (value) => typeof value === 'object' && value !== null && !(value instanceof Date) && !(value instanceof Map);

function copy(value) {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).filter((key) => key !== '__proto__').map((key) => [key, copy(value[key])]));
}

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue, path = []) {
  const result = copy(base);
  for (const key of Object.keys(changes)) {
    if (key === '__proto__') continue;
    const place = [...path, key];
    if (!Object.hasOwn(base, key)) result[key] = copy(changes[key]);
    else if (isObject(base[key]) && isObject(changes[key])) result[key] = deepMerge(base[key], changes[key], decide, place);
    else if (!Object.is(base[key], changes[key])) result[key] = copy(decide(base[key], changes[key], place));
  }
  return result;
}

export default deepMerge;
