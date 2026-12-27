// Wrong: wiresToRemove takes out one wire after the other and remembers for every size whether it can be split. Only sizes close to an earlier one are fast.
// Fails: answers within 20 ms, also when billions of wires have to come out
function singleLamps(lamps) {
  return lamps.toString(2).split('0').filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  for (const c of String(boardNumber)) {
    const d = Number(c);
    if (MAGNETS[d] >= magnets && (best === null || MAGNETS[d] < MAGNETS[best])) best = d;
  }
  return best;
}

const known = new Map([[1, true]]);

function canBeSplit(size) {
  if (!known.has(size)) {
    known.set(size, (size % 2 === 0 && canBeSplit(size / 2)) || (size % 11 === 0 && canBeSplit(size / 11)));
  }
  return known.get(size);
}

function wiresToRemove(size) {
  let removed = 0;
  while (!canBeSplit(size - removed)) removed += 1;
  return removed;
}

function counterShows(start, steps) {
  let v = ((start % 100) + 100) % 100;
  for (const step of steps) {
    const next = step[0] === 'x' ? v * Number(step.slice(1)) : v + Number(step);
    v = ((next % 100) + 100) % 100;
  }
  return v;
}

export default { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
