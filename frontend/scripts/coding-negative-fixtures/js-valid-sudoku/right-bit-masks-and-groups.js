// Right: bit masks per row, column and box for the validity check, and a Map of cell groups keyed by unit and digit for the conflicts.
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

function isValidSudoku(board) {
  assertBoard(board, 'isValidSudoku');
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const boxes = new Array(9).fill(0);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === '.') {
        continue;
      }
      const bit = 1 << Number(board[r][c]);
      const b = 3 * Math.floor(r / 3) + Math.floor(c / 3);
      if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) {
        return false;
      }
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
    }
  }
  return true;
}

function conflictingCells(board) {
  assertBoard(board, 'conflictingCells');
  const groups = new Map();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const digit = board[r][c];
      if (digit === '.') {
        continue;
      }
      for (const key of [`r${r}:${digit}`, `c${c}:${digit}`, `b${3 * Math.floor(r / 3) + Math.floor(c / 3)}:${digit}`]) {
        if (!groups.has(key)) {
          groups.set(key, []);
        }
        groups.get(key).push(r * 9 + c);
      }
    }
  }
  const marked = new Set();
  for (const cells of groups.values()) {
    if (cells.length > 1) {
      cells.forEach((cell) => marked.add(cell));
    }
  }
  return [...marked].sort((a, b) => a - b).map((cell) => [Math.floor(cell / 9), cell % 9]);
}

const sudoku = { isValidSudoku, conflictingCells };
export default sudoku;
