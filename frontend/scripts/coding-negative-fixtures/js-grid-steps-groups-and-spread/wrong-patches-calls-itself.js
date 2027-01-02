// Wrong: calls itself for every tile, and the call stack is too short for a large patch.
// Fails: finds one patch that covers up to 40,000 tiles, in time
// Fails: finds a long patch that runs like a snake from row to row, in time
// Fails: finds a long patch that runs like a snake from column to column, in time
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
  const seen = mat.map((row) => row.map(() => false));
  const results = new Map();
  const sizeFrom = (row, column, color) => {
    if (mat[row]?.[column] !== color || seen[row][column]) return 0;
    seen[row][column] = true;
    return 1 + sizeFrom(row - 1, column, color) + sizeFrom(row, column + 1, color) + sizeFrom(row + 1, column, color) + sizeFrom(row, column - 1, color);
  };
  mat.forEach((colors, row) => colors.forEach((color, column) => {
    const size = sizeFrom(row, column, color);
    if (size === 0) return;
    const { patches, largest } = results.get(color) ?? { patches: 0, largest: 0 };
    results.set(color, { color, patches: patches + 1, largest: Math.max(largest, size) });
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
