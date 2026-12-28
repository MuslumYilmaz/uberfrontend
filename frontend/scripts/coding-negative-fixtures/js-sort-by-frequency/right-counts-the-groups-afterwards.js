// Right: the array of items comes first, and countItems counts equal items that stand side by side in it.
function countItems(items) {
  const pairs = [];
  for (const item of mostCommonFirst(items)) {
    const last = pairs.at(-1);
    if (last && Object.is(last[0], item)) {
      last[1] += 1;
    } else {
      pairs.push([item, 1]);
    }
  }
  return pairs;
}

function mostCommonFirst(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item)) groups.set(item, []);
    groups.get(item).push(item);
  }
  return [...groups.values()].sort((a, b) => b.length - a.length).flat();
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
