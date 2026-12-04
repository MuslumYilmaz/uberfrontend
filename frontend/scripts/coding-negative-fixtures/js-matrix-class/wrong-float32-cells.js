// Wrong: keeps the cells in a Float32Array to save memory, which rounds values such as 0.1 and whole numbers above 2 ** 24.
// Fails: builds a matrix from rows and reads its cells and size
// Fails: adds two matrices of the same size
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
  #height;
  #width;
  #cells;

  constructor(rows) {
    assertGrid(rows);
    this.#height = rows.length;
    this.#width = rows[0].length;
    this.#cells = Float32Array.from(rows.flat());
  }

  get rowCount() {
    return this.#height;
  }

  get columnCount() {
    return this.#width;
  }

  #at(row, col) {
    return this.#cells[row * this.#width + col];
  }

  get(row, col) {
    assertIndex(row, this.#height, 'row');
    assertIndex(col, this.#width, 'col');
    return this.#at(row, col);
  }

  transpose() {
    const rows = [];
    for (let c = 0; c < this.#width; c++) {
      const row = [];
      for (let r = 0; r < this.#height; r++) {
        row.push(this.#at(r, c));
      }
      rows.push(row);
    }
    return new Matrix(rows);
  }

  rotate() {
    return new Matrix(this.transpose().toArray().map((row) => row.reverse()));
  }

  add(other) {
    assertOperand(other, 'add');
    if (other.#height !== this.#height || other.#width !== this.#width) {
      throw new RangeError('Matrix.add expects a matrix of the same size');
    }
    const rows = [];
    for (let r = 0; r < this.#height; r++) {
      const row = [];
      for (let c = 0; c < this.#width; c++) {
        row.push(this.#at(r, c) + other.#at(r, c));
      }
      rows.push(row);
    }
    return new Matrix(rows);
  }

  multiply(other) {
    assertOperand(other, 'multiply');
    if (this.#width !== other.#height) {
      throw new RangeError('Matrix.multiply expects the other matrix to have one row for each column of this one');
    }
    const rows = [];
    for (let i = 0; i < this.#height; i++) {
      const row = new Array(other.#width).fill(0);
      for (let k = 0; k < this.#width; k++) {
        const factor = this.#at(i, k);
        for (let j = 0; j < other.#width; j++) {
          row[j] += factor * other.#at(k, j);
        }
      }
      rows.push(row);
    }
    return new Matrix(rows);
  }

  toArray() {
    const rows = [];
    for (let r = 0; r < this.#height; r++) {
      rows.push(Array.from(this.#cells.subarray(r * this.#width, (r + 1) * this.#width)));
    }
    return rows;
  }
}

export default Matrix;
