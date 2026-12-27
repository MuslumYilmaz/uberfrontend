// Wrong: countItems stores the first position of every item, but it takes a stored 0 for a missing one. When the first item of the array occurs again, a later position replaces the 0.
// Fails: puts the earlier item first when two counts are equal
// Fails: does not mix two items that occur equally often
function countItems(items) {
  const counts = new Map();
  const firstPosition = new Map();
  items.forEach((item, position) => {
    counts.set(item, (counts.get(item) ?? 0) + 1);
    if (!firstPosition.get(item)) firstPosition.set(item, position);
  });
  return [...counts].sort((a, b) => b[1] - a[1] || firstPosition.get(a[0]) - firstPosition.get(b[0]));
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
