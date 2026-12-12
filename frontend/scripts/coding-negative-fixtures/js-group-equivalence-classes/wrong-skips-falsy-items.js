// Wrong: skips falsy items, so 0, '', null, undefined, NaN and false disappear.
// Fails: orders groups by their first item and keeps input order inside each group
// Fails: reads the result of the test the way an if statement does
// Fails: treats falsy values and NaN as ordinary items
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
    if (!item) {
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
      groups.push([item]);
    } else {
      home.push(item);
    }
  }
  return groups;
}
