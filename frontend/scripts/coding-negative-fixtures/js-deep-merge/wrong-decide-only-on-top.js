// Wrong: does not pass decide on to the inner objects
// Fails: merges objects that are 300 levels deep
// Fails: gets the old value, the new value and the path
// Fails: its answer goes into the result, also null, 0, false, an empty text and undefined
// Fails: is called once for each conflict, and for nothing else
// Fails: gets the whole object when the other value is not an object
// Fails: every call gets a path of its own
// Fails: a key with a dot, a space or another sign is one item of the path
// Fails: can call deepMerge itself
// Fails: one object can stand in two places
// Fails: objects without a prototype are plain too
// Fails: names such as constructor and toString are normal keys
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

function copy(value) {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  return isPlainObject(value) ? deepMerge(value, {}) : value;
}

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue) {
  const result = {};
  for (const key of Object.keys(base)) {
    if (key === '__proto__') continue;
    if (!Object.hasOwn(changes, key)) result[key] = copy(base[key]);
    else if (isPlainObject(base[key]) && isPlainObject(changes[key])) result[key] = deepMerge(base[key], changes[key]);
    else if (Object.is(base[key], changes[key])) result[key] = copy(base[key]);
    else result[key] = copy(decide(base[key], changes[key], [key]));
  }
  for (const key of Object.keys(changes)) {
    if (key !== '__proto__' && !Object.hasOwn(base, key)) result[key] = copy(changes[key]);
  }
  return result;
}

export default deepMerge;
