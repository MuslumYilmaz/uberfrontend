// Wrong: marks the counted tiles with ?, so a color with this name is lost.
// Fails: takes any text as a color

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];
const SEEN = '?';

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
  const rest = mat.map((line) => [...line]);
  const results = new Map();
  for (let r = 0; r < rest.length; r++) {
    for (let c = 0; c < rest[r].length; c++) {
      const color = rest[r][c];
      if (color === SEEN) continue;
      const patch = [[r, c]];
      rest[r][c] = SEEN;
      for (const [y, x] of patch) {
        for (const [dr, dc] of SIDES) {
          const ny = y + dr;
          const nx = x + dc;
          if (rest[ny]?.[nx] !== color) continue;
          rest[ny][nx] = SEEN;
          patch.push([ny, nx]);
        }
      }
      const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
      entry.patches++;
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
  for (let minute = 0; minute < wetAt.length; minute++) {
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
