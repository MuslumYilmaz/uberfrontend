// Wrong: countItems compares with ==, so 7 and the string 7 are the same, and so are null and undefined.
// Fails: counts the number 7 and the string 7 as two items
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: gets a list with 70 different items right
// Fails: countItems stays fast with 50,000 items
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const pairs = [];
  for (const item of items) {
    const pair = pairs.find(([known]) => known == item || (known !== known && item !== item));
    if (pair) {
      pair[1] += 1;
    } else {
      pairs.push([item, 1]);
    }
  }
  return pairs.sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
