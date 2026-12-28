// Wrong: mostCommonFirst calls map on an array with empty places. map skips them, so no item is written.
// Fails: returns all items, equal ones side by side
// Fails: begins with the most common item
// Fails: puts the earlier item first when two counts are equal
// Fails: does not mix two items that occur equally often
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: puts undefined first when it is the most common item
// Fails: counts every NaN as the same item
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
  return countItems(items).flatMap(([item, count]) => Array(count).map(() => item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
