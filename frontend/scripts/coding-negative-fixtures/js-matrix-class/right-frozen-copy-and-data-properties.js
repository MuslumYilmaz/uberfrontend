// Right: a deeply frozen private copy, sizes as read-only own data properties, and products built with reduce over the transposed operand.
const check = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(rows[0]) || rows[0].length === 0) {
    throw new TypeError('Matrix needs a non-empty grid');
  }
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row) || row.length !== rows[0].length) {
      throw new TypeError('Matrix needs rows of the same length');
    }
    for (let c = 0; c < row.length; c++) {
      if (!Number.isFinite(row[c])) {
        throw new TypeError('Matrix needs finite numbers');
      }
    }
  }
};

class Matrix {
  #data;

  constructor(rows) {
    check(rows);
    this.#data = Object.freeze(rows.map((row) => Object.freeze(row.slice())));
    Object.defineProperty(this, 'rowCount', { value: rows.length, enumerable: true });
    Object.defineProperty(this, 'columnCount', { value: rows[0].length, enumerable: true });
  }

  get(row, col) {
    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      throw new TypeError('positions are integers');
    }
    if (row < 0 || col < 0 || row >= this.rowCount || col >= this.columnCount) {
      throw new RangeError('position outside the matrix');
    }
    return this.#data[row][col];
  }

  rotate() {
    return new Matrix(this.#data[0].map((_, c) => this.#data.map((row) => row[c]).reverse()));
  }

  transpose() {
    return new Matrix(this.#data[0].map((_, c) => this.#data.map((row) => row[c])));
  }

  add(other) {
    if (!(other instanceof Matrix)) {
      throw new TypeError('add needs a Matrix');
    }
    if (other.rowCount !== this.rowCount || other.columnCount !== this.columnCount) {
      throw new RangeError('add needs the same size');
    }
    const right = other.toArray();
    return new Matrix(this.#data.map((row, r) => row.map((value, c) => value + right[r][c])));
  }

  multiply(other) {
    if (!(other instanceof Matrix)) {
      throw new TypeError('multiply needs a Matrix');
    }
    if (this.columnCount !== other.rowCount) {
      throw new RangeError('multiply needs matching inner sizes');
    }
    const columns = other.transpose().toArray();
    return new Matrix(this.#data.map((row) => columns.map((column) => row.reduce((sum, value, k) => sum + value * column[k], 0))));
  }

  toArray() {
    return this.#data.map((row) => [...row]);
  }
}

export default Matrix;
