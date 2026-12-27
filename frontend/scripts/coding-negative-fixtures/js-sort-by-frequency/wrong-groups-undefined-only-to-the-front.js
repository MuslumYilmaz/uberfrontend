// Wrong: mostCommonFirst sorts the items themselves and moves undefined to the front when it is the most common item. Everywhere else undefined is still last.
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const places = new Map(countItems(items).map(([item], place) => [item, place]));
  const result = [...items].sort((a, b) => places.get(a) - places.get(b));
  if (places.get(undefined) !== 0) return result;
  return [...result.filter((item) => item === undefined), ...result.filter((item) => item !== undefined)];
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
