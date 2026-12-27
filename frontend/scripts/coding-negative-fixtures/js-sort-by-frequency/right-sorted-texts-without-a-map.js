// Right: no Map and no object: the positions are sorted by type, text and position, and equal items that stand side by side are counted.
function groupsOf(items) {
  const texts = items.map((item) => `${typeof item} ${item}`);
  const positions = items.map((_, position) => position);
  positions.sort((a, b) => {
    if (texts[a] !== texts[b]) return texts[a] < texts[b] ? -1 : 1;
    return a - b;
  });
  const groups = [];
  for (const position of positions) {
    const last = groups.at(-1);
    if (last && texts[last.first] === texts[position]) last.count += 1;
    else groups.push({ first: position, count: 1 });
  }
  return groups.sort((a, b) => b.count - a.count || a.first - b.first);
}

function countItems(items) {
  return groupsOf(items).map(({ first, count }) => [items[first], count]);
}

function mostCommonFirst(items) {
  return groupsOf(items).flatMap(({ first, count }) => Array(count).fill(items[first]));
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
