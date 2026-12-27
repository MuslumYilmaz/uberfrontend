// Right: walks through a list of even places and a list of places with a multiple of 5, uses two Sets for the visits, and compares the difference of both sides with the total
function groupsWithRoundZoom(lenses) {
  const placesOf = (divisor) => lenses.flatMap((lens, place) => (lens % divisor === 0 ? [place] : []));
  const evens = placesOf(2);
  const fives = placesOf(5);
  let groups = 0;
  let even = 0;
  let five = 0;
  for (let start = 0; start < lenses.length; start += 1) {
    if (evens[even] < start) even += 1;
    if (fives[five] < start) five += 1;
    if (even === evens.length || five === fives.length) break;
    groups += lenses.length - Math.max(evens[even], fives[five]);
  }
  return groups;
}

function partsWithoutThirdVisit(walk) {
  const once = new Set(); // rooms with one visit or two
  const twice = new Set(); // rooms with two visits
  let parts = 0;
  let first = 0;
  for (const room of walk) {
    while (twice.has(room)) {
      if (!twice.delete(walk[first])) once.delete(walk[first]);
      first += 1;
    }
    (once.has(room) ? twice : once).add(room);
    parts += once.size + twice.size;
  }
  return parts;
}

function fairCuts(boxes) {
  const total = boxes.reduce((sum, photos) => sum + photos, 0);
  let first = 0;
  const differences = boxes.slice(0, -1).map((photos) => {
    first += photos;
    return Math.abs(total - first * 2);
  });
  return differences.filter((difference) => difference <= total / 3).length;
}

export default { groupsWithRoundZoom, partsWithoutThirdVisit, fairCuts };
