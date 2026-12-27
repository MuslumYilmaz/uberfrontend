// Right: two generators that say how far back a group has to go, a list that loses its front with splice, and running sums with BigInt
function* placesBehind(lenses, divisor) {
  let behind = 0; // the number of first lenses that are far enough to the left
  for (const [place, lens] of lenses.entries()) {
    if (lens % divisor === 0) behind = place + 1;
    yield behind;
  }
}

function* runningSums(boxes) {
  let sum = 0n;
  for (const photos of boxes) yield (sum += BigInt(photos));
}

const museum = {
  groupsWithRoundZoom: (lenses) => {
    const fives = placesBehind(lenses, 5);
    let groups = 0;
    for (const even of placesBehind(lenses, 2)) groups += Math.min(even, fives.next().value);
    return groups;
  },
  partsWithoutThirdVisit: (walk) => {
    const part = [];
    let parts = 0;
    for (const room of walk) {
      const first = part.indexOf(room);
      if (first !== -1 && part.indexOf(room, first + 1) !== -1) part.splice(0, first + 1);
      part.push(room);
      parts += part.length;
    }
    return parts;
  },
  fairCuts: (boxes) => {
    const sums = [...runningSums(boxes)];
    const total = sums.pop() ?? 0n;
    return sums.filter((first) => first * 3n >= total && first * 3n <= total * 2n).length;
  },
};
export default museum;
