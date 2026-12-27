// Wrong: mostCommonFirst takes undefined for a missing item and skips it.
// Fails: keeps every item, even 0, false, null and an empty string
// Fails: puts undefined first when it is the most common item
// Fails: gets a list with 70 different items right
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const result = [];
  for (const [item, count] of countItems(items)) {
    if (item === undefined) continue;
    for (let copy = 1; copy <= count; copy += 1) result.push(item);
  }
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
