// Wrong: keeps each cell's dependents in a Set but counts every reference, so a cell that names the same cell twice never becomes ready and is reported as a cycle.
// Fails: evaluates cells that several expressions share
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
  const total = height * width;
  const terms = new Array(total).fill(null);
  const waiting = new Array(total).fill(0);
  const dependents = Array.from({ length: total }, () => new Set());
  for (let index = 0; index < total; index++) {
    const cell = sheet[Math.floor(index / width)][index % width];
    if (typeof cell === 'number') {
      continue;
    }
    terms[index] = parseExpression(cell);
    for (const term of terms[index]) {
      if (term.cell === null) {
        continue;
      }
      const [row, col] = term.cell;
      if (row < 0 || row >= height || col >= width) {
        throw new ReferenceError(`evaluateSheet found a reference outside the ${height} x ${width} sheet`);
      }
      dependents[row * width + col].add(index);
      waiting[index]++;
    }
  }
  const values = new Array(total);
  const ready = [];
  for (let index = 0; index < total; index++) {
    if (waiting[index] === 0) {
      ready.push(index);
    }
  }
  for (let next = 0; next < ready.length; next++) {
    const index = ready[next];
    if (terms[index] === null) {
      values[index] = sheet[Math.floor(index / width)][index % width];
    } else {
      let value = 0;
      for (const term of terms[index]) {
        value += term.sign * (term.cell === null ? term.value : values[term.cell[0] * width + term.cell[1]]);
      }
      values[index] = value;
    }
    for (const dependent of dependents[index]) {
      waiting[dependent]--;
      if (waiting[dependent] === 0) {
        ready.push(dependent);
      }
    }
  }
  if (ready.length < total) {
    throw new ReferenceError('evaluateSheet found a cycle of references');
  }
  return sheet.map((row, r) => row.map((_, c) => values[r * width + c]));
}

export default evaluateSheet;
