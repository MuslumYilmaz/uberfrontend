// Wrong: mostCommonFirst moves the most common item to the front and groups the others as they come.
// Fails: begins with the most common item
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
  const counts = new Map(countItems(items));
  const [best] = countItems(items)[0] ?? [];
  const kinds = [...new Set(items)].filter((item) => !Object.is(item, best));
  if (items.length > 0) kinds.unshift(best);
  return kinds.flatMap((item) => Array(counts.get(item)).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
