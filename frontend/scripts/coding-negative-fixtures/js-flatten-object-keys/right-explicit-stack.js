// Right: walks with an explicit stack instead of recursion, pushing children in reverse so the order stays depth-first, and keeps each frame's ancestors in an array.
const isContainer = (value) =>
  Array.isArray(value) ||
  (value !== null && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value)));

export default function flattenObject(obj) {
  if (!isContainer(obj)) throw new TypeError('flattenObject expects a plain object or an array');
  const result = {};
  const stack = [{ value: obj, key: null, ancestors: [] }];
  while (stack.length > 0) {
    const { value, key, ancestors } = stack.pop();
    if (key !== null && !(isContainer(value) && Object.keys(value).length > 0)) {
      result[key] = value;
      continue;
    }
    if (ancestors.includes(value)) throw new TypeError(`flattenObject: ${key} refers back to an ancestor`);
    const inside = [...ancestors, value];
    const children = Object.keys(value).map((child) => ({
      value: value[child],
      key: key === null ? child : `${key}.${child}`,
      ancestors: inside,
    }));
    for (let i = children.length - 1; i >= 0; i -= 1) stack.push(children[i]);
  }
  return result;
}
