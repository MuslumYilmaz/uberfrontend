// Right: works through a queue, so decide is called for the outer keys first
function isPlain(value) {
  if (!value || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return !prototype || prototype === Object.prototype;
}

function deepMerge(base, changes, decide) {
  const root = {};
  const queue = [[root, base, changes, []]];
  const fresh = (value) => {
    if (Array.isArray(value)) return value.map((item) => fresh(item));
    return isPlain(value) ? Object.fromEntries(Object.entries(value).filter(([key]) => key !== '__proto__').map(([key, inner]) => [key, fresh(inner)])) : value;
  };
  for (const [target, left, right, path] of queue) {
    const own = new Map(Object.entries(right));
    for (const [key, old] of Object.entries(left)) {
      if (key === '__proto__') continue;
      if (!own.has(key) || Object.is(old, own.get(key))) target[key] = fresh(old);
      else if (isPlain(old) && isPlain(own.get(key))) {
        const inner = {};
        target[key] = inner;
        queue.push([inner, old, own.get(key), path.concat(key)]);
      } else target[key] = fresh(decide ? decide(old, own.get(key), path.concat(key)) : own.get(key));
    }
    for (const [key, value] of own) if (key !== '__proto__' && !Object.hasOwn(left, key)) target[key] = fresh(value);
  }
  return root;
}

export default deepMerge;
