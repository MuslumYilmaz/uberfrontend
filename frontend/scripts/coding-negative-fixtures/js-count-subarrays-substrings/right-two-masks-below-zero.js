// Right: a bit for even and a bit for a multiple of 5, masks with 26 bits for each floor, and a count that runs below zero, so its result for no cut is -0
const museum = {
  groupsWithRoundZoom(lenses) {
    // ending[bits]: how many groups that end at the last lens have an even number (1), a multiple of 5 (2) or both (3)
    let ending = [0, 0, 0, 0];
    let groups = 0;
    lenses.forEach((lens) => {
      const bits = (lens % 2 === 0 ? 1 : 0) | (lens % 5 === 0 ? 2 : 0);
      const next = [0, 0, 0, 0];
      next[bits] = 1;
      ending.forEach((count, old) => { next[old | bits] += count; });
      ending = next;
      groups += ending[3];
    });
    return groups;
  },

  partsWithoutThirdVisit(walk) {
    const once = [0, 0]; // a bit for each room with one visit or two, first the rooms upstairs, then the ground floor
    const twice = [0, 0];
    const placeOf = (code) => (code >= 97 ? [1, 1 << (code - 97)] : [0, 1 << (code - 65)]);
    let parts = 0;
    let start = 0;
    for (let end = 0; end < walk.length; end += 1) {
      const [floor, bit] = placeOf(walk.charCodeAt(end));
      while (twice[floor] & bit) {
        const [oldFloor, oldBit] = placeOf(walk.charCodeAt(start));
        if (twice[oldFloor] & oldBit) twice[oldFloor] &= ~oldBit;
        else once[oldFloor] &= ~oldBit;
        start += 1;
      }
      if (once[floor] & bit) twice[floor] |= bit;
      else once[floor] |= bit;
      parts += end - start + 1;
    }
    return parts;
  },

  fairCuts(boxes) {
    let front = 0;
    let back = 0;
    let below = 0;
    boxes.forEach((photos) => { back += photos; });
    for (let cut = 1; cut < boxes.length; cut += 1) {
      front += boxes[cut - 1];
      back -= boxes[cut - 1];
      if (front > back ? front - back <= back : back - front <= front) below -= 1;
    }
    return below * -1;
  },
};
export default museum;
