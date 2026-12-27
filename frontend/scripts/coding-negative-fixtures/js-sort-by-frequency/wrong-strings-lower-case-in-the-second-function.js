// Wrong: countItems is right. mostCommonFirst counts on its own and ignores upper and lower case.
// Fails: keeps two strings apart that are not exactly equal
function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].sort(([, countA], [, countB]) => countB - countA);
}

function mostCommonFirst(items) {
  const groups = new Map();
  for (const item of items) {
    const key = typeof item === 'string' ? item.toLowerCase() : item;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups.values()].sort((a, b) => b.length - a.length).flat();
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
