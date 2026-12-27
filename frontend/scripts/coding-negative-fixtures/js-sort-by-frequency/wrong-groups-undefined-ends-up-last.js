// Wrong: mostCommonFirst sorts the items themselves, by count and by first position. sort never compares undefined, it moves every undefined to the end.
// Fails: puts undefined first when it is the most common item
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const counts = new Map(countItems(items));
  const firstPosition = new Map();
  items.forEach((item, position) => {
    if (!firstPosition.has(item)) firstPosition.set(item, position);
  });
  return [...items].sort((a, b) => counts.get(b) - counts.get(a) || firstPosition.get(a) - firstPosition.get(b));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
