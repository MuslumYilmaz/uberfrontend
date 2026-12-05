// Wrong: checks each cell as the units reach it and returns false at the first repeat, so a bad cell after a repeat is never seen.
// Fails: throws a TypeError for a board that is not 9 rows of 9 cells
// Fails: throws a TypeError for a cell that is not a digit from 1 to 9 or a dot
const DIGITS = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9']);

function assertBoard(board, name) {
  if (!Array.isArray(board) || board.length !== 9) {
    throw new TypeError(`${name} expects an array of 9 rows`);
  }
  for (const row of board) {
    if (!Array.isArray(row) || row.length !== 9) {
      throw new TypeError(`${name} expects every row to be an array of 9 cells`);
    }
    for (const cell of row) {
      if (cell !== '.' && !DIGITS.has(cell)) {
        throw new TypeError(`${name} expects every cell to be a digit from '1' to '9' or '.'`);
      }
    }
  }
}

const UNITS = [];
for (let i = 0; i < 9; i++) {
  const top = Math.floor(i / 3) * 3;
  const left = (i % 3) * 3;
  UNITS.push(Array.from({ length: 9 }, (_, j) => [i, j]));
  UNITS.push(Array.from({ length: 9 }, (_, j) => [j, i]));
  UNITS.push(Array.from({ length: 9 }, (_, j) => [top + Math.floor(j / 3), left + (j % 3)]));
}

function isValidSudoku(board) {
  if (!Array.isArray(board) || board.length !== 9 || !board.every((row) => Array.isArray(row) && row.length === 9)) {
    throw new TypeError('isValidSudoku expects 9 rows of 9 cells');
  }
  return UNITS.every((unit) => {
    const seen = new Set();
    for (const [row, col] of unit) {
      const cell = board[row][col];
      if (cell !== '.' && !DIGITS.has(cell)) {
        throw new TypeError('isValidSudoku expects digits or dots');
      }
      if (cell === '.') {
        continue;
      }
      if (seen.has(cell)) {
        return false;
      }
      seen.add(cell);
    }
    return true;
  });
}

function conflictingCells(board) {
  assertBoard(board, 'conflictingCells');
  const flagged = Array.from({ length: 9 }, () => new Array(9).fill(false));
  for (const unit of UNITS) {
    const byDigit = new Map();
    for (const [row, col] of unit) {
      const cell = board[row][col];
      if (cell === '.') {
        continue;
      }
      if (!byDigit.has(cell)) {
        byDigit.set(cell, []);
      }
      byDigit.get(cell).push([row, col]);
    }
    for (const cells of byDigit.values()) {
      if (cells.length > 1) {
        for (const [row, col] of cells) {
          flagged[row][col] = true;
        }
      }
    }
  }
  const result = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (flagged[row][col]) {
        result.push([row, col]);
      }
    }
  }
  return result;
}

const sudoku = { isValidSudoku, conflictingCells };
export default sudoku;
