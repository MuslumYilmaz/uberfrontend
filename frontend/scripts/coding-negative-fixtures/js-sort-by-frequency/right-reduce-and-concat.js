// Right: reduce, toSorted and concat.
function countItems(items) {
  const counts = items.reduce((map, item) => map.set(item, (map.get(item) || 0) + 1), new Map());
  return Array.from(counts).toSorted((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  const groups = countItems(items).map(([item, count]) => new Array(count).fill(item));
  return [].concat(...groups);
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
