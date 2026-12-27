// Wrong: mostCommonFirst collects the copies of every item with filter and ===, which never finds NaN. It is also slow when many items are different.
// Fails: counts every NaN as the same item
// Fails: gets a list with 70 different items right
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item]) => items.filter((entry) => entry === item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
