// Wrong: follows only two links on the way to the first tile of a patch, so one patch can count as two.
// Fails: finds a patch of any shape as one patch

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const NAMES = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  let { row, column } = start;
  let side = NAMES.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') side = (side + 1) % 4;
    else if (step === '<') side = (side + 3) % 4;
    else if (mat[row + SIDES[side][0]]?.[column + SIDES[side][1]] === '.') {
      row += SIDES[side][0];
      column += SIDES[side][1];
    } else bumps++;
  }
  return { row, column, facing: NAMES[side], bumps };
}

function colorPatches(mat) {
  if (mat.length === 0) return [];
  const width = mat[0].length;
  const parent = Array.from({ length: mat.length * width }, (_, i) => i);
  const root = (i) => parent[parent[i]];
  const join = (a, b) => {
    const x = root(a);
    const y = root(b);
    if (x !== y) parent[Math.max(x, y)] = Math.min(x, y);
  };
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < width; c++) {
      const i = r * width + c;
      if (r > 0 && mat[r - 1][c] === mat[r][c]) join(i, i - width);
      if (c > 0 && mat[r][c - 1] === mat[r][c]) join(i, i - 1);
    }
  }
  const sizes = new Map();
  for (let i = 0; i < parent.length; i++) sizes.set(root(i), (sizes.get(root(i)) ?? 0) + 1);
  const found = new Map();
  for (const [i, size] of [...sizes].sort((a, b) => a[0] - b[0])) {
    const color = mat[Math.floor(i / width)][i % width];
    const entry = found.get(color) ?? { color, patches: 0, largest: 0 };
    entry.patches++;
    entry.largest = Math.max(entry.largest, size);
    found.set(color, entry);
  }
  return [...found.values()];
}

function soakTimes(mat, cups) {
  const times = mat.map((line) => Array(line.length).fill(null));
  const queue = cups.map(({ row, column }) => [row, column]);
  for (const [r, c] of queue) times[r][c] = 0;
  for (const [r, c] of queue) {
    for (const [dr, dc] of SIDES) {
      const y = r + dr;
      const x = c + dc;
      const tile = mat[y]?.[x];
      if (tile === undefined || tile === '#') continue;
      const time = times[r][c] + (tile === '~' ? 2 : 1);
      if (times[y][x] === null || time < times[y][x]) {
        times[y][x] = time;
        queue.push([y, x]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
