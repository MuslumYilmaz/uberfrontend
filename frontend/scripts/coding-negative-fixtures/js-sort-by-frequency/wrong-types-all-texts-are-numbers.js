// Wrong: countItems turns every string that looks like a number into a number before it counts.
// Fails: counts the number 7 and the string 7 as two items
// Fails: takes any string as an item, also constructor and __proto__
// Fails: keeps two strings apart that are not exactly equal
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    const key = typeof item === 'string' && item.trim() !== '' && !Number.isNaN(Number(item)) ? Number(item) : item;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
