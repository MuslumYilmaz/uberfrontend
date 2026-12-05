// Wrong: applies each operator to everything on its right, so 'a1-b1-c1' becomes a1 - (b1 - c1).
// Fails: adds and subtracts from left to right, with decimals and negative cells
// Fails: agrees with a step-by-step model on generated sheets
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
      if (typeof cell !== 'string' && (typeof cell !== 'number' || !Number.isFinite(cell))) {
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
      const terms = parseExpression(cell);
      const termValue = (term) => (term.cell === null ? term.value : valueOf(term.cell[0], term.cell[1]));
      value = termValue(terms[terms.length - 1]);
      for (let i = terms.length - 2; i >= 0; i--) {
        value = terms[i + 1].sign === 1 ? termValue(terms[i]) + value : termValue(terms[i]) - value;
      }
    }
    values[row][col] = value;
    state[row][col] = 2;
    return value;
  };
  return sheet.map((row, r) => row.map((_, c) => valueOf(r, c)));
}

export default evaluateSheet;
