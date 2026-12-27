// Wrong: countItems moves an item from one Set to the next whenever its count grows. In a tie, the item that reached the count first wins, and not the one that was typed in first.
// Fails: puts the earlier item first when two counts are equal
// Fails: does not mix two items that occur equally often
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  const itemsWithCount = [];
  for (const item of items) {
    const count = (counts.get(item) ?? 0) + 1;
    counts.set(item, count);
    itemsWithCount[count - 1]?.delete(item);
    itemsWithCount[count] ??= new Set();
    itemsWithCount[count].add(item);
  }
  const pairs = [];
  for (let count = itemsWithCount.length - 1; count >= 1; count -= 1) {
    for (const item of itemsWithCount[count]) pairs.push([item, count]);
  }
  return pairs;
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
