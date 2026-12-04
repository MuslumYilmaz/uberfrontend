// Wrong: the binary search for the first 1 stops at the last cell, so a row of only 0s counts as having one 1.
// Fails: rowWithMostOnes picks the first of tied rows and returns -1 without a 1
// Fails: rowWithMostOnes handles single rows, single columns and full rows
// Fails: rowWithMostOnes agrees with generated matrices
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
  const buckets = [];
  matrix.forEach((row, r) => {
    row.forEach((value, c) => {
      if (buckets[r + c] === undefined) {
        buckets[r + c] = [];
      }
      buckets[r + c].push(value);
    });
  });
  const result = [];
  buckets.forEach((bucket, d) => {
    if (d % 2 === 0) {
      bucket.reverse();
    }
    for (const value of bucket) {
      result.push(value);
    }
  });
  return result;
}

function firstOne(row) {
  let low = 0;
  let high = row.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (row[mid] === 1) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}

function rowWithMostOnes(matrix) {
  assertMatrix(matrix, 'rowWithMostOnes');
  let best = -1;
  let bestOnes = 0;
  for (let r = 0; r < matrix.length; r++) {
    const ones = matrix[r].length - firstOne(matrix[r]);
    if (ones > bestOnes) {
      bestOnes = ones;
      best = r;
    }
  }
  return best;
}

const matrices = { diagonalOrder, rowWithMostOnes };
export default matrices;
