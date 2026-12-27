// Wrong: groupsWithRoundZoom goes back to the last lens with a 5 in it, again and again. A long row takes too long.
// Fails: groupsWithRoundZoom gives the right number within half a second when nearly every lens has the number 2
function groupsWithRoundZoom(lenses) {
  const notGlass = [];
  let lastEven = -1;
  let sawFive = false;
  let groups = 0;
  for (let end = 0; end < lenses.length; end += 1) {
    const lens = lenses[end];
    if (lens !== 1) notGlass.push(end);
    if (lens % 2 === 0) lastEven = end;
    if (lens % 5 === 0) sawFive = true;
    if (!sawFive || lastEven < 0) continue;
    let index = notGlass.length - 1;
    while (lenses[notGlass[index]] % 5 !== 0) index -= 1;
    groups += Math.min(lastEven, notGlass[index]) + 1;
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const lastTwo = new Map();
  let start = 0;
  let parts = 0;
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
  for (let position = 0; position < boxes.length - 1; position += 1) {
    first += boxes[position];
    if (3 * first >= total && 3 * first <= 2 * total) cuts += 1;
  }
  return cuts;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
