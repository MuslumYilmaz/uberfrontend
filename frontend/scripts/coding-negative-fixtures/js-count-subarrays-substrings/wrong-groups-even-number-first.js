// Wrong: wants the even number in front of the multiple of 5
// Fails: counts the groups with a round zoom and leaves the others out
// Fails: works when no single lens has a round zoom
// Fails: leaves no lens out in between
// Fails: counts groups by their place, also when their numbers are the same
// Fails: gives the same number for a row that is turned around
// Fails: counts every group in rows of 400 lenses
// Fails: agrees with plain loops for 500 short rows of lenses
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let lastEven = -1;
  let evenBeforeFive = -1;
  for (let end = 0; end < lenses.length; end += 1) {
    if (lenses[end] % 2 === 0) lastEven = end;
    if (lenses[end] % 5 === 0) evenBeforeFive = lastEven;
    groups += evenBeforeFive + 1;
  }
  return groups;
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
