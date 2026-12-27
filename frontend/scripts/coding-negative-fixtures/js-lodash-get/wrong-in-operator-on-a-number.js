// Wrong: uses the in operator at every step, which throws when the path goes on below a number.
// Fails: returns default when missing
export default function get(obj, path, defaultValue) {
  const keys = Array.isArray(path) ? path : path.match(/[^.[\]]+/g) || [];

  let current = obj;
  for (const key of keys) {
    if (current == null || !(key in current)) return defaultValue;
    current = current[key];
  }
  return current === undefined ? defaultValue : current;
}
