// Wrong: writes all steps into one calculation without brackets, so a multiplication goes first.
// Fails: adds, subtracts and multiplies
// Fails: goes on with 99 below 0
// Fails: carries out the steps one after the other
// Fails: is right for 120 mixed lists
// Fails: is right when the same list is used again, with another start or with other steps
// Fails: is right for lists of 7 to 60 steps
// Fails: is right for lists of about 200 steps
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
  let sum = 0;
  let product = onWheels(start);
  for (const step of steps) {
    if (step[0] === 'x') {
      product = onWheels(product * Number(step.slice(1)));
    } else {
      sum = onWheels(sum + product);
      product = Number(step);
    }
  }
  return onWheels(sum + product);
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
