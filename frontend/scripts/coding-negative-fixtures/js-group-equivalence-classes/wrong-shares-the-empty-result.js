// Wrong: returns one shared array for every empty input, so a caller that adds to one result changes the next.
// Fails: leaves the input unchanged, frozen arrays included, and returns new arrays
const NO_GROUPS = [];

export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('areEquivalent must be a function');
  }
  if (items.length === 0) {
    return NO_GROUPS;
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
