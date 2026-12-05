// Wrong: remembers the result of rotate and transpose and hands the same Matrix back on later calls, since the matrix never changes.
// Fails: returns fresh rows from toArray and new matrices from every operation
function assertGrid(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new TypeError('Matrix expects a non-empty array of rows');
  }
  for (const row of rows) {
    if (!Array.isArray(row) || row.length === 0 || row.length !== rows[0].length) {
      throw new TypeError('Matrix expects every row to be a non-empty array of the same length');
    }
    for (const value of row) {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new TypeError('Matrix expects every cell to be a finite number');
      }
    }
  }
}

function assertIndex(value, size, name) {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new TypeError(`Matrix.get expects ${name} to be an integer`);
  }
  if (value < 0 || value >= size) {
    throw new RangeError(`Matrix.get expects ${name} to be at least 0 and below ${size}`);
  }
}

function assertOperand(other, name) {
  if (!(other instanceof Matrix)) {
    throw new TypeError(`Matrix.${name} expects another Matrix`);
  }
}

class Matrix {
  #rows;

  constructor(rows) {
    assertGrid(rows);
    this.#rows = rows.map((row) => [...row]);
  }

  get rowCount() {
    return this.#rows.length;
  }

  get columnCount() {
    return this.#rows[0].length;
  }

  get(row, col) {
    assertIndex(row, this.rowCount, 'row');
    assertIndex(col, this.columnCount, 'col');
    return this.#rows[row][col];
  }

  #turned = null;

  #flipped = null;

  rotate() {
    if (this.#turned !== null) {
      return this.#turned;
    }
    const height = this.rowCount;
    const turned = [];
    for (let c = 0; c < this.columnCount; c++) {
      const row = [];
      for (let r = height - 1; r >= 0; r--) {
        row.push(this.#rows[r][c]);
      }
      turned.push(row);
    }
    this.#turned = new Matrix(turned);
    return this.#turned;
  }

  transpose() {
    if (this.#flipped !== null) {
      return this.#flipped;
    }
    const flipped = [];
    for (let c = 0; c < this.columnCount; c++) {
      flipped.push(this.#rows.map((row) => row[c]));
    }
    this.#flipped = new Matrix(flipped);
    return this.#flipped;
  }

  add(other) {
    assertOperand(other, 'add');
    if (other.rowCount !== this.rowCount || other.columnCount !== this.columnCount) {
      throw new RangeError('Matrix.add expects a matrix of the same size');
    }
    return new Matrix(this.#rows.map((row, r) => row.map((value, c) => value + other.#rows[r][c])));
  }

  multiply(other) {
    assertOperand(other, 'multiply');
    if (this.columnCount !== other.rowCount) {
      throw new RangeError('Matrix.multiply expects the other matrix to have one row for each column of this one');
    }
    const product = this.#rows.map((row) => {
      const out = [];
      for (let c = 0; c < other.columnCount; c++) {
        let sum = 0;
        for (let k = 0; k < row.length; k++) {
          sum += row[k] * other.#rows[k][c];
        }
        out.push(sum);
      }
      return out;
    });
    return new Matrix(product);
  }

  toArray() {
    return this.#rows.map((row) => [...row]);
  }
}

export default Matrix;
