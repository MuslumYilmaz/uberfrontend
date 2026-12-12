// Wrong: takes items off the caller's array with shift, which empties it and throws on a frozen array.
// Fails: groups objects by a test on their contents and returns the same objects
// Fails: compares each item with at most one member of each group that exists before it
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
  let rest = items;
  while (rest.length > 0) {
    const first = rest.shift();
    const group = [first];
    const left = [];
    for (const item of rest) {
      if (areEquivalent(first, item)) {
        group.push(item);
      } else {
        left.push(item);
      }
    }
    groups.push(group);
    rest = left;
  }
  return groups;
}
