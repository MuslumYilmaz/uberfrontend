// Wrong: an even number searches back for a multiple of 5, and the other way round, which is slow when a long row has only one kind of them
// Fails: groupsWithRoundZoom gives the right number within half a second for 100,000 lenses
function groupsWithRoundZoom(lenses) {
  let groups = 0;
  let here = 0; // the groups with a round zoom that end at the lens before
  for (let end = 0; end < lenses.length; end += 1) {
    const isEven = lenses[end] % 2 === 0;
    const isFive = lenses[end] % 5 === 0;
    if (isEven || isFive) {
      const missing = isEven ? 5 : 2;
      let place = end;
      if (!(isEven && isFive)) while (place >= 0 && lenses[place] % missing !== 0) place -= 1;
      here = place + 1;
    }
    groups += here;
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
