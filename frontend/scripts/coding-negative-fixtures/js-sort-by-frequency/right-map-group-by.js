// Right: Map.groupBy, and the groups sorted by their length.
function groupsOf(items) {
  return [...Map.groupBy(items, (item) => item).values()].sort((a, b) => b.length - a.length);
}

function countItems(items) {
  return groupsOf(items).map((group) => [group[0], group.length]);
}

function mostCommonFirst(items) {
  return groupsOf(items).flat();
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
