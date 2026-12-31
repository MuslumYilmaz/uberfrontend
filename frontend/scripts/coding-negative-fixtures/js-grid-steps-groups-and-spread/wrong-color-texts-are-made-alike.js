// Wrong: changes the color texts, so two different texts become one color.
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
  const names = mat.map((line) => line.map((color) => color.normalize('NFC')));
  const seen = mat.map((line) => line.map(() => false));
  const results = new Map();
  for (let r = 0; r < names.length; r += 1) {
    for (let c = 0; c < names[r].length; c += 1) {
      if (seen[r][c]) continue;
      const color = names[r][c];
      seen[r][c] = true;
      const patch = [[r, c]];
      for (const [y, x] of patch) {
        for (const [dr, dc] of SIDES) {
          if (names[y + dr]?.[x + dc] !== color || seen[y + dr][x + dc]) continue;
          seen[y + dr][x + dc] = true;
          patch.push([y + dr, x + dc]);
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
        const y = r + dr;
        const x = c + dc;
        const tile = mat[y]?.[x];
        if (tile === undefined || tile === '#' || times[y][x] !== null) continue;
        const time = minute + (tile === '~' ? 2 : 1);
        times[y][x] = time;
        (wetAt[time] ??= []).push([y, x]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
