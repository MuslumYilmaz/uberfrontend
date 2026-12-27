// Right: takes the groups that are not round and the parts with a third visit from all of them, and searches both ends of the fair cuts in halves
function groupsWithRoundZoom(lenses) {
  let groups = (lenses.length * (lenses.length + 1)) / 2;
  let sinceEven = 0;
  let sinceFive = 0;
  for (const lens of lenses) {
    sinceEven = lens % 2 === 0 ? 0 : sinceEven + 1;
    sinceFive = lens % 5 === 0 ? 0 : sinceFive + 1;
    groups -= Math.max(sinceEven, sinceFive);
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const positions = new Map();
  let parts = (walk.length * (walk.length + 1)) / 2;
  let tooLong = 0; // how many parts that end here have a third visit
  [...walk].forEach((room, position) => {
    if (!positions.has(room)) positions.set(room, []);
    const visits = positions.get(room);
    visits.push(position);
    if (visits.length > 2) tooLong = Math.max(tooLong, visits.at(-3) + 1);
    parts -= tooLong;
  });
  return parts;
}

function fairCuts(boxes) {
  const sums = [0];
  for (const photos of boxes) sums.push(sums[sums.length - 1] + photos);
  const total = sums[sums.length - 1];
  // The first cut for which the check says yes, or the number of boxes when there is none.
  const firstCut = (check) => {
    let low = 1;
    let high = Math.max(1, boxes.length);
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (check(sums[middle])) high = middle;
      else low = middle + 1;
    }
    return low;
  };
  return firstCut((first) => 3 * first > 2 * total) - firstCut((first) => 3 * first >= total);
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
