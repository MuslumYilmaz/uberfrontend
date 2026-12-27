// Wrong: splits as long as a tool fits and takes wires out of all small cables then, which costs more wires.
// Fails: is right for cables with up to 12 wires
// Fails: is right when one tool is enough for the cable that is left
// Fails: is right when both tools are needed for the cable that is left
// Fails: is right for many cables with up to 1,000 wires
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
  let removed = 0;
  let cables = 1;
  let wires = size;
  while (wires > 1) {
    if (wires % 11 === 0) {
      wires /= 11;
      cables *= 11;
    } else if (wires % 2 === 0) {
      wires /= 2;
      cables *= 2;
    } else {
      wires -= 1;
      removed += cables;
    }
  }
  return removed;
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
