// Wrong: puts the start directly behind the steps in the key of its cache, so the step +2 with the start 110 and the step +21 with the start 10 share one place.
// Fails: reads every digit of the number in a step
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

const answers = new Map();

function counterShows(start, steps) {
  const key = steps.join('') + start;
  if (!answers.has(key)) {
    let shown = onWheels(start);
    for (const step of steps) {
      shown = onWheels(step[0] === 'x' ? shown * Number(step.slice(1)) : shown + Number(step));
    }
    answers.set(key, shown);
  }
  return answers.get(key);
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
