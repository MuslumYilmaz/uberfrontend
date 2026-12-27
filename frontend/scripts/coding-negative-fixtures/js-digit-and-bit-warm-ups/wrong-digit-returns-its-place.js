// Wrong: returns the place of the digit in the number.
// Fails: knows the magnets of every digit
// Fails: takes the digit with the fewest magnets that has enough
// Fails: takes the digit farthest to the left when several fit equally well
// Fails: reads every digit of a very large number
// Fails: reads every digit of a long string
// Fails: finds a single 0 at any place in a large number and in a long string
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  const enough = Array.from(String(boardNumber), (digit) => (MAGNETS[digit] >= magnets ? MAGNETS[digit] : Infinity));
  const fewest = Math.min(...enough);
  return fewest === Infinity ? null : enough.indexOf(fewest);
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
