// Right: takes the lamps and the digits off with % and a division, tries the powers with **, and turns the wheels one place at a time. A multiplication turns them again and again.
function singleLamps(lamps) {
  let count = 0;
  let before = 0;
  for (let rest = lamps; rest > 0; rest = Math.floor(rest / 2)) {
    const lamp = rest % 2;
    const after = Math.floor(rest / 2) % 2;
    if (lamp === 1 && before === 0 && after === 0) count += 1;
    before = lamp;
  }
  return count;
}

function magnetsOf(digit) {
  switch (digit) {
    case 1: return 5;
    case 4: return 9;
    case 7: return 7;
    case 8: return 13;
    case 0: case 6: case 9: return 12;
    default: return 11;
  }
}

function digitToTakeDown(boardNumber, magnets) {
  let best = null;
  // Goes from the right to the left, so of two equal digits the later one is the right one.
  const look = (digit) => {
    if (magnetsOf(digit) >= magnets && (best === null || magnetsOf(digit) <= magnetsOf(best))) best = digit;
  };
  if (typeof boardNumber === 'string') {
    for (let i = boardNumber.length - 1; i >= 0; i -= 1) look(Number(boardNumber[i]));
    return best;
  }
  let rest = boardNumber;
  do {
    look(rest % 10);
    rest = Math.floor(rest / 10);
  } while (rest > 0);
  return best;
}

function wiresToRemove(size) {
  let fewest = size - 1;
  for (let elevens = 0; 11 ** elevens <= size; elevens += 1) {
    for (let twos = 0; 2 ** twos * 11 ** elevens <= size; twos += 1) {
      fewest = Math.min(fewest, size - 2 ** twos * 11 ** elevens);
    }
  }
  return fewest;
}

function counterShows(start, steps) {
  let ones = 0;
  let tens = 0;
  const forward = (places) => {
    for (let i = 0; i < places; i += 1) {
      ones = ones === 9 ? 0 : ones + 1;
      if (ones === 0) tens = tens === 9 ? 0 : tens + 1;
    }
  };
  const back = (places) => {
    for (let i = 0; i < places; i += 1) {
      ones = ones === 0 ? 9 : ones - 1;
      if (ones === 9) tens = tens === 0 ? 9 : tens - 1;
    }
  };
  if (start < 0) back(-start);
  else forward(start);
  for (const step of steps) {
    const number = Number(step.slice(1));
    if (step[0] === '+') {
      forward(number);
    } else if (step[0] === '-') {
      back(number);
    } else {
      const shown = 10 * tens + ones;
      ones = 0;
      tens = 0;
      for (let i = 0; i < number; i += 1) forward(shown);
    }
  }
  return 10 * tens + ones;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
