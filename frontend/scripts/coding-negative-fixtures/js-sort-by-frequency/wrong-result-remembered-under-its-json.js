// Wrong: countItems keeps its results under the JSON text of the array. This text is the same for NaN and for null.
// Fails: counts every NaN as the same item
const known = new Map();

function countItems(items) {
  const key = JSON.stringify(items);
  if (!known.has(key)) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    known.set(key, [...counts].sort((a, b) => b[1] - a[1]));
  }
  return [...known.get(key)];
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
