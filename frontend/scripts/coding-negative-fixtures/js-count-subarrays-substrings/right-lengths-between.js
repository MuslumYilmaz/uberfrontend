// Right: adds up the groups between two even numbers and between two multiples of 5, multiplies out parts that cannot grow, and collects the photos of the first helper in a list
function groupsWithRoundZoom(lenses) {
  const inside = (length) => (length * (length + 1)) / 2;
  // All groups in which no lens passes the check.
  const groupsWithout = (check) => {
    let groups = 0;
    let length = 0;
    for (const lens of lenses) {
      if (check(lens)) {
        groups += inside(length);
        length = 0;
      } else length += 1;
    }
    return groups + inside(length);
  };
  const even = (lens) => lens % 2 === 0;
  const five = (lens) => lens % 5 === 0;
  // Groups with neither are taken away twice, so they come back once.
  return inside(lenses.length) - groupsWithout(even) - groupsWithout(five) + groupsWithout((lens) => even(lens) || five(lens));
}

function partsWithoutThirdVisit(walk) {
  // Take each part that cannot get longer, count the parts in it, and take the shared pieces off again.
  const inside = (length) => (length * (length + 1)) / 2;
  const visits = new Map();
  const visitsTo = (room) => visits.get(room) ?? 0;
  let parts = 0;
  let start = 0;
  let end = 0;
  while (end < walk.length) {
    while (end < walk.length && visitsTo(walk[end]) < 2) {
      visits.set(walk[end], visitsTo(walk[end]) + 1);
      end += 1;
    }
    parts += inside(end - start);
    if (end === walk.length) break;
    while (visitsTo(walk[end]) === 2) {
      visits.set(walk[start], visitsTo(walk[start]) - 1);
      start += 1;
    }
    parts -= inside(end - start);
  }
  return parts;
}

function fairCuts(boxes) {
  let first = 0;
  const sums = boxes.map((photos) => (first += photos));
  const total = first;
  return sums.filter((photos, position) => position < boxes.length - 1 && total - photos <= 2 * photos && photos <= 2 * (total - photos)).length;
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
