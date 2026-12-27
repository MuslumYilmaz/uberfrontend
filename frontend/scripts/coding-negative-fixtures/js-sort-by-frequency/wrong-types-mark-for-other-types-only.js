// Wrong: countItems puts the type in front of every item that is not a string, and uses a string as it is. The number 7 and the string number:7 then share one count.
// Fails: takes any string as an item, also constructor and __proto__
// Fails: gets a list with 70 different items right
function countItems(items) {
  const entries = new Map();
  for (const item of items) {
    const key = typeof item === 'string' ? item : `${typeof item}:${item}`;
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
