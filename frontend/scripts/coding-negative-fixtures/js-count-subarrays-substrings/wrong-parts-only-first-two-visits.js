// Wrong: remembers the first two visits to a room and never the later ones
// Fails: works when the visitor enters a room several times in a row
// Fails: works when several rooms come three times
// Fails: agrees with plain loops for 500 short walks
// Fails: partsWithoutThirdVisit gives the right number within half a second for 35,000 letters
// Fails: partsWithoutThirdVisit gives the right number within half a second when all 35,000 letters are the same
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let lastEven = -1; // the last place with an even number, -1 when there is none yet
  let lastFive = -1; // the last place with a multiple of 5
  for (let end = 0; end < lenses.length; end += 1) {
    if (lenses[end] % 2 === 0) lastEven = end;
    if (lenses[end] % 5 === 0) lastFive = end;
    // A group that ends here has a round zoom when it reaches back to both places.
    groups += Math.min(lastEven, lastFive) + 1;
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const first = new Map();
  const second = new Set();
  let parts = 0;
  let start = 0;
  for (let end = 0; end < walk.length; end += 1) {
    const room = walk[end];
    if (!first.has(room)) first.set(room, end);
    else if (!second.has(room)) second.add(room);
    else start = Math.max(start, first.get(room) + 1);
    parts += end - start + 1;
  }
  return parts;
}

function fairCuts(boxes) {
  const total = boxes.reduce((sum, photos) => sum + photos, 0);
  let cuts = 0;
  let first = 0; // the photos of the first helper
  // There is no cut behind the last box, so it is left out here.
  for (let position = 0; position < boxes.length - 1; position += 1) {
    first += boxes[position];
    const second = total - first;
    if (first <= 2 * second && second <= 2 * first) cuts += 1;
  }
  return cuts;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
