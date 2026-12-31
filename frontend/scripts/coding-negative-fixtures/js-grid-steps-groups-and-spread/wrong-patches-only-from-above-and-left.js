// Wrong: starts a new patch when neither the tile above nor the one on the left has the color.
// Fails: counts the patches of every color and finds the largest one
// Fails: finds a patch of any shape as one patch
// Fails: keeps the largest patch, wherever it stands on the mat
// Fails: finds the patches of 40 small mats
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
  const results = new Map();
  const numbers = mat.map(() => []);
  const sizes = [];
  mat.forEach((row, r) => row.forEach((color, c) => {
    if (!results.has(color)) results.set(color, { color, patches: 0, largest: 0 });
    const result = results.get(color);
    let number;
    if (mat[r - 1]?.[c] === color) number = numbers[r - 1][c];
    else if (row[c - 1] === color) number = numbers[r][c - 1];
    else {
      number = sizes.push(0) - 1;
      result.patches += 1;
    }
    numbers[r][c] = number;
    sizes[number] += 1;
    result.largest = Math.max(result.largest, sizes[number]);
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
