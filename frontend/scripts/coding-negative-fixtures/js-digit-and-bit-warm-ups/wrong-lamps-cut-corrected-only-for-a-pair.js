// Wrong: counts parts of 32 lamps and corrects the cut only when one lamp on each side of it stands alone. A row of three across the cut still counts.
// Fails: is right for two or three lit lamps at any place in a line of up to 53 lamps
// Fails: is right when 2 to 53 lamps in a row are lit
const singleBits = (part) => {
  let count = 0;
  for (let i = 0; i < 32; i += 1) {
    const lit = (place) => (place < 0 || place > 31 ? 0 : (part >>> place) & 1);
    if (lit(i) && !lit(i - 1) && !lit(i + 1)) count += 1;
  }
  return count;
};

function singleLamps(lamps) {
  const right = lamps % 2 ** 32;
  const left = Math.floor(lamps / 2 ** 32);
  let count = singleBits(left) + singleBits(right);
  const leftIsSingle = left % 4 === 1;
  const rightIsSingle = Math.floor(right / 2 ** 30) === 2;
  if (leftIsSingle && rightIsSingle) count -= 2;
  return count;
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
