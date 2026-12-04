// Wrong: rejects the cell kinds it thought of (null, undefined, booleans, NaN, Infinity and objects) instead of accepting only finite numbers and strings, so a BigInt, a function or a symbol gets through.
// Fails: throws a TypeError for a sheet that is not a grid of numbers and strings
const TERM = /^ *(?:([a-zA-Z])(\d+)|(\d+(?:\.\d+)?)) *$/;

function assertSheet(sheet) {
  if (!Array.isArray(sheet)) {
    throw new TypeError('evaluateSheet expects an array of rows');
  }
  for (let r = 0; r < sheet.length; r++) {
    const row = sheet[r];
    if (!Array.isArray(row) || row.length !== sheet[0].length) {
      throw new TypeError('evaluateSheet expects every row to be an array of the same length');
    }
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      if (cell === null || cell === undefined || typeof cell === 'boolean' || typeof cell === 'object' || (typeof cell === 'number' && !Number.isFinite(cell))) {
        throw new TypeError(`evaluateSheet expects row ${r + 1}, column ${c + 1} to hold a finite number or a string`);
      }
    }
  }
}

function parseExpression(text) {
  const pieces = text.split(/([+-])/);
  const terms = [];
  for (let i = 0; i < pieces.length; i += 2) {
    const match = TERM.exec(pieces[i]);
    if (match === null) {
      throw new SyntaxError(`evaluateSheet cannot read the expression '${text}'`);
    }
    const sign = i > 0 && pieces[i - 1] === '-' ? -1 : 1;
    if (match[1] !== undefined) {
      terms.push({ sign, cell: [Number(match[2]) - 1, match[1].toLowerCase().charCodeAt(0) - 97], value: 0 });
    } else {
      terms.push({ sign, cell: null, value: Number(match[3]) });
    }
  }
  return terms;
}

function evaluateSheet(sheet) {
  assertSheet(sheet);
  const height = sheet.length;
  const width = height === 0 ? 0 : sheet[0].length;
  const values = sheet.map((row) => new Array(row.length));
  const state = sheet.map((row) => new Array(row.length).fill(0));
  const valueOf = (row, col) => {
    if (row < 0 || row >= height || col >= width) {
      throw new ReferenceError(`evaluateSheet found a reference outside the ${height} x ${width} sheet`);
    }
    if (state[row][col] === 2) {
      return values[row][col];
    }
    if (state[row][col] === 1) {
      throw new ReferenceError('evaluateSheet found a cycle of references');
    }
    state[row][col] = 1;
    const cell = sheet[row][col];
    let value = 0;
    if (typeof cell === 'number') {
      value = cell;
    } else {
      for (const term of parseExpression(cell)) {
        value += term.sign * (term.cell === null ? term.value : valueOf(term.cell[0], term.cell[1]));
      }
    }
    values[row][col] = value;
    state[row][col] = 2;
    return value;
  };
  return sheet.map((row, r) => row.map((_, c) => valueOf(r, c)));
}

export default evaluateSheet;
