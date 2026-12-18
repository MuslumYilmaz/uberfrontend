// Wrong: never checks areEquivalent, so an empty array or a single item returns a result for a test that is not a function.
// Fails: throws a TypeError for arguments it cannot use
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('groupEquivalent expects an array of items');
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
