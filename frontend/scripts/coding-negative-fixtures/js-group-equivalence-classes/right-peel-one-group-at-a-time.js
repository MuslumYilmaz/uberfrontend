// Right: peels off one group per round, comparing the rest with its first item.
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('groupEquivalent expects an array of items');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('groupEquivalent expects areEquivalent to be a function');
  }
  const groups = [];
  // Nothing below writes to rest, so the caller's array is only read.
  let rest = items;
  while (rest.length > 0) {
    const [first, ...others] = rest;
    const group = [first];
    const left = [];
    for (const item of others) {
      if (areEquivalent(first, item)) {
        group.push(item);
      } else {
        left.push(item);
      }
    }
    groups.push(group);
    rest = left;
  }
  return groups;
}
