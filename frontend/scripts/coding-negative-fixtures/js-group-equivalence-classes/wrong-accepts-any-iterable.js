// Wrong: rejects only null and undefined, so a string or a Set is grouped instead of rejected.
// Fails: throws a TypeError for arguments it cannot use
export default function groupEquivalent(items, areEquivalent) {
  if (items == null) {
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
  return groups;
}
