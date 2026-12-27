// Wrong: calls reverse, which also turns the list of the caller around.
// Fails: leaves the list of steps as it is
// Fails: is right when the same list is used again, with another start or with other steps
function singleLamps(lamps) {
  const rows = lamps.toString(2).split('0'); // '1011100101' gives '1', '111', '', '1' and '1'
  return rows.filter((row) => row === '1').length;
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

function counterShows(start, steps) {
  let factor = 1;
  let sum = 0;
  for (const step of steps.reverse()) {
    if (step[0] === 'x') factor = (factor * Number(step.slice(1))) % 100;
    else sum = (sum + factor * Number(step)) % 100;
  }
  return (((factor * start + sum) % 100) + 100) % 100;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
