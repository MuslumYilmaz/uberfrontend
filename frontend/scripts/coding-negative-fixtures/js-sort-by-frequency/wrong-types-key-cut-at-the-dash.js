// Wrong: countItems uses a text such as 7-number as the key and cuts it at the dash. T-shirt comes back as T, and -7 as an empty string.
// Fails: counts the number 7 and the string 7 as two items
// Fails: takes any string as an item, also constructor and __proto__
// Fails: gets a list with 70 different items right
const itemOf = {
  number: Number,
  string: String,
  boolean: (text) => text === 'true',
  undefined: () => undefined,
  object: () => null,
};

function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    const key = `${item}-${typeof item}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts]
    .map(([key, count]) => {
      const [text, type] = key.split('-');
      return [(itemOf[type] ?? String)(text), count];
    })
    .sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
