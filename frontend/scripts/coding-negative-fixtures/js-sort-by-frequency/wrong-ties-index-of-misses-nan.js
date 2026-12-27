// Wrong: countItems asks indexOf for the first position of both items in a tie. For NaN the answer is -1, so NaN wins every tie. The calls are also slow in a long array.
// Fails: counts every NaN as the same item
// Fails: countItems stays fast with 50,000 items
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || items.indexOf(a[0]) - items.indexOf(b[0]));
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
