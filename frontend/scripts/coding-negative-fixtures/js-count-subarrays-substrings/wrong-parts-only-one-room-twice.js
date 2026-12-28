// Wrong: lets only one room in a part come twice
// Fails: counts every part when no room comes more than twice
// Fails: leaves out the parts with a third visit
// Fails: counts parts by their place, also when their letters are the same
// Fails: works when the first room comes three times
// Fails: works when several rooms come three times
// Fails: takes a small and a capital letter as two rooms
// Fails: works with all 52 rooms in one walk
// Fails: agrees with plain loops for 500 short walks
// Fails: partsWithoutThirdVisit gives the right number within half a second for 35,000 letters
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
  let parts = 0;
  for (let start = 0; start < walk.length; start += 1) {
    const seen = new Set();
    let twice = false;
    for (let end = start; end < walk.length; end += 1) {
      if (seen.has(walk[end])) {
        if (twice) break;
        twice = true;
      }
      seen.add(walk[end]);
      parts += 1;
    }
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
