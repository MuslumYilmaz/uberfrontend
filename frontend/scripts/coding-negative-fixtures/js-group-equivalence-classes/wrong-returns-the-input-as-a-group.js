// Wrong: returns the input array itself as the only group when every item is equivalent, so changing the result changes the caller's array.
// Fails: leaves the input unchanged, frozen arrays included, and returns new arrays
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('groupEquivalent expects an array of items');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('groupEquivalent expects areEquivalent to be a function');
  }
  const groups = [];
  for (const item of items) {
    let home = null;
    for (const group of groups) {
      if (areEquivalent(group[0], item)) {
        home = group;
        break;
      }
    }
    if (home === null) {
      groups.push([item]);
    } else {
      home.push(item);
    }
  }
  if (groups.length === 1 && items.length > 1) {
    return [items];
  }
  return groups;
}
