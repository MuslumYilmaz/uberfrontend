// Wrong: decides equivalence with a hand-written list of falsy values that leaves out a BigInt zero, so a test that returns BigInt(0) still joins the group.
// Fails: reads the result of the test the way an if statement does
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('areEquivalent must be a function');
  }
  const isYes = (r) =>
    !(r === undefined || r === null || r === false || r === 0 || r === '' || Number.isNaN(r));
  const groups = [];
  for (const item of items) {
    let home = null;
    for (const group of groups) {
      if (isYes(areEquivalent(group[0], item))) {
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