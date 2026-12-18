// Wrong: remembers the group of each string and puts a repeated string there without calling the test, so under a test that is always false two equal strings still share a group.
// Fails: makes one group when every pair is equivalent and one group per item when none is
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('areEquivalent must be a function');
  }
  const groups = [];
  const stringHome = new Map();
  for (const item of items) {
    if (typeof item === 'string' && stringHome.has(item)) {
      stringHome.get(item).push(item);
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
    if (typeof item === 'string') {
      stringHome.set(item, home);
    }
  }
  return groups;
}
