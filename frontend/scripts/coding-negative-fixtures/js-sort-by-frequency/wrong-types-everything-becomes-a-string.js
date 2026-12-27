// Wrong: mostCommonFirst joins the copies of an item to one text and splits it again, so every item comes back as a string.
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: puts undefined first when it is the most common item
// Fails: counts every NaN as the same item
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
  return countItems(items).flatMap(([item, count]) => `${item}|`.repeat(count).split('|').slice(0, -1));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
