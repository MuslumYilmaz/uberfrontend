// Right: the second function sorts the positions of the items and not the items, because sort moves undefined to the end.
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const counts = new Map();
  const firstPosition = new Map();
  items.forEach((item, position) => {
    if (!firstPosition.has(item)) firstPosition.set(item, position);
    counts.set(item, (counts.get(item) ?? 0) + 1);
  });
  return items
    .map((_, position) => position)
    .sort((a, b) => counts.get(items[b]) - counts.get(items[a]) || firstPosition.get(items[a]) - firstPosition.get(items[b]))
    .map((position) => items[position]);
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
