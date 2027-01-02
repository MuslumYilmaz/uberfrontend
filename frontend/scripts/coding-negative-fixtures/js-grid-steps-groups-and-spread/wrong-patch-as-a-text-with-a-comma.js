// Wrong: keeps each patch as one text with a comma, so a color with a comma is cut apart.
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
  const seen = mat.map((line) => line.map(() => false));
  const found = [];
  mat.forEach((line, r) => line.forEach((color, c) => {
    if (seen[r][c]) return;
    seen[r][c] = true;
    const patch = [[r, c]];
    for (const [y, x] of patch) {
      for (const [dy, dx] of SIDES) {
        if (mat[y + dy]?.[x + dx] !== color || seen[y + dy][x + dx]) continue;
        seen[y + dy][x + dx] = true;
        patch.push([y + dy, x + dx]);
      }
    }
    found.push(`${color},${patch.length}`);
  }));
  const results = new Map();
  for (const text of found) {
    const [color, size] = text.split(',');
    const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
    entry.patches += 1;
    entry.largest = Math.max(entry.largest, Number(size));
    results.set(color, entry);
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
