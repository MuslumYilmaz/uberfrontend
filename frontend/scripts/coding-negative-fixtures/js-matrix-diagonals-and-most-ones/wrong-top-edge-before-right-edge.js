// Wrong: walks cell by cell and, when moving up, checks the top edge before the right edge, so at the top-right corner it steps off the matrix.
// Fails: diagonalOrder walks the diagonals in alternating directions
// Fails: diagonalOrder handles single rows, single columns and empty matrices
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
  let r = 0;
  let c = 0;
  let up = true;
  for (let k = 0; k < rows * cols; k++) {
    result.push(matrix[r][c]);
    if (up) {
      if (r === 0) {
        c++;
        up = false;
      } else if (c === cols - 1) {
        r++;
        up = false;
      } else {
        r--;
        c++;
      }
    } else if (r === rows - 1) {
      c++;
      up = true;
    } else if (c === 0) {
      r++;
      up = true;
    } else {
      r++;
      c--;
    }
  }
  return result;
}

function rowWithMostOnes(matrix) {
  assertMatrix(matrix, 'rowWithMostOnes');
  const cols = matrix.length === 0 ? 0 : matrix[0].length;
  let first = cols;
  let best = -1;
  for (let r = matrix.length - 1; r >= 0; r--) {
    const row = matrix[r];
    if (first > 0 && row[first - 1] === 1) {
      while (first > 0 && row[first - 1] === 1) {
        first--;
      }
      best = r;
    } else if (first < cols && row[first] === 1) {
      best = r;
    }
  }
  return best;
}

const matrices = { diagonalOrder, rowWithMostOnes };
export default matrices;
