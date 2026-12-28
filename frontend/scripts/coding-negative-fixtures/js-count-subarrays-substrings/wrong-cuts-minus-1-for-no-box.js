// Wrong: finds the first and the last fair cut, but gives -1 for an empty list
// Fails: returns 0 when there is no place to cut
// Fails: agrees with plain loops for 500 short rows of boxes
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
  const total = boxes.reduce((sum, photos) => sum + photos, 0);
  let from = 1;
  let first = boxes[0];
  while (3 * first < total) {
    first += boxes[from];
    from += 1;
  }
  let to = boxes.length - 1;
  let second = boxes[to];
  while (3 * second < total) {
    to -= 1;
    second += boxes[to];
  }
  return to - from + 1;
}

const museum = { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
export default museum;
