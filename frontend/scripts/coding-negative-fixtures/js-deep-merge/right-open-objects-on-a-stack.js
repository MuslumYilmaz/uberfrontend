// Right: keeps the open objects with their iterators in a list, and an inner object goes into its parent when it is finished
const isPlain = (value) => {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
};
// An own stack of open objects with iterators. An inner object goes into its parent when it is finished.
function deepMerge(base, changes, decide = (a, b) => b) {
  const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const open = (left, right, path) => {
    if (Array.isArray(left)) return { out: [], keys: left.keys(), left, right: {}, path, list: true };
    const names = new Set([...Object.keys(left), ...Object.keys(right)]);
    names.delete('__proto__');
    return { out: {}, keys: names.values(), left, right, path };
  };
  const stack = [open(base, changes, [])];
  for (;;) {
    const frame = stack.at(-1);
    const { value: key, done } = frame.keys.next();
    if (done) {
      stack.pop();
      if (stack.length === 0) return frame.out;
      stack.at(-1).out[stack.at(-1).now] = frame.out;
      continue;
    }
    frame.now = key;
    let value;
    const { left, right, path } = frame;
    if (frame.list) value = left[key];
    else if (has(left, key) && has(right, key)) {
      if (isPlain(left[key]) && isPlain(right[key])) {
        stack.push(open(left[key], right[key], [...path, key]));
        continue;
      }
      value = Object.is(left[key], right[key]) ? left[key] : decide(left[key], right[key], [...path, key]);
    } else value = has(left, key) ? left[key] : right[key];
    if (Array.isArray(value) || isPlain(value)) stack.push(open(value, {}, []));
    else frame.out[key] = value;
  }
}

export default deepMerge;
