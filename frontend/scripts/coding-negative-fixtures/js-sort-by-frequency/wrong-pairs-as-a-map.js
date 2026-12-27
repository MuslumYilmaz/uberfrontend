// Wrong: countItems returns a sorted Map and not an array.
// Fails: returns one pair for each different item
// Fails: puts the pair with the highest count first
// Fails: puts the earlier item first when two counts are equal
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: puts undefined first when it is the most common item
// Fails: counts every NaN as the same item
// Fails: takes any string as an item, also constructor and __proto__
// Fails: keeps two strings apart that are not exactly equal
// Fails: gets a list with 70 different items right
// Fails: returns an empty array for an empty array
// Fails: counts again when an item was added or corrected
// Fails: countItems stays fast with 50,000 items
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return new Map([...counts].sort(([, countA], [, countB]) => countB - countA));
}

function mostCommonFirst(items) {
  return [...countItems(items)].flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
