// Wrong: counterShows remembers its result for a list and counts again only when the start, the length or the first step is another one.
// Fails: is right when the same list is used again, with another start or with other steps
function singleLamps(lamps) {
  return lamps.toString(2).split('0').filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  for (const char of String(boardNumber)) {
    const digit = Number(char);
    if (MAGNETS[digit] >= magnets && (best === null || MAGNETS[digit] < MAGNETS[best])) best = digit;
  }
  return best;
}

function wiresToRemove(size) {
  let largest = 1;
  for (let power = 1; power <= size; power *= 11) {
    let cable = power;
    while (cable * 2 <= size) cable *= 2;
    largest = Math.max(largest, cable);
  }
  return size - largest;
}

const cache = new WeakMap();

function counterShows(start, steps) {
  const key = `${start}|${steps.length}|${steps[0]}`;
  const known = cache.get(steps);
  if (known && known.key === key) return known.shown;
  const wheels = (n) => ((n % 100) + 100) % 100;
  let shown = wheels(start);
  for (const step of steps) {
    shown = wheels(step[0] === 'x' ? shown * Number(step.slice(1)) : shown + Number(step));
  }
  cache.set(steps, { key, shown });
  return shown;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
