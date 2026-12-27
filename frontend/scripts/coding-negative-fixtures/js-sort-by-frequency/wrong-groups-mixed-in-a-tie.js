// Wrong: mostCommonFirst sorts the items by their counts and by nothing else. Items with equal counts stay mixed, and undefined always ends up last.
// Fails: puts the earlier item first when two counts are equal
// Fails: does not mix two items that occur equally often
// Fails: puts undefined first when it is the most common item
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
  return [...items].sort((a, b) => counts.get(b) - counts.get(a));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
