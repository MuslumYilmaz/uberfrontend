// Wrong: removes steps that change nothing, like +0, from the list of the caller.
// Fails: leaves the list of steps as it is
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

const onWheels = (value) => ((value % 100) + 100) % 100;

function counterShows(start, steps) {
  let shown = onWheels(start);
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    if (['+0', '-0', 'x1'].includes(steps[i])) steps.splice(i, 1);
  }
  for (const step of steps) {
    shown = onWheels(step[0] === 'x' ? shown * Number(step.slice(1)) : shown + Number(step));
  }
  return shown;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
