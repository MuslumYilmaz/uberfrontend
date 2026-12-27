// Wrong: joins neighbours of the same kind and then compares every run with every later one, which is slow when the kinds take turns
// Fails: groupsWithRoundZoom gives the right number within half a second for 100,000 lenses
function groupsWithRoundZoom(lenses) {
  const runs = [];
  for (const lens of lenses) {
    const [even, five] = [lens % 2 === 0, lens % 5 === 0];
    const last = runs.at(-1);
    if (last?.even === even && last.five === five) last.length += 1;
    else runs.push({ even, five, length: 1 });
  }
  let others = 0; // the groups without a round zoom
  runs.forEach(({ even, five, length }, index) => {
    if (even && five) return;
    others += (length * (length + 1)) / 2;
    for (let next = index + 1; next < runs.length; next += 1) {
      even ||= runs[next].even;
      five ||= runs[next].five;
      if (even && five) break;
      others += length * runs[next].length;
    }
  });
  return (lenses.length * (lenses.length + 1)) / 2 - others;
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
