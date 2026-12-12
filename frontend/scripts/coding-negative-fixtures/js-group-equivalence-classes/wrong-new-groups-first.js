// Wrong: puts each new group at the front, so the newest group comes first.
// Fails: groups the items that the test calls equivalent
// Fails: orders groups by their first item and keeps input order inside each group
// Fails: makes one group when every pair is equivalent and one group per item when none is
// Fails: groups objects by a test on their contents and returns the same objects
// Fails: reads the result of the test the way an if statement does
// Fails: compares each item with at most one member of each group that exists before it
// Fails: treats falsy values and NaN as ordinary items
// Fails: leaves the input unchanged, frozen arrays included, and returns new arrays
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
      if (areEquivalent(group[0], item)) {
        home = group;
        break;
      }
    }
    if (home === null) {
      groups.unshift([item]);
    } else {
      home.push(item);
    }
  }
  return groups;
}
