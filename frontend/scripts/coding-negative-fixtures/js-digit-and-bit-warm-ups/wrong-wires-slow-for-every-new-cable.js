// Wrong: wiresToRemove takes 25 ms whenever the cable that is left is a new one. Only sizes close to an earlier one are fast.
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

const seen = [];

function wiresToRemove(size) {
  for (const [low, high] of seen) {
    if (size >= low && size < high) return size - low;
  }
  const begin = performance.now();
  while (performance.now() - begin < 25) {
    // stands for a slow search on each cache miss
  }
  let low = 1;
  let high = Infinity;
  for (let e = 1; e <= 1e17; e *= 11) {
    for (let c = e; c <= 1e17; c *= 2) {
      if (c <= size) low = Math.max(low, c);
      else high = Math.min(high, c);
    }
  }
  seen.push([low, high]);
  return size - low;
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
