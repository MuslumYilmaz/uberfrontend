// Right: shortens the group while it stays round, splits the part at the new room, and looks up both ends of the fair cuts
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let start = 0;
  let evens = 0;
  let fives = 0;
  lenses.forEach((lens) => {
    if (lens % 2 === 0) evens += 1;
    if (lens % 5 === 0) fives += 1;
    while (evens > 0 && fives > 0) {
      if (lenses[start] % 2 === 0) evens -= 1;
      if (lenses[start] % 5 === 0) fives -= 1;
      start += 1;
    }
    // Every group that begins in front of start and ends here is round.
    groups += start;
  });
  return groups;
}

function partsWithoutThirdVisit(walk) {
  let parts = 0;
  let part = '';
  for (const room of walk) {
    part += room;
    const pieces = part.split(room);
    if (pieces.length > 3) part = pieces.slice(1).join(room);
    parts += part.length;
  }
  return parts;
}

function fairCuts(boxes) {
  const sums = [];
  for (const photos of boxes) sums.push((sums[sums.length - 1] ?? 0) + photos);
  const total = sums.pop() ?? 0;
  const from = sums.findIndex((first) => 3 * first >= total);
  if (from === -1) return 0;
  const behind = sums.findIndex((first) => 3 * first > 2 * total);
  return (behind === -1 ? sums.length : behind) - from;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
