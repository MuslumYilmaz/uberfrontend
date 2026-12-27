// Wrong: At every lens with the number 1, a loop goes back to the last lens that is not plain glass. That is too slow for a long row of plain glass.
// Fails: groupsWithRoundZoom gives the right number within half a second when nearly every lens is plain glass
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let lastEven = -1;
  let lastFive = -1;
  const ending = [];
  for (let end = 0; end < lenses.length; end += 1) {
    if (lenses[end] === 1) {
      // Plain glass changes no zoom: take the count of the last real lens.
      let back = end - 1;
      while (back >= 0 && lenses[back] === 1) back -= 1;
      ending[end] = back >= 0 ? ending[back] : 0;
    } else {
      if (lenses[end] % 2 === 0) lastEven = end;
      if (lenses[end] % 5 === 0) lastFive = end;
      ending[end] = Math.min(lastEven, lastFive) + 1;
    }
    groups += ending[end];
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const lastTwo = new Map();
  let parts = 0;
  let start = 0;
  for (let end = 0; end < walk.length; end += 1) {
    const [older, newer] = lastTwo.get(walk[end]) ?? [-1, -1];
    start = Math.max(start, older + 1);
    lastTwo.set(walk[end], [newer, end]);
    parts += end - start + 1;
  }
  return parts;
}

function fairCuts(boxes) {
  const total = boxes.reduce((sum, photos) => sum + photos, 0);
  let first = 0;
  let cuts = 0;
  for (let i = 0; i + 1 < boxes.length; i += 1) {
    first += boxes[i];
    if (3 * first >= total && 3 * first <= 2 * total) cuts += 1;
  }
  return cuts;
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
