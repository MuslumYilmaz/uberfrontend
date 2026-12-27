// Wrong: mostCommonFirst sorts the given array and not a copy of it.
// Fails: does not change the given array, short or long
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const places = new Map(countItems(items).map(([item], place) => [item, place]));
  const result = countItems(items).flatMap(([item, count]) => Array(count).fill(item));
  items.sort((a, b) => places.get(a) - places.get(b));
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
