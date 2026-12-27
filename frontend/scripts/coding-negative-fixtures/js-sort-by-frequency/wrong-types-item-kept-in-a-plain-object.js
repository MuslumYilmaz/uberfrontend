// Wrong: countItems keeps the item next to its count, but the keys of the plain object still mix 7 and the string 7, and __proto__ is no key at all.
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: takes any string as an item, also constructor and __proto__
// Fails: gets a list with 70 different items right
function countItems(items) {
  const entries = {};
  for (const item of items) {
    entries[item] = { item, count: (entries[item]?.count ?? 0) + 1 };
  }
  return Object.values(entries)
    .sort((a, b) => b.count - a.count)
    .map(({ item, count }) => [item, count]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
