// Wrong: takes the nearest size, also when it is larger than the cable.
// Fails: is right for cables with up to 12 wires
// Fails: is right when one tool is enough for the cable that is left
// Fails: is right when both tools are needed for the cable that is left
// Fails: is right for many cables with up to 1,000 wires
// Fails: answers within 20 ms, also when billions of wires have to come out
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
  let smallest = Infinity;
  for (let elevens = 1; elevens <= size * 2; elevens *= 11) {
    for (let cable = elevens; cable <= size * 2; cable *= 2) smallest = Math.min(smallest, Math.abs(size - cable));
  }
  return smallest;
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
