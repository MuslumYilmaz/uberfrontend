// Right: compares each item with the newest member of each group, which is just as good for an equivalence relation.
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
      if (areEquivalent(group[group.length - 1], item)) {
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
  return groups;
}
