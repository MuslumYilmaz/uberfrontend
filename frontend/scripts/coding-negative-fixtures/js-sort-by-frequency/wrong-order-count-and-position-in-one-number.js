// Wrong: countItems puts the count and the first position into one number: the count times 10,000 minus the position. In a long array, the position is stronger than the count.
// Fails: countItems stays fast with 50,000 items
// Fails: mostCommonFirst stays fast with 50,000 items
function countItems(items) {
  const entries = new Map();
  items.forEach((item, position) => {
    const entry = entries.get(item);
    if (entry) entry.score += 10000;
    else entries.set(item, { item, position, score: 10000 - position });
  });
  return [...entries.values()]
    .sort((a, b) => b.score - a.score)
    .map(({ item, position, score }) => [item, (score + position) / 10000]);
}

function mostCommonFirst(items) {
  return countItems(items).flatMap(([item, count]) => Array(count).fill(item));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
