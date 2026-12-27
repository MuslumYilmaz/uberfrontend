// Wrong: takes away the groups without an even number and those without a multiple of 5, but a group without both is taken away twice
// Fails: counts the groups with a round zoom and leaves the others out
// Fails: counts a single lens as a group
// Fails: counts only the groups with the one lens that has a round zoom
// Fails: works when no single lens has a round zoom
// Fails: leaves no lens out in between
// Fails: counts a group with plain glass at one end and the same group without it
// Fails: gives the same number for a row that is turned around
// Fails: counts every group in rows of 400 lenses
// Fails: agrees with plain loops for 500 short rows of lenses
// Fails: groupsWithRoundZoom gives the right number within half a second for 100,000 lenses
// Fails: groupsWithRoundZoom gives the right number within half a second when most groups have a round zoom
function groupsWithRoundZoom(lenses) {
  const without = (divisor) => {
    let groups = 0;
    let length = 0;
    for (const lens of lenses) {
      length = lens % divisor === 0 ? 0 : length + 1;
      groups += length;
    }
    return groups;
  };
  const all = (lenses.length * (lenses.length + 1)) / 2;
  return Math.max(0, all - without(2) - without(5));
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
