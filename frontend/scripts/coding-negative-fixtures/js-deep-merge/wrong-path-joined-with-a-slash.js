// Wrong: The path is kept as one text with slashes, so a key with a slash falls into two items.
// Fails: a key with a dot, a space or another sign is one item of the path

function isPlain(v) {
  if (v === null || typeof v !== 'object') return false;
  const p = Object.getPrototypeOf(v);
  return p === null || p === Object.prototype;
}
const names = (o) => Object.keys(o).filter((k) => k !== '__proto__');
function copy(v) {
  if (Array.isArray(v)) return v.map(copy);
  if (!isPlain(v)) return v;
  const out = {};
  for (const k of names(v)) out[k] = copy(v[k]);
  return out;
}

function deepMerge(base, changes, decide = (a, b) => b) {
  const merge = (a, b, trail) => {
    const out = {};
    for (const k of names(a)) {
      const next = trail === null ? k : `${trail}/${k}`;
      if (!Object.hasOwn(b, k)) out[k] = copy(a[k]);
      else if (isPlain(a[k]) && isPlain(b[k])) out[k] = merge(a[k], b[k], next);
      else if (Object.is(a[k], b[k])) out[k] = copy(a[k]);
      else out[k] = copy(decide(a[k], b[k], next.split('/')));
    }
    for (const k of names(b)) if (!Object.hasOwn(a, k)) out[k] = copy(b[k]);
    return out;
  };
  return merge(base, changes, null);
}

export default deepMerge;
