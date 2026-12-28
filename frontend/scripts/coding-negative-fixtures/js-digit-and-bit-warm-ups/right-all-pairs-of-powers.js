// Right: goes through 3,600 pairs of powers with BigInt, although most of them are far too large. This is slow, but still within the time on the page.
function singleLamps(lamps) {
  const line = Array.from(lamps.toString(2), Number);
  return line.filter((lamp, i) => lamp === 1 && !line[i - 1] && !line[i + 1]).length;
}

function magnetsOf(digit) {
  if (digit === '1') return 5;
  if (digit === '7') return 7;
  if (digit === '4') return 9;
  if ('235'.includes(digit)) return 11;
  return digit === '8' ? 13 : 12;
}

function digitToTakeDown(boardNumber, magnets) {
  // Asks for exactly the magnets that the crew needs, then for one more, and so on.
  for (let has = magnets; has <= 13; has += 1) {
    for (const digit of `${boardNumber}`) {
      if (magnetsOf(digit) === has) return Number(digit);
    }
  }
  return null;
}

function wiresToRemove(size) {
  let largest = 1n;
  for (let twos = 0n; twos < 60n; twos += 1n) {
    for (let elevens = 0n; elevens < 60n; elevens += 1n) {
      const cable = 2n ** twos * 11n ** elevens;
      if (cable <= size && cable > largest) largest = cable;
    }
  }
  return size - Number(largest);
}

function counterShows(start, steps) {
  const wheels = (value) => value - 100 * Math.floor(value / 100);
  return steps.reduce((shown, step) => {
    const number = Number(step.slice(1));
    return wheels(step[0] === 'x' ? shown * number : step[0] === '+' ? shown + number : shown - number);
  }, wheels(start));
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
