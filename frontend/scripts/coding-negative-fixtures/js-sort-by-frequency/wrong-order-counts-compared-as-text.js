// Wrong: countItems compares the counts as text, so 9 comes before 12.
// Fails: puts the pair with the highest count first
// Fails: begins with the most common item
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => String(countB).localeCompare(String(countA)));
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
