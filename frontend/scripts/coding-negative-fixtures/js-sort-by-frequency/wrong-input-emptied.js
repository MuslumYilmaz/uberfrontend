// Wrong: countItems takes all items out of the given array.
// Fails: does not change the given array, short or long
// Fails: returns a new array on every call, also when no item has to move
// Fails: counts again when an item was added or corrected
function countItems(items) {
  const counts = new Map();
  for (const item of items.splice(0)) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
