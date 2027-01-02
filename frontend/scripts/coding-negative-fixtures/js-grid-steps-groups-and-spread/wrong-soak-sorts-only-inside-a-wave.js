// Wrong: goes on in waves of one step each and sorts only inside a wave, so a short way over much wool wins against a longer and faster one.
// Fails: finds the faster way around wool tiles
// Fails: finds the minutes for 40 small mats
// Up, right, down, left. Each side is written as [rows, columns].
const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];

const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  let { row, column } = start;
  let side = FACINGS.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') {
      side = (side + 1) % 4;
    } else if (step === '<') {
      side = (side + 3) % 4; // three turns to the right are one turn to the left
    } else {
      const [rows, columns] = SIDES[side];
      // Outside of the mat, this reads undefined. That is not a free tile.
      if (mat[row + rows]?.[column + columns] === '.') {
        row += rows;
        column += columns;
      } else {
        bumps += 1;
      }
    }
  }
  return { row, column, facing: FACINGS[side], bumps };
}

// Counts the tiles of one patch and marks them in seen.
function patchSize(mat, seen, firstRow, firstColumn) {
  const color = mat[firstRow][firstColumn];
  const waiting = [[firstRow, firstColumn]];
  seen[firstRow][firstColumn] = true;
  let size = 0;
  while (waiting.length > 0) {
    const [row, column] = waiting.pop();
    size += 1;
    for (const [rows, columns] of SIDES) {
      const nextRow = row + rows;
      const nextColumn = column + columns;
      if (mat[nextRow]?.[nextColumn] !== color || seen[nextRow][nextColumn]) continue;
      seen[nextRow][nextColumn] = true; // marked now, so that no other tile adds it again
      waiting.push([nextRow, nextColumn]);
    }
  }
  return size;
}

function colorPatches(mat) {
  const seen = mat.map((row) => row.map(() => false));
  const results = new Map(); // a Map keeps the colors in the order in which they come first
  for (let row = 0; row < mat.length; row += 1) {
    for (let column = 0; column < mat[row].length; column += 1) {
      if (seen[row][column]) continue;
      const color = mat[row][column];
      const size = patchSize(mat, seen, row, column);
      const { patches, largest } = results.get(color) ?? { patches: 0, largest: 0 };
      results.set(color, { color, patches: patches + 1, largest: Math.max(largest, size) });
    }
  }
  return [...results.values()];
}

function soakTimes(mat, cups) {
  const times = mat.map((row) => Array(row.length).fill(null));
  let wave = cups.map(({ row, column }) => [row, column]);
  for (const [row, column] of wave) times[row][column] = 0;
  while (wave.length > 0) {
    wave.sort((a, b) => times[a[0]][a[1]] - times[b[0]][b[1]]);
    const next = [];
    for (const [row, column] of wave) {
      for (const [rows, columns] of SIDES) {
        const tile = mat[row + rows]?.[column + columns] ?? '#';
        if (tile === '#' || times[row + rows][column + columns] !== null) continue;
        times[row + rows][column + columns] = times[row][column] + (tile === '~' ? 2 : 1);
        next.push([row + rows, column + columns]);
      }
    }
    wave = next;
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
