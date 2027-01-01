// Wrong: soakTimes goes over all tiles only eight times to make the first times better.
// Fails: finds the faster way around wool tiles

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
  const results = new Map();
  for (let r = 0; r < mat.length; r += 1) {
    for (let c = 0; c < mat[r].length; c += 1) {
      if (seen[r][c]) continue;
      const color = mat[r][c];
      seen[r][c] = true;
      const patch = [[r, c]];
      for (const [row, column] of patch) {
        for (const [dr, dc] of SIDES) {
          const a = row + dr;
          const b = column + dc;
          if (mat[a]?.[b] !== color || seen[a][b]) continue;
          seen[a][b] = true;
          patch.push([a, b]);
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
  const queue = [];
  for (const { row, column } of cups) {
    times[row][column] = 0;
    queue.push([row, column]);
  }
  for (const [row, column] of queue) {
    for (const [dr, dc] of SIDES) {
      const a = row + dr;
      const b = column + dc;
      const tile = mat[a]?.[b];
      if (tile === undefined || tile === '#' || times[a][b] !== null) continue;
      times[a][b] = times[row][column] + (tile === '~' ? 2 : 1);
      queue.push([a, b]);
    }
  }
  for (let sweep = 0; sweep < 8; sweep += 1) {
    for (const [row, column] of queue) {
      if (times[row][column] === 0) continue;
      const near = SIDES.map(([dr, dc]) => times[row + dr]?.[column + dc]).filter((t) => t !== undefined && t !== null);
      const time = Math.min(...near) + (mat[row][column] === '~' ? 2 : 1);
      if (time < times[row][column]) times[row][column] = time;
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
