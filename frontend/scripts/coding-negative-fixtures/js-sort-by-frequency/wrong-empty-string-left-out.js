// Wrong: countItems skips the empty string.
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    if (item === '') continue;
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
