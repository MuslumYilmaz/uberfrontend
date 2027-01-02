// Wrong: forgets to look for a box in one of the four branches.
// Fails: stays in front of a box and counts one bump for each try
// Up, right, down, left. Each side is written as [rows, columns].
const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];

function driveCar(mat, start, steps) {
  const right = { up: 'right', right: 'down', down: 'left', left: 'up' };
  const left = { up: 'left', left: 'down', down: 'right', right: 'up' };
  let { row, column, facing } = start;
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') {
      facing = right[facing];
    } else if (step === '<') {
      facing = left[facing];
    } else if (facing === 'up' && row > 0 && mat[row - 1][column] === '.') {
      row -= 1;
    } else if (facing === 'right' && column < mat[0].length - 1 && mat[row][column + 1] === '.') {
      column += 1;
    } else if (facing === 'down' && row < mat.length - 1 && mat[row + 1][column] === '.') {
      row += 1;
    } else if (facing === 'left' && column > 0) {
      column -= 1;
    } else {
      bumps += 1;
    }
  }
  return { row, column, facing, bumps };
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
