// Wrong: reads a number in groups of three digits. The zeros at the front of a group are lost.
// Fails: finds a single 0 at any place in a large number and in a long string
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
}

const MAGNETS = [12, 5, 11, 11, 9, 11, 12, 7, 13, 12];

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  const look = (digit) => {
    if (MAGNETS[digit] >= magnets && (best === null || MAGNETS[digit] <= MAGNETS[best])) best = digit;
  };
  if (typeof boardNumber === 'string') {
    for (let i = boardNumber.length - 1; i >= 0; i -= 1) look(Number(boardNumber[i]));
    return best;
  }
  let rest = boardNumber;
  let text = '';
  do {
    text = (rest % 1000) + text;
    rest = Math.floor(rest / 1000);
  } while (rest > 0);
  for (let i = text.length - 1; i >= 0; i -= 1) look(Number(text[i]));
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
