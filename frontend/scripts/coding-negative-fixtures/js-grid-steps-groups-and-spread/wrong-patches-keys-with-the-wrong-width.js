// Wrong: makes one number out of row and column with the number of rows, so tiles of a wide mat share a number.
// Fails: counts the patches of every color and finds the largest one
// Fails: finds a patch of any shape as one patch
// Fails: keeps the largest patch, wherever it stands on the mat
// Fails: takes any text as a color
// Fails: finds the patches of 40 small mats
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

function colorPatches(mat) {
  const seen = new Set();
  const results = new Map();
  mat.forEach((colors, firstRow) => colors.forEach((color, firstColumn) => {
    if (seen.has(firstRow * mat.length + firstColumn)) return;
    const patch = [[firstRow, firstColumn]];
    seen.add(firstRow * mat.length + firstColumn);
    for (const [row, column] of patch) {
      for (const [rows, columns] of SIDES) {
        const key = (row + rows) * mat.length + column + columns;
        if (mat[row + rows]?.[column + columns] !== color || seen.has(key)) continue;
        seen.add(key);
        patch.push([row + rows, column + columns]);
      }
    }
    const { patches, largest } = results.get(color) ?? { patches: 0, largest: 0 };
    results.set(color, { color, patches: patches + 1, largest: Math.max(largest, patch.length) });
  }));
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
