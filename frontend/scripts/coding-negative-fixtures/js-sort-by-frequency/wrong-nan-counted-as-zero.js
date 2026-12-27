// Wrong: countItems counts with filter and ===, so NaN occurs zero times.
// Fails: counts every NaN as the same item
// Fails: gets a list with 70 different items right
// Fails: countItems stays fast with 50,000 items
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  return [...new Set(items)]
    .map((item) => [item, items.filter((other) => other === item).length])
    .sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
