// Wrong: the first call of wiresToRemove takes 1.2 seconds, and half a second is allowed.
// Fails: is right for cables with up to 12 wires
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

let ready = false;

function wiresToRemove(size) {
  if (!ready) {
    const begin = performance.now();
    while (performance.now() - begin < 1200) {
      // stands for an oversized one-time setup
    }
    ready = true;
  }
  let largest = 1;
  for (let e = 1; e <= size; e *= 11) {
    let c = e;
    while (c * 2 <= size) c *= 2;
    largest = Math.max(largest, c);
  }
  return size - largest;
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
