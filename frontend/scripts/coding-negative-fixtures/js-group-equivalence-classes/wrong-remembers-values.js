// Wrong: remembers the group of each value in a Map and skips the test when a value comes back, so a repeated value joins its twin under a test that is always false, and -0 joins the group of 0 even when the test tells them apart.
// Fails: makes one group when every pair is equivalent and one group per item when none is
// Fails: treats falsy values and NaN as ordinary items
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('groupEquivalent expects an array of items');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('groupEquivalent expects areEquivalent to be a function');
  }
  const groups = [];
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item)) {
      seen.get(item).push(item);
      continue;
    }
    let home = null;
    for (const group of groups) {
      if (areEquivalent(group[0], item)) {
        home = group;
        break;
      }
    }
    if (home === null) {
      home = [item];
      groups.push(home);
    } else {
      home.push(item);
    }
    seen.set(item, home);
  }
  return groups;
}
