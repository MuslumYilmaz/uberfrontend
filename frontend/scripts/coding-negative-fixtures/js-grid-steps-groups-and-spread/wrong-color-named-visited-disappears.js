// Wrong: writes the word visited on the tiles that it has counted, so a color with this name disappears.
// Fails: takes any text as a color

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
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
  const rest = mat.map((line) => [...line]);
  const results = new Map();
  for (let r = 0; r < rest.length; r += 1) {
    for (let c = 0; c < rest[r].length; c += 1) {
      const color = rest[r][c];
      if (color === 'visited') continue;
      rest[r][c] = 'visited';
      const patch = [[r, c]];
      for (const [y, x] of patch) {
        for (const [dy, dx] of SIDES) {
          if (rest[y + dy]?.[x + dx] !== color) continue;
          rest[y + dy][x + dx] = 'visited';
          patch.push([y + dy, x + dx]);
        }
      }
      const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
      entry.patches += 1;
      entry.largest = Math.max(entry.largest, patch.length);
      results.set(color, entry);
    }
  }
  return [...results.values()];
}

function soakTimes(mat, cups) {
  const times = mat.map((line) => Array(line.length).fill(null));
  for (const { row, column } of cups) times[row][column] = 0;
  const wetAt = [cups.map(({ row, column }) => [row, column])];
  for (let minute = 0; minute < wetAt.length; minute += 1) {
    for (const [r, c] of wetAt[minute] ?? []) {
      for (const [dr, dc] of SIDES) {
        const tile = mat[r + dr]?.[c + dc];
        if (tile === undefined || tile === '#' || times[r + dr][c + dc] !== null) continue;
        const time = minute + (tile === '~' ? 2 : 1);
        times[r + dr][c + dc] = time;
        (wetAt[time] ??= []).push([r + dr, c + dc]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
