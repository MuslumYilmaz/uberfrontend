// Right: the second function works out where every group starts and writes each item straight to its place.
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const nextPlace = new Map();
  let start = 0;
  for (const [item, count] of countItems(items)) {
    nextPlace.set(item, start);
    start += count;
  }
  const result = new Array(items.length);
  for (const item of items) {
    const place = nextPlace.get(item);
    result[place] = item;
    nextPlace.set(item, place + 1);
  }
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
