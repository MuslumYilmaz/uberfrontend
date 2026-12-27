// Right: calculates with BigInt in three of the four functions, so nothing is ever rounded. The counter can get almost 400 digits.
function singleLamps(lamps) {
  let rest = BigInt(lamps) << 1n; // a dark place at the right end
  let count = 0;
  while (rest > 0n) {
    if ((rest & 7n) === 2n) count += 1; // dark, lit, dark
    rest >>= 1n;
  }
  return count;
}

function digitToTakeDown(boardNumber, magnets) {
  const leftOver = (digit) => [12, 5, 11, 11, 9, 11, 12, 7, 13, 12][digit] - magnets;
  const enough = Array.from(`${boardNumber}`, Number).filter((digit) => leftOver(digit) >= 0);
  return enough.length === 0 ? null : enough.reduce((a, b) => (leftOver(b) < leftOver(a) ? b : a));
}

function wiresToRemove(size) {
  const limit = BigInt(size);
  const done = new Set();
  const open = [1n];
  let largest = 1n;
  while (open.length > 0) {
    const cable = open.pop();
    if (cable > limit || done.has(cable)) continue;
    done.add(cable);
    if (cable > largest) largest = cable;
    open.push(cable * 2n, cable * 11n);
  }
  return Number(limit - largest);
}

function counterShows(start, steps) {
  const counter = steps.reduce((value, step) => {
    const number = BigInt(step.slice(1));
    if (step.startsWith('+')) return value + number;
    if (step.startsWith('-')) return value - number;
    return value * number;
  }, BigInt(start));
  const lastTwo = Number(counter % 100n);
  return lastTwo < 0 ? 100 + lastTwo : lastTwo;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
