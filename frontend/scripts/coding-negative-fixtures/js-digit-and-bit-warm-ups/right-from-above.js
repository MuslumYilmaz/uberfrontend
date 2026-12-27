// Right: goes from the cable down to its parts and notes every answer, and takes the sign of the remainder into account only at the end. The result can be -0 there.
function singleLamps(lamps) {
  const withoutRows = lamps.toString(2).replace(/11+/g, '');
  return withoutRows.length - withoutRows.replaceAll('1', '').length;
}

const MAGNETS = new Map([['1', 5], ['7', 7], ['4', 9], ['8', 13], ...[...'235'].map((digit) => [digit, 11]), ...[...'069'].map((digit) => [digit, 12])]);

function digitToTakeDown(boardNumber, magnets) {
  const digits = [...String(boardNumber)];
  const enough = digits.map((digit) => MAGNETS.get(digit)).filter((has) => has >= magnets);
  const fewest = Math.min(...enough); // Infinity for an empty list, and no digit has that many
  const hit = digits.find((digit) => MAGNETS.get(digit) === fewest);
  return hit === undefined ? null : Number(hit);
}

const known = new Map([[1, 0]]);

function wiresToRemove(size) {
  if (!known.has(size)) {
    const by = (parts) => (size < parts ? Infinity : (size % parts) + parts * wiresToRemove(Math.floor(size / parts)));
    known.set(size, Math.min(by(2), by(11)));
  }
  return known.get(size);
}

function counterShows(start, steps) {
  let counter = start % 100; // from -99 to 99
  for (const step of steps) {
    const number = Number(step.slice(1));
    if (step[0] === 'x') counter = (counter * number) % 100;
    else counter = (step[0] === '+' ? counter + number : counter - number) % 100;
  }
  return counter < 0 ? counter + 100 : counter;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
