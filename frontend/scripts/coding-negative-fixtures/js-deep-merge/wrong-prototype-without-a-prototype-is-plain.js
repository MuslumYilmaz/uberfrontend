// Wrong: An object that stands on an object without a prototype counts as plain here. Only Object.prototype and null do.
// Fails: takes dates, maps, functions and class objects as they are

function isPlain(v) {
  if (v === null || typeof v !== 'object') return false;
  const p = Object.getPrototypeOf(v);
  return p === null || Object.getPrototypeOf(p) === null;
}
const isList = Array.isArray;
const names = (o) => Object.keys(o).filter((k) => k !== '__proto__');
function copy(v) {
  if (isList(v)) return v.map(copy);
  if (!isPlain(v)) return v;
  const out = {};
  for (const k of names(v)) out[k] = copy(v[k]);
  return out;
}

function deepMerge(base, changes, decide = (a, b) => b) {
  const merge = (a, b, path) => {
    const out = {};
    for (const k of names(a)) {
      if (!Object.hasOwn(b, k)) out[k] = copy(a[k]);
      else if (isPlain(a[k]) && isPlain(b[k])) out[k] = merge(a[k], b[k], [...path, k]);
      else if (Object.is(a[k], b[k])) out[k] = copy(a[k]);
      else out[k] = copy(decide(a[k], b[k], [...path, k]));
    }
    for (const k of names(b)) if (!Object.hasOwn(a, k)) out[k] = copy(b[k]);
    return out;
  };
  return merge(base, changes, []);
}

export default deepMerge;
