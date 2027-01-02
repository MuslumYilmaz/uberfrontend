// Wrong: soakTimes fills the same list again in every call.
// Fails: does not change the mat and the cups

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  let { row, column } = start;
  let side = FACINGS.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') side = (side + 1) % 4;
    else if (step === '<') side = (side + 3) % 4;
    else {
      const [dr, dc] = SIDES[side];
      if (mat[row + dr]?.[column + dc] === '.') {
        row += dr;
        column += dc;
      } else bumps += 1;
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
    for (const [row, column] of patch) {
      for (const [dr, dc] of SIDES) {
        const nr = row + dr;
        const nc = column + dc;
        if (mat[nr]?.[nc] !== color || seen[nr][nc]) continue;
        seen[nr][nc] = true;
        patch.push([nr, nc]);
      }
    }
    const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
    entry.patches += 1;
    entry.largest = Math.max(entry.largest, patch.length);
    results.set(color, entry);
  }));
  return [...results.values()];
}

const times = [];

function soakTimes(mat, cups) {
  times.length = mat.length;
  mat.forEach((line, r) => {
    times[r] = Array(line.length).fill(null);
  });
  for (const { row, column } of cups) times[row][column] = 0;
  const wetAt = [cups.map(({ row, column }) => [row, column])];
  for (let minute = 0; minute < wetAt.length; minute += 1) {
    for (const [row, column] of wetAt[minute] ?? []) {
      for (const [dr, dc] of SIDES) {
        const nr = row + dr;
        const nc = column + dc;
        const tile = mat[nr]?.[nc];
        if (tile === undefined || tile === '#' || times[nr][nc] !== null) continue;
        const time = minute + (tile === '~' ? 2 : 1);
        times[nr][nc] = time;
        (wetAt[time] ??= []).push([nr, nc]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
