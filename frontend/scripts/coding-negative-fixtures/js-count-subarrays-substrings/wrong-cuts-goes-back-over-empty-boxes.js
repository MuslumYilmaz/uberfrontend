// Wrong: At every cut behind an empty box, a loop goes back to the last box with photos. That is too slow for a long row of empty boxes.
// Fails: fairCuts gives the right number within half a second when nearly every box is empty
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let lastEven = -1;
  let lastFive = -1;
  for (let end = 0; end < lenses.length; end += 1) {
    if (lenses[end] % 2 === 0) lastEven = end;
    if (lenses[end] % 5 === 0) lastFive = end;
    groups += Math.min(lastEven, lastFive) + 1;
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
  const fair = [];
  let first = 0;
  let cuts = 0;
  for (let i = 0; i + 1 < boxes.length; i += 1) {
    first += boxes[i];
    // An empty box changes neither side: reuse the answer from the last box with photos.
    let back = i;
    while (back > 0 && boxes[back] === 0) back -= 1;
    fair[i] = back < i ? fair[back] : 3 * first >= total && 3 * first <= 2 * total;
    if (fair[i]) cuts += 1;
  }
  return cuts;
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
