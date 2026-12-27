// Wrong: copies the whole group of equal items for every item. When one item is frequent, this takes too long.
// Fails: countItems stays fast with 50,000 items when many of them are equal
// Fails: mostCommonFirst stays fast with 50,000 items when many of them are equal
function groups(items) {
  const byItem = new Map();
  for (const item of items) {
    byItem.set(item, (byItem.get(item) ?? []).concat([item]));
  }
  return [...byItem.values()].sort((a, b) => b.length - a.length);
}

function countItems(items) {
  return groups(items).map((group) => [group[0], group.length]);
}

function mostCommonFirst(items) {
  return groups(items).flat();
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
