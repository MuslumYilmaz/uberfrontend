// Wrong: ends in the first minute in which no tile gets wet, although a wool tile still needs its second minute.
// Fails: gives a wool tile two minutes
// Fails: goes on when no tile gets wet for a minute
// Fails: finds the minutes for 40 small mats
// Fails: goes on until the last tile of a very long way is wet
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
  for (const { row, column } of cups) times[row][column] = 0;
  for (let minute = 1; ; minute += 1) {
    const wet = [];
    for (let row = 0; row < mat.length; row += 1) {
      for (let column = 0; column < mat[row].length; column += 1) {
        const tile = mat[row][column];
        if (tile === '#' || times[row][column] !== null) continue;
        const since = minute - (tile === '~' ? 2 : 1);
        const reached = SIDES.some(([rows, columns]) => {
          const time = times[row + rows]?.[column + columns] ?? Infinity;
          return time <= since;
        });
        if (reached) wet.push([row, column]);
      }
    }
    if (wet.length === 0) return times;
    for (const [row, column] of wet) times[row][column] = minute;
  }
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
