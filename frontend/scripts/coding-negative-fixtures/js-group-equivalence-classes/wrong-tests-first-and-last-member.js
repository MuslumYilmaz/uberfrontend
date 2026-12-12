// Wrong: searches the newest group first and tests both the first and the last member of a group, so one item can call the test twice for the same group while the total stays under n × g.
// Fails: stays within the call limit for every item on small inputs
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('areEquivalent must be a function');
  }
  const groups = [];
  for (const item of items) {
    let home = null;
    for (let g = groups.length - 1; g >= 0; g -= 1) {
      const group = groups[g];
      const last = group[group.length - 1];
      if (areEquivalent(group[0], item) || (group.length > 1 && areEquivalent(last, item))) {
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
