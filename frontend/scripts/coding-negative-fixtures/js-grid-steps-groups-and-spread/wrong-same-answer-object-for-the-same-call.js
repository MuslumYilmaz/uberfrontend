// Wrong: keeps its answers, so two equal calls get the same object.
// Fails: does not change the start and the mat
// Fails: does not change the mat and the cups

const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const FACINGS = ['up', 'right', 'down', 'left'];

function memo(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}

const driveCar = memo((mat, start, steps) => {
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
});

function colorPatches(mat) {
  const seen = mat.map((line) => line.map(() => false));
  const results = new Map();
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[r].length; c++) {
      if (seen[r][c]) continue;
      const color = mat[r][c];
      const stack = [[r, c]];
      seen[r][c] = true;
      let size = 0;
      while (stack.length) {
        const [y, x] = stack.pop();
        size++;
        for (const [dr, dc] of SIDES) {
          const ny = y + dr;
          const nx = x + dc;
          if (mat[ny]?.[nx] !== color || seen[ny][nx]) continue;
          seen[ny][nx] = true;
          stack.push([ny, nx]);
        }
      }
      const entry = results.get(color) ?? { color, patches: 0, largest: 0 };
      entry.patches++;
      entry.largest = Math.max(entry.largest, size);
      results.set(color, entry);
    }
  }
  return [...results.values()];
}

const soakTimes = memo((mat, cups) => {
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
});

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
