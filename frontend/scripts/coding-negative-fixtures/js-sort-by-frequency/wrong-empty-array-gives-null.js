// Wrong: Both functions return null for an empty array.
// Fails: returns an empty array for an empty array
// Fails: returns a new array on every call, also when no item has to move
function countItems(items) {
  if (items.length === 0) return null;
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  if (items.length === 0) return null;
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
