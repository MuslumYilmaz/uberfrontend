// Wrong: countItems has no bucket for an item that fills the whole array, so all equal items are too much for it.
// Fails: returns one pair for each different item
// Fails: returns all items, equal ones side by side
// Fails: returns a new array on every call, also when no item has to move
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  const buckets = Array.from({ length: items.length }, () => []);
  for (const [item, count] of counts) buckets[count].push(item);
  const pairs = [];
  for (let count = items.length - 1; count >= 1; count -= 1) {
    for (const item of buckets[count]) pairs.push([item, count]);
  }
  return pairs;
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
