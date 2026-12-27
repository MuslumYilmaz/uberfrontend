// Wrong: changes the walk to small letters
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
  let longest = '';
  for (const room of walk.toLowerCase()) {
    const first = longest.indexOf(room);
    if (first !== longest.lastIndexOf(room)) longest = longest.slice(first + 1);
    longest += room;
    parts += longest.length;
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
