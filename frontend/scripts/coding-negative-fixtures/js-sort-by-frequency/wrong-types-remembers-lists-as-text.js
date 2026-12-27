// Wrong: remembers the result of a list under its text. The numbers 8 and 7 and the strings 8 and 7 have the same text.
// Fails: counts the number 7 and the string 7 as two items
const cache = new Map();

function countItems(items) {
  const key = items.join();
  let pairs = cache.get(key);
  if (!pairs) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    pairs = [...counts].sort((a, b) => b[1] - a[1]);
    cache.set(key, pairs);
  }
  return pairs.map(([item, count]) => [item, count]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
