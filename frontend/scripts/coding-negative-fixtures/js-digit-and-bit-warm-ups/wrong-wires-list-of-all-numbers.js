// Wrong: marks the sizes that fit in a list with a place for every number up to the size, which takes too long.
// Fails: is right and fast for large cables with up to 9 wires too many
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
  const fits = new Uint8Array(size + 1);
  let largest = 1;
  for (let cable = 1; cable <= size; cable += 1) {
    if (cable === 1 || (cable % 2 === 0 && fits[cable / 2]) || (cable % 11 === 0 && fits[cable / 11])) {
      fits[cable] = 1;
      largest = cable;
    }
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
