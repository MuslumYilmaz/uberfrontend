// Wrong: mostCommonFirst writes one group and calls itself for the other pairs. With thousands of different items, the calls do not fit on the stack.
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function writeGroups(pairs, place, result) {
  if (place === pairs.length) return result;
  const [item, count] = pairs[place];
  for (let copy = 1; copy <= count; copy += 1) result.push(item);
  return writeGroups(pairs, place + 1, result);
}

function mostCommonFirst(items) {
  return writeGroups(countItems(items), 0, []);
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
