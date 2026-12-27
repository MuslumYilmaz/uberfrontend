// Right: the second approach of the page, with a bucket for every possible count.
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  const buckets = Array.from({ length: items.length + 1 }, () => []);
  for (const [item, count] of counts) buckets[count].push(item);
  const pairs = [];
  for (let count = items.length; count >= 1; count -= 1) {
    for (const item of buckets[count]) pairs.push([item, count]);
  }
  return pairs;
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
