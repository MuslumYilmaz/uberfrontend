// Wrong: puts an empty list into the result and fills it in a later job, and decide has changed its list by then
// Fails: one list can be the answer for two conflicts
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

function deepMerge(base, changes, decide = (oldValue, newValue) => newValue) {
  const root = {};
  const jobs = [{ target: root, left: base, right: changes, path: [] }];
  const put = (target, key, value) => {
    const inner = Array.isArray(value) ? [] : {};
    const isOpen = Array.isArray(value) || isPlainObject(value);
    target[key] = isOpen ? inner : value;
    if (isOpen) jobs.push({ target: inner, left: value, right: {}, path: [] });
  };
  while (jobs.length > 0) {
    const { target, left, right, path } = jobs.pop();
    const news = new Map(Object.entries(right));
    news.delete('__proto__');
    for (const [key, oldValue] of Object.entries(left)) {
      if (key === '__proto__') continue;
      const newValue = news.get(key);
      if (!news.has(key) || Object.is(oldValue, newValue)) {
        put(target, key, oldValue);
      } else if (isPlainObject(oldValue) && isPlainObject(newValue)) {
        const inner = {};
        target[key] = inner;
        jobs.push({ target: inner, left: oldValue, right: newValue, path: [...path, key] });
      } else {
        put(target, key, decide(oldValue, newValue, [...path, key]));
      }
      news.delete(key);
    }
    for (const [key, newValue] of news) put(target, key, newValue);
  }
  return root;
}

export default deepMerge;
