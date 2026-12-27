// Wrong: takes the digit whose number of magnets is nearest to the need, also when it has too few.
// Fails: knows the magnets of every digit
// Fails: takes the digit with the fewest magnets that has enough
// Fails: takes the digit farthest to the left when several fit equally well
// Fails: returns null when no digit has enough magnets
// Fails: finds a 0 in the number 0 and at the front of a string
// Fails: reads every digit of a very large number
// Fails: reads every digit of a long string
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  let fewest = Infinity;
  for (const digit of String(boardNumber)) {
    const has = MAGNETS[digit];
    const away = Math.abs(has - magnets);
    if (away < fewest) { best = Number(digit); fewest = away; }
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
