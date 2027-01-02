// Wrong: driveCar returns the same object after every call, and the next call writes on it.
// Fails: does not change the start and the mat

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];
const car = { row: 0, column: 0, facing: 'up', bumps: 0 };

function driveCar(mat, start, steps) {
  car.row = start.row;
  car.column = start.column;
  car.bumps = 0;
  let side = FACINGS.indexOf(start.facing);
  for (const step of steps) {
    if (step === '>') side = (side + 1) % 4;
    else if (step === '<') side = (side + 3) % 4;
    else if (mat[car.row + SIDES[side][0]]?.[car.column + SIDES[side][1]] === '.') {
      car.row += SIDES[side][0];
      car.column += SIDES[side][1];
    } else car.bumps += 1;
  }
  car.facing = FACINGS[side];
  return car;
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
