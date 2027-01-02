// Wrong: The list or the answer that wins a conflict is copied with JSON, so dates, maps, functions and class objects in it are lost.
// Fails: takes dates, maps, functions and class objects as they are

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
function copyAnswer(v) {
  if (!Array.isArray(v) && !isPlain(v)) return v;
  return JSON.parse(JSON.stringify(v), (key, value) => (key === '__proto__' ? undefined : value));
}

function deepMerge(base, changes, decide = (a, b) => b) {
  const merge = (a, b, path) => {
    const out = {};
    for (const k of names(a)) {
      if (!Object.hasOwn(b, k)) out[k] = copy(a[k]);
      else if (isPlain(a[k]) && isPlain(b[k])) out[k] = merge(a[k], b[k], [...path, k]);
      else if (Object.is(a[k], b[k])) out[k] = copy(a[k]);
      else out[k] = copyAnswer(decide(a[k], b[k], [...path, k]));
    }
    for (const k of names(b)) if (!Object.hasOwn(a, k)) out[k] = copy(b[k]);
    return out;
  };
  return merge(base, changes, []);
}

export default deepMerge;
