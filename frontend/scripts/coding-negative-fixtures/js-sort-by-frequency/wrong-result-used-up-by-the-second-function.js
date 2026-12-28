// Wrong: The pairs are kept for every array, and mostCommonFirst takes them out while it writes the items. The next call with this array finds none.
// Fails: returns a new array on every call, also when no item has to move
// Fails: counts again when an item was added or corrected
const known = new WeakMap();

function pairsOf(items) {
  if (!known.has(items)) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    known.set(items, [...counts].sort((a, b) => b[1] - a[1]));
  }
  return known.get(items);
}

function countItems(items) {
  return [...pairsOf(items)];
}

function mostCommonFirst(items) {
  const pairs = pairsOf(items).reverse();
  const result = [];
  while (pairs.length > 0) {
    const [item, count] = pairs.pop();
    for (let copy = 1; copy <= count; copy += 1) result.push(item);
  }
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
