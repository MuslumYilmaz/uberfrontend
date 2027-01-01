// Right: spreads both objects, deletes the key __proto__, and then replaces each value by a new one
const isPlain = (value) => {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
};
// Spreads each level (a spread makes a real own key __proto__), deletes this key, and then replaces the values in place.
const same = (a, b) => a === b || (a !== a && b !== b);
function fresh(value) {
  if (Array.isArray(value)) return value.map((item) => fresh(item));
  if (!isPlain(value)) return value;
  const result = { ...value };
  delete result['__proto__'];
  Object.keys(result).forEach((key) => { result[key] = fresh(result[key]); });
  return result;
}
function deepMerge(base, changes, decide) {
  const go = (left, right, path) => {
    const result = { ...left, ...right };
    delete result['__proto__'];
    for (const key of Object.keys(result)) {
      const place = path.concat(key);
      if (!Object.hasOwn(right, key)) result[key] = fresh(left[key]);
      else if (!Object.hasOwn(left, key)) result[key] = fresh(right[key]);
      else if (isPlain(left[key]) && isPlain(right[key])) result[key] = go(left[key], right[key], place);
      else if (same(left[key], right[key])) result[key] = fresh(left[key]);
      else result[key] = fresh(typeof decide === 'function' ? decide(left[key], right[key], place) : right[key]);
    }
    return result;
  };
  return go(base, changes, []);
}

export default deepMerge;
