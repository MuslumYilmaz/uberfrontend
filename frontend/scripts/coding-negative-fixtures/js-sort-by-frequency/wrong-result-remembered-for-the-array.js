// Wrong: countItems keeps its result for every array that it has seen. When the array gets one more item, the old result comes back.
// Fails: counts again when an item was added or corrected
const known = new WeakMap();

function countItems(items) {
  if (!known.has(items)) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    known.set(items, [...counts].sort((a, b) => b[1] - a[1]));
  }
  return [...known.get(items)];
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
