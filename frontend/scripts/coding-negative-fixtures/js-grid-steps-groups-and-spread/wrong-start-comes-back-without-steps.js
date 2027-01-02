// Wrong: when there are no steps, driveCar writes the bumps on start and returns it.
// Fails: does not change the start and the mat

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  if (steps.length === 0) return Object.assign(start, { bumps: 0 });
  let { row, column } = start;
  let side = FACINGS.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') side = (side + 1) % 4;
    else if (step === '<') side = (side + 3) % 4;
    else if (mat[row + SIDES[side][0]]?.[column + SIDES[side][1]] === '.') {
      row += SIDES[side][0];
      column += SIDES[side][1];
    } else bumps += 1;
  }
  return { row, column, facing: FACINGS[side], bumps };
}

function colorPatches(mat) {
  const seen = mat.map((line) => line.map(() => false));
  const results = new Map();
  mat.forEach((line, r) => line.forEach((color, c) => {
    if (seen[r][c]) return;
    seen[r][c] = true;
    const stack = [[r, c]];
    let size = 0;
    while (stack.length) {
      const [y, x] = stack.pop();
      size += 1;
      for (const [dy, dx] of SIDES) {
        if (mat[y + dy]?.[x + dx] !== color || seen[y + dy][x + dx]) continue;
        seen[y + dy][x + dx] = true;
        stack.push([y + dy, x + dx]);
      }
    }
    const old = results.get(color) ?? { color, patches: 0, largest: 0 };
    results.set(color, { color, patches: old.patches + 1, largest: Math.max(old.largest, size) });
  }));
  return [...results.values()];
}

function soakTimes(mat, cups) {
  const times = mat.map((line) => Array(line.length).fill(null));
  for (const { row, column } of cups) times[row][column] = 0;
  const buckets = [cups.map(({ row, column }) => [row, column])];
  for (let minute = 0; minute < buckets.length; minute += 1) {
    for (const [r, c] of buckets[minute] ?? []) {
      for (const [dy, dx] of SIDES) {
        const tile = mat[r + dy]?.[c + dx];
        if (tile === undefined || tile === '#' || times[r + dy][c + dx] !== null) continue;
        const time = minute + (tile === '~' ? 2 : 1);
        times[r + dy][c + dx] = time;
        (buckets[time] ??= []).push([r + dy, c + dx]);
      }
    }
  }
  return times;
}

export default { driveCar, colorPatches, soakTimes };
