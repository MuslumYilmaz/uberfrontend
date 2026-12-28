// Wrong: gives fallback the default null, so a missing path returns null instead of undefined when there is no fallback.
// Fails: returns undefined when missing and no fallback provided
export default function getByPath(obj, path, fallback = null) {
  const keys = Array.isArray(path) ? path : path.split('.').filter(Boolean);

  let current = obj;
  for (const key of keys) {
    if (current === null || typeof current !== 'object' || !(key in current)) {
      return fallback;
    }
    current = current[key];
  }
  return current;
}
