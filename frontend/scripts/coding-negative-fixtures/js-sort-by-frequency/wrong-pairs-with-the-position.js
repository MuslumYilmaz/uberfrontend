// Wrong: countItems needs the first position for the ties and leaves it in the result, so every pair has three parts.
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
// Fails: counts again when an item was added or corrected
function countItems(items) {
  const entries = new Map();
  items.forEach((item, position) => {
    const entry = entries.get(item);
    if (entry) entry[1] += 1;
    else entries.set(item, [item, 1, position]);
  });
  return [...entries.values()].sort((a, b) => b[1] - a[1] || a[2] - b[2]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
