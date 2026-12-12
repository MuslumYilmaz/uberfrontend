// Wrong: puts an item into a group without calling the test when it is the same value as the first member, so under a test that is always false a repeated value still joins its twin.
// Fails: makes one group when every pair is equivalent and one group per item when none is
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
      if (Object.is(group[0], item) || areEquivalent(group[0], item)) {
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
