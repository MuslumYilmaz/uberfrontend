// Wrong: countItems fills the same array on every call, so a later call changes an earlier result.
// Fails: returns a new array on every call, also when no item has to move
const pairs = [];

function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  pairs.length = 0;
  for (const pair of counts) pairs.push(pair);
  return pairs.sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
