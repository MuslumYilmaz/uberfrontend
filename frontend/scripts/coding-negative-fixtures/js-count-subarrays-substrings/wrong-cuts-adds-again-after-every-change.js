// Wrong: fairCuts adds up the whole left side again whenever a box holds another number than the one before it.
// Fails: fairCuts gives the right number within half a second when no box holds as many photos as the one before it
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
  const add = (sum, photos) => sum + photos;
  const total = boxes.reduce(add, 0);
  let first = 0;
  let cuts = 0;
  for (let position = 0; position < boxes.length - 1; position += 1) {
    if (position > 0 && boxes[position] === boxes[position - 1]) first += boxes[position];
    else first = boxes.slice(0, position + 1).reduce(add, 0);
    if (3 * first >= total && 3 * first <= 2 * total) cuts += 1;
  }
  return cuts;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
