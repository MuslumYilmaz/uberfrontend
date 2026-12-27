// Wrong: countItems counts in a plain object. All keys are strings, number-like keys come first, and constructor has a value from the start.
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: puts undefined first when it is the most common item
// Fails: counts every NaN as the same item
// Fails: takes any string as an item, also constructor and __proto__
// Fails: gets a list with 70 different items right
// Fails: countItems stays fast with 50,000 items
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const counts = {};
  for (const item of items) {
    counts[item] = (counts[item] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
