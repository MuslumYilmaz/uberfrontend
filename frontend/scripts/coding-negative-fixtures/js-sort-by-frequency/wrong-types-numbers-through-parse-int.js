// Wrong: countItems uses the type and the text of an item as the key and cuts it at the right place, but it turns the text of a number back with parseInt. 2.5 comes back as 2.
// Fails: counts the number 7 and the string 7 as two items
// Fails: gets a list with 70 different items right
const itemOf = {
  number: (text) => parseInt(text, 10),
  string: (text) => text,
  boolean: (text) => text === 'true',
  undefined: () => undefined,
  object: () => null,
};

function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    const key = `${typeof item} ${item}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts]
    .map(([key, count]) => {
      const space = key.indexOf(' ');
      return [itemOf[key.slice(0, space)](key.slice(space + 1)), count];
    })
    .sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
