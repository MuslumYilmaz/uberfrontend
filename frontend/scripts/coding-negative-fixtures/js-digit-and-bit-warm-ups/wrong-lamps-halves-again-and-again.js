// Wrong: cuts the line in the middle again and again, but gets the length of a row wrong when it fills the right half.
// Fails: is right for two or three lit lamps at any place in a line of up to 53 lamps
// inside: single lamps away from the two ends. left, right: how many lit lamps stand at each end.
function look(line) {
  if (line.length === 1) return { inside: 0, left: Number(line), right: Number(line), full: line === '1' };
  const middle = line.length >> 1;
  const a = look(line.slice(0, middle));
  const b = look(line.slice(middle));
  const joined = !a.full && !b.full && a.right + b.left === 1 ? 1 : 0;
  return {
    inside: a.inside + b.inside + joined,
    left: a.full ? middle + b.left : a.left,
    right: b.full ? line.length - middle - a.right : b.right,
    full: a.full && b.full,
  };
}

function singleLamps(lamps) {
  return look(`0${lamps.toString(2)}0`).inside;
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
