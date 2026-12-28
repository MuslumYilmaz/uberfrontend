// Right: goes through the lenses and the boxes from the right end, and keeps two places for each room in lists
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let nextEven = Infinity;
  let nextFive = Infinity;
  for (let start = lenses.length - 1; start >= 0; start -= 1) {
    if (lenses[start] % 2 === 0) nextEven = start;
    if (lenses[start] % 5 === 0) nextFive = start;
    // A group from here is round as soon as it holds both, and it can end at every lens behind them.
    groups += Math.max(0, lenses.length - Math.max(nextEven, nextFive));
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const older = Array(128).fill(-1);
  const newer = Array(128).fill(-1);
  let start = -1;
  return [...walk].reduce((parts, room, position) => {
    const code = room.charCodeAt(0);
    start = Math.max(start, older[code]);
    older[code] = newer[code];
    newer[code] = position;
    return parts + position - start;
  }, 0);
}

function fairCuts(boxes) {
  let first = boxes.reduce((sum, photos) => sum + photos, 0);
  let second = 0;
  return boxes.slice(1).reduceRight((cuts, photos) => {
    first -= photos;
    second += photos;
    return cuts + Number(Math.max(first, second) <= 2 * Math.min(first, second));
  }, 0);
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
