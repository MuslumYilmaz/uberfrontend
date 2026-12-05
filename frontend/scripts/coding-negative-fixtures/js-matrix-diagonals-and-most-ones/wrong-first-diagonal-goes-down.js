// Wrong: reads the odd diagonals upwards and the even ones downwards, so every diagonal after the first runs the wrong way.
// Fails: diagonalOrder walks the diagonals in alternating directions
// Fails: diagonalOrder handles 100,000 cells in long, thin matrices
// Fails: diagonalOrder follows the diagonal rules on generated matrices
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
    if (d % 2 === 1) {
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
  assertMatrix(matrix, 'rowWithMostOnes');
  const cols = matrix.length === 0 ? 0 : matrix[0].length;
  let col = cols - 1;
  let best = -1;
  for (let r = 0; r < matrix.length; r++) {
    while (col >= 0 && matrix[r][col] === 1) {
      col--;
      best = r;
    }
  }
  return best;
}

const matrices = { diagonalOrder, rowWithMostOnes };
export default matrices;
