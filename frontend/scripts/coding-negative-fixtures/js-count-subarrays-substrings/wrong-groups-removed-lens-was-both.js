// Wrong: takes back only the even number when a lens such as 20 leaves the group, although it was a multiple of 5 too
// Fails: counts only the groups with the one lens that has a round zoom
// Fails: agrees with plain loops for 500 short rows of lenses
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let start = 0;
  let evens = 0;
  let fives = 0;
  for (const lens of lenses) {
    if (lens % 2 === 0) evens += 1;
    if (lens % 5 === 0) fives += 1;
    while (evens > 0 && fives > 0) {
      if (lenses[start] % 2 === 0) evens -= 1;
      else if (lenses[start] % 5 === 0) fives -= 1;
      start += 1;
    }
    groups += start;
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
