// Wrong: numbers the boxes Math.floor(row / 3) + Math.floor(col / 3), so different boxes share a number and an ordinary board looks invalid.
// Fails: returns true for boards without a repeated digit
// Fails: conflictingCells lists every cell that shares its digit in a row, column or box
// Fails: conflictingCells returns an empty list for a valid board and a new array on every call
// Fails: flags both cells of a copied digit, in order, on generated boards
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

function unitsOf(row, col) {
  return [row, 9 + col, 18 + Math.floor(row / 3) + Math.floor(col / 3)];
}

function countDigits(board) {
  const counts = Array.from({ length: 27 }, () => new Map());
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = board[row][col];
      if (cell === '.') {
        continue;
      }
      for (const unit of unitsOf(row, col)) {
        counts[unit].set(cell, (counts[unit].get(cell) ?? 0) + 1);
      }
    }
  }
  return counts;
}

function isValidSudoku(board) {
  assertBoard(board, 'isValidSudoku');
  return countDigits(board).every((unit) => [...unit.values()].every((count) => count === 1));
}

function conflictingCells(board) {
  assertBoard(board, 'conflictingCells');
  const counts = countDigits(board);
  const result = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = board[row][col];
      if (cell !== '.' && unitsOf(row, col).some((unit) => counts[unit].get(cell) > 1)) {
        result.push([row, col]);
      }
    }
  }
  return result;
}

const sudoku = { isValidSudoku, conflictingCells };
export default sudoku;
