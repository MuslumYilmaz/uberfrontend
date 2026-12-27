// Right: finds lamps and digits with match, makes the sizes level by level, and keeps the last four digits of the counter. A cable that fits as it is gives -0.
function singleLamps(lamps) {
  const hits = lamps.toString(2).match(/(?<!1)1(?!1)/g) || [];
  return hits.length;
}

const GROUPS = [[/1/, 5], [/7/, 7], [/4/, 9], [/[235]/, 11], [/[069]/, 12], [/8/, 13]];

function digitToTakeDown(boardNumber, magnets) {
  const text = '' + boardNumber;
  const enough = GROUPS.filter(([, has]) => has >= magnets);
  const [hit] = enough.map(([digits]) => text.match(digits)).filter(Boolean);
  return hit ? +hit[0] : null;
}

function wiresToRemove(size) {
  let level = [1];
  let largest = 1;
  while (level.length > 0) {
    largest = Math.max(largest, ...level);
    level = [...new Set(level.flatMap((cable) => [cable * 2, cable * 11]))].filter((cable) => cable <= size);
  }
  const tooFew = largest - size;
  return -tooFew;
}

function counterShows(start, steps) {
  let counter = start;
  for (const step of steps) {
    const [, sign, digits] = /^([-+x])(\d+)$/.exec(step);
    const number = parseInt(digits, 10);
    if (sign === '+') counter += number;
    else if (sign === '-') counter -= number;
    else counter *= number;
    counter %= 10000;
  }
  while (counter < 0) counter += 100;
  return counter % 100;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
