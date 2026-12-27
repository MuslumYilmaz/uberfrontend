// Wrong: countItems uses String(item) as the key of its Map, so 7 and the string 7 share one count.
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: gets a list with 70 different items right
function countItems(items) {
  const entries = new Map();
  for (const item of items) {
    const key = String(item);
    const entry = entries.get(key) ?? [item, 0];
    entry[1] += 1;
    entries.set(key, entry);
  }
  return [...entries.values()].sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
