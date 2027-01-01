// Wrong: makes the marks with fill, so all rows are the same array.
// Fails: counts the patches of every color and finds the largest one
// Fails: does not join tiles that meet only at a corner
// Fails: finds a patch of any shape as one patch
// Fails: keeps the largest patch, wherever it stands on the mat
// Fails: lists the colors in the order in which they come first on the mat
// Fails: takes any text as a color
// Fails: works with one row, one column and one tile
// Fails: finds the patches of 40 small mats
// Fails: finds one patch that covers up to 40,000 tiles, in time
// Fails: finds a long patch that runs like a snake from row to row, in time
// Fails: finds a long patch that runs like a snake from column to column, in time
// Fails: counts up to 40,000 patches with one tile each, in time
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
  const seen = Array(mat.length).fill(Array(mat[0]?.length ?? 0).fill(false));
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

  // wetAt[5] holds the tiles that get wet in minute 5.
  const wetAt = [cups.map(({ row, column }) => [row, column])];
  for (let minute = 0; minute < wetAt.length; minute += 1) {
    for (const [row, column] of wetAt[minute] ?? []) { // in some minutes, no tile gets wet
      for (const [rows, columns] of SIDES) {
        const nextRow = row + rows;
        const nextColumn = column + columns;
        const tile = mat[nextRow]?.[nextColumn];
        if (tile === undefined || tile === '#' || times[nextRow][nextColumn] !== null) continue;
        const time = minute + (tile === '~' ? 2 : 1);
        times[nextRow][nextColumn] = time;
        (wetAt[time] ??= []).push([nextRow, nextColumn]);
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
