// Wrong: checks each row as the walk reaches it and stops at a row of all 1s, so a bad row after it is never checked.
// Fails: rowWithMostOnes throws a TypeError for a matrix that is not an array of equal-length rows
function assertMatrix(matrix, name) {
  if (!Array.isArray(matrix)) {
    throw new TypeError(`${name} expects an array of rows`);
  }
  for (const row of matrix) {
    if (!Array.isArray(row) || row.length !== matrix[0].length) {
      throw new TypeError(`${name} expects every row to be an array of the same length`);
    }
  }
}

function assertNumberCells(matrix) {
  for (const row of matrix) {
    for (const value of row) {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new TypeError('diagonalOrder expects every cell to be a finite number');
      }
    }
  }
}

function diagonalOrder(matrix) {
  assertMatrix(matrix, 'diagonalOrder');
  assertNumberCells(matrix);
  const rows = matrix.length;
  const cols = rows === 0 ? 0 : matrix[0].length;
  const result = [];
  for (let d = 0; d <= rows + cols - 2; d++) {
    const low = Math.max(0, d - cols + 1);
    const high = Math.min(d, rows - 1);
    if (d % 2 === 0) {
      for (let r = high; r >= low; r--) {
        result.push(matrix[r][d - r]);
      }
    } else {
      for (let r = low; r <= high; r++) {
        result.push(matrix[r][d - r]);
      }
    }
  }
  return result;
}

function rowWithMostOnes(matrix) {
  if (!Array.isArray(matrix)) {
    throw new TypeError('rowWithMostOnes expects an array of rows');
  }
  const cols = matrix.length === 0 || !Array.isArray(matrix[0]) ? 0 : matrix[0].length;
  let col = cols - 1;
  let best = -1;
  for (let r = 0; r < matrix.length; r++) {
    if (!Array.isArray(matrix[r]) || matrix[r].length !== cols) {
      throw new TypeError('rowWithMostOnes expects every row to be an array of the same length');
    }
    if (col < 0) {
      break;
    }
    while (col >= 0 && matrix[r][col] === 1) {
      col--;
      best = r;
    }
  }
  return best;
}

const matrices = { diagonalOrder, rowWithMostOnes };
export default matrices;
