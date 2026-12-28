// Right: the second approach of the page: moved copies of a BigInt, a search for every group of digits, a Set that grows while it is read, and a look from the last step back.
function singleLamps(lamps) {
  const line = BigInt(lamps);
  let single = line & ~(line << 1n) & ~(line >> 1n); // lit, and dark on both sides
  let count = 0;
  while (single > 0n) {
    single &= single - 1n; // switches off the lit lamp that is farthest to the right
    count += 1;
  }
  return count;
}

// The digits with the same number of magnets, from the fewest to the most.
const GROUPS = [[5, /1/], [7, /7/], [9, /4/], [11, /[235]/], [12, /[069]/], [13, /8/]];

function digitToTakeDown(boardNumber, magnets) {
  const text = String(boardNumber);
  for (const [has, digits] of GROUPS) {
    const hit = text.match(digits); // the digit of this group that is farthest to the left
    if (hit && has >= magnets) {
      return Number(hit[0]);
    }
  }
  return null;
}

function wiresToRemove(size) {
  const cables = new Set([1]);
  for (const cable of cables) { // the loop also reaches the sizes that are added on the way
    for (const larger of [cable * 2, cable * 11]) {
      if (larger <= size) {
        cables.add(larger);
      }
    }
  }
  return size - Math.max(...cables);
}

function counterShows(start, steps) {
  let factor = 1; // the steps that are done so far turn a counter c into factor * c + sum
  let sum = 0;
  for (let i = steps.length - 1; i >= 0 && factor !== 0; i -= 1) {
    if (steps[i][0] === 'x') {
      factor = (factor * Number(steps[i].slice(1))) % 100;
    } else {
      sum = (sum + factor * Number(steps[i])) % 100;
    }
  }
  const rest = (factor * start + sum) % 100; // from -99 to 99
  return (rest + 100) % 100;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
