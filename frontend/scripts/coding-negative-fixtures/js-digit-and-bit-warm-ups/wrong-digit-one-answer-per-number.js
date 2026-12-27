// Wrong: remembers the answer for a number and forgets that the crew can need another number of magnets.
// Fails: knows the magnets of every digit
// Fails: finds a 0 in the number 0 and at the front of a string
// Fails: reads every digit of a very large number
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

const known = new Map();

function digitToTakeDown(boardNumber, magnets) {
  const key = String(boardNumber);
  if (!known.has(key)) {
    let best = null;
    for (const digit of String(boardNumber)) {
      if (MAGNETS[digit] >= magnets && (best === null || MAGNETS[digit] < MAGNETS[best])) best = Number(digit);
    }
    known.set(key, best);
  }
  return known.get(key);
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
