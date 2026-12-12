// Wrong: compares an item with every member of a group, so the groups are right but the calls far exceed one per group.
// Fails: compares each item with at most one member of each group that exists before it
// Fails: agrees with groups known by construction on generated inputs
// Fails: groups 5,000 items into 50 groups within the call limit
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
      if (group.some((member) => areEquivalent(member, item))) {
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
