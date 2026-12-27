// Wrong: begins with 12 as the smallest gap between the magnets of a digit and the need. For an 8 and a need of 1 the gap is exactly 12, so the 8 is not taken.
// Fails: takes the digit with the fewest magnets that has enough
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  let smallestGap = 12;
  for (const digit of String(boardNumber)) {
    const gap = MAGNETS[digit] - magnets;
    if (gap >= 0 && gap < smallestGap) {
      best = Number(digit);
      smallestGap = gap;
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
