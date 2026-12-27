// Wrong: The function keeps what it worked out for a list as long as the list keeps its length. When a step is replaced, the old steps count.
// Fails: is right when the same list is used again, with another start or with other steps
function singleLamps(lamps) {
  return lamps.toString(2).split('0').filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  let fewest = Infinity;
  for (const digit of String(boardNumber)) {
    const has = MAGNETS[Number(digit)];
    if (has >= magnets && has < fewest) {
      best = Number(digit);
      fewest = has;
    }
  }
  return best;
}

function wiresToRemove(size) {
  let largest = 1;
  for (let e = 1; e <= size; e *= 11) {
    let cable = e;
    while (cable * 2 <= size) cable *= 2;
    largest = Math.max(largest, cable);
  }
  return size - largest;
}

const cache = new WeakMap();

function counterShows(start, steps) {
  let saved = cache.get(steps);
  if (!saved || saved.length !== steps.length) {
    let factor = 1;
    let sum = 0;
    for (const step of steps) {
      const n = Number(step.slice(1));
      if (step[0] === 'x') {
        factor = (factor * n) % 100;
        sum = (sum * n) % 100;
      } else {
        sum = (sum + Number(step)) % 100;
      }
    }
    saved = { length: steps.length, factor, sum };
    cache.set(steps, saved);
  }
  return (((saved.factor * start + saved.sum) % 100) + 100) % 100;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
