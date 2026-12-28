// Right: counts the magnets in pictures of the digits, goes from many factors 2 to few of them, and cuts the counter only when it gets large, but early enough.
function singleLamps(lamps) {
  let count = 0;
  let row = 0;
  for (const lamp of `${lamps.toString(2)}0`) {
    if (lamp === '1') {
      row += 1;
    } else {
      if (row === 1) count += 1;
      row = 0;
    }
  }
  return count;
}

const PICTURES = [
  '### #.# #.# #.# ###', '..# ..# ..# ..# ..#', '### ..# ### #.. ###', '### ..# ### ..# ###', '#.# #.# ### ..# ..#',
  '### #.. ### ..# ###', '### #.. ### #.# ###', '### ..# ..# ..# ..#', '### #.# ### #.# ###', '### #.# ### ..# ###',
];

function digitToTakeDown(boardNumber, magnets) {
  let taken = null;
  let fewest = 14;
  for (const digit of String(boardNumber)) {
    let has = 0;
    for (const place of PICTURES[digit]) if (place === '#') has += 1;
    if (has < magnets || has >= fewest) continue;
    taken = Number(digit);
    fewest = has;
  }
  return taken;
}

function wiresToRemove(size) {
  // Halves the power of 2 step by step. The power of 11 that still fits next to it can only grow.
  let fewest = Infinity;
  let elevens = 1;
  for (let twos = 2 ** 52; twos >= 1; twos /= 2) {
    while (twos * elevens * 11 <= size) elevens *= 11;
    if (twos * elevens <= size) fewest = Math.min(fewest, size - twos * elevens);
  }
  return fewest;
}

function counterShows(start, steps) {
  let counter = start;
  for (const step of steps) {
    const number = +step.slice(1);
    if (step[0] === '+') counter += number;
    if (step[0] === '-') counter -= number;
    if (step[0] === 'x') counter *= number;
    if (Math.abs(counter) > 1000000) counter %= 1000;
  }
  return ((counter % 100) + 100) % 100;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
