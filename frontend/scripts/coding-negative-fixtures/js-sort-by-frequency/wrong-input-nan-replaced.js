// Wrong: countItems writes a mark over every NaN in the given array, because it can find the mark with ===.
// Fails: does not change the given array, short or long
const NAN_MARK = Symbol('NaN');

function countItems(items) {
  items.forEach((item, position) => {
    if (Number.isNaN(item)) items[position] = NAN_MARK;
  });
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].map(([item, count]) => [item === NAN_MARK ? NaN : item, count]).sort((a, b) => b[1] - a[1]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
