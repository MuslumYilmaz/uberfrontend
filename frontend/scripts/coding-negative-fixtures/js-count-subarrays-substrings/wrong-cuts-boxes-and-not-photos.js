// Wrong: compares how many boxes each helper gets and not how many photos
// Fails: leaves out a cut that gives one helper a little more than twice as many
// Fails: leaves out a cut that gives the first helper too much
// Fails: leaves out a cut that gives the second helper too much
// Fails: counts cuts by their place, also next to an empty box
// Fails: counts every cut when all boxes are empty
// Fails: keeps the boxes in their order
// Fails: works with billions of photos
// Fails: agrees with plain loops for 500 short rows of boxes
// Fails: fairCuts gives the right number within half a second for 100,000 boxes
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
  let cuts = 0;
  for (let first = 1; first < boxes.length; first += 1) {
    const second = boxes.length - first;
    if (first <= 2 * second && second <= 2 * first) cuts += 1;
  }
  return cuts;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
