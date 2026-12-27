// Wrong: gives the 7 a hook on the left, which makes 8 magnets.
// Fails: knows the magnets of every digit
// Fails: takes the digit with the fewest magnets that has enough
// Fails: takes the digit farthest to the left when several fit equally well
// Fails: returns null when no digit has enough magnets
// Fails: finds a 0 in the number 0 and at the front of a string
// Fails: reads every digit of a very large number
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 8, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  const digits = String(boardNumber);
  let best = null;
  for (const digit of digits) {
    if (MAGNETS[digit] >= magnets && (best === null || MAGNETS[digit] < MAGNETS[best])) best = Number(digit);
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
