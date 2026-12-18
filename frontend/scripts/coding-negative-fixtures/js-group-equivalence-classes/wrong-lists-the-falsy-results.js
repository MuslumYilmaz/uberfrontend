// Wrong: checks the result against a list of falsy values, so a test that returns undefined or NaN puts different items together.
// Fails: reads the result of the test the way an if statement does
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
      if (![false, 0, '', null].includes(areEquivalent(group[0], item))) {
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
