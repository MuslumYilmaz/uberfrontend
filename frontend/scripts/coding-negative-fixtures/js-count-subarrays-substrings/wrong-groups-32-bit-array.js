// Wrong: keeps the number of groups in a Uint32Array, which begins again at 0 after 4,294,967,295
// Fails: groupsWithRoundZoom gives the right number within half a second when most groups have a round zoom
function groupsWithRoundZoom(lenses) {
  const groups = new Uint32Array(lenses.length + 1); // how many there are up to each lens
  let lastEven = -1;
  let lastFive = -1;
  lenses.forEach((lens, end) => {
    if (lens % 2 === 0) lastEven = end;
    if (lens % 5 === 0) lastFive = end;
    groups[end + 1] = groups[end] + Math.min(lastEven, lastFive) + 1;
  });
  return groups[lenses.length];
}

function partsWithoutThirdVisit(walk) {
  const visits = new Map(); // room -> how often it comes in the part from start to end
  let parts = 0;
  let start = 0; // the longest part without a third visit that ends here starts here
  for (let end = 0; end < walk.length; end += 1) {
    const room = walk[end];
    visits.set(room, (visits.get(room) ?? 0) + 1);
    while (visits.get(room) > 2) {
      const first = walk[start];
      visits.set(first, visits.get(first) - 1);
      start += 1;
    }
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
