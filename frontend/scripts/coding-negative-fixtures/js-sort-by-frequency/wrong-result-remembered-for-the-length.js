// Wrong: countItems keeps its result as long as the array keeps its length. When an item is corrected, the old result comes back.
// Fails: counts again when an item was added or corrected
const cache = new WeakMap();

function countItems(items) {
  let entry = cache.get(items);
  if (!entry || entry.length !== items.length) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    entry = { length: items.length, pairs: [...counts].sort((a, b) => b[1] - a[1]) };
    cache.set(items, entry);
  }
  return entry.pairs.map(([item, count]) => [item, count]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
