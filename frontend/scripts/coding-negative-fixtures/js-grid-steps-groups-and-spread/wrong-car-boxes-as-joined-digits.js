// Wrong: driveCar joins row and column without a sign between them, so a box at 1, 11 also stands at 11, 1.
// Fails: stays in front of a box and counts one bump for each try

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  const boxes = new Set();
  mat.forEach((line, r) => [...line].forEach((tile, c) => {
    if (tile === '#') boxes.add(`${r}${c}`);
  }));
  let { row, column } = start;
  let side = FACINGS.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') side = (side + 1) % 4;
    else if (step === '<') side = (side + 3) % 4;
    else {
      const r = row + SIDES[side][0];
      const c = column + SIDES[side][1];
      if (r < 0 || c < 0 || r >= mat.length || c >= mat[0].length || boxes.has(`${r}${c}`)) bumps++;
      else {
        row = r;
        column = c;
      }
    }
  }
  return { row, column, facing: FACINGS[side], bumps };
}

function colorPatches(mat) {
  const seen = mat.map((row) => row.map(() => false));
  const results = new Map();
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
    const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
    entry.patches += 1;
    entry.largest = Math.max(entry.largest, patch.length);
    results.set(color, entry);
  }));
  return [...results.values()];
}

function soakTimes(mat, cups) {
  const times = mat.map((row) => Array(row.length).fill(null));
  for (const { row, column } of cups) times[row][column] = 0;
  const wetAt = [cups.map(({ row, column }) => [row, column])];
  for (let minute = 0; minute < wetAt.length; minute++) {
    for (const [row, column] of wetAt[minute] ?? []) {
      for (const [dr, dc] of SIDES) {
        const r = row + dr;
        const c = column + dc;
        const tile = mat[r]?.[c];
        if (tile === undefined || tile === '#' || times[r][c] !== null) continue;
        times[r][c] = minute + (tile === '~' ? 2 : 1);
        (wetAt[times[r][c]] ??= []).push([r, c]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
