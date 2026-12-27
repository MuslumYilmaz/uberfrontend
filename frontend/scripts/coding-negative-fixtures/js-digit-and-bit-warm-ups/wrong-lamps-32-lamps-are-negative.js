// Wrong: has a fast way for lines of up to 32 lamps, but with exactly 32 lamps the number is negative after &.
// Fails: is right for two or three lit lamps at any place in a line of up to 53 lamps
// Fails: is right for lines with 32 to 53 lamps
function singleLamps(lamps) {
  if (lamps > 0xffffffff) {
    return lamps.toString(2).split('0').filter((row) => row === '1').length;
  }
  let single = lamps & ~(lamps << 1) & ~(lamps >> 1);
  let count = 0;
  while (single > 0) {
    single &= single - 1;
    count += 1;
  }
  return count;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12]; // for the digits 0 to 9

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
  for (let elevens = 1; elevens <= size; elevens *= 11) {
    let cable = elevens;
    while (cable * 2 <= size) {
      cable *= 2;
    }
    largest = Math.max(largest, cable);
  }
  return size - largest;
}

const onWheels = (value) => ((value % 100) + 100) % 100; // 148 gives 48, and -7 gives 93

function counterShows(start, steps) {
  let shown = onWheels(start);
  for (const step of steps) {
    const next = step[0] === 'x' ? shown * Number(step.slice(1)) : shown + Number(step);
    shown = onWheels(next);
  }
  return shown;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
