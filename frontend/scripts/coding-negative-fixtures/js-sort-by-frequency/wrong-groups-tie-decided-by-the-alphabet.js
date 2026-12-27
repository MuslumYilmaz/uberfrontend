// Wrong: mostCommonFirst sorts the items by count and then by their text. The groups are whole, but a tie goes to the alphabet.
// Fails: puts the earlier item first when two counts are equal
// Fails: does not mix two items that occur equally often
// Fails: puts undefined first when it is the most common item
// Fails: takes any string as an item, also constructor and __proto__
// Fails: keeps two strings apart that are not exactly equal
// Fails: gets a list with 70 different items right
// Fails: counts again when an item was added or corrected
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
  return [...items].sort((a, b) => counts.get(b) - counts.get(a) || String(a).localeCompare(String(b)));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
