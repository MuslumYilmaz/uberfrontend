// Right: a character-by-character scanner instead of a regular expression, a Map of finished cells and a Set holding the cells on the current path.
function evaluateSheet(sheet) {
  if (!Array.isArray(sheet)) {
    throw new TypeError('sheet must be an array of rows');
  }
  const width = sheet.length > 0 && Array.isArray(sheet[0]) ? sheet[0].length : 0;
  for (let r = 0; r < sheet.length; r++) {
    const row = sheet[r];
    if (!Array.isArray(row) || row.length !== width) {
      throw new TypeError('rows must be arrays of the same length');
    }
    for (let c = 0; c < width; c++) {
      const cell = row[c];
      if (!(typeof cell === 'string' || Number.isFinite(cell))) {
        throw new TypeError('cells must be finite numbers or strings');
      }
    }
  }
  const isDigit = (ch) => ch >= '0' && ch <= '9';
  const scan = (text) => {
    const terms = [];
    let i = 0;
    let sign = 1;
    const skipSpaces = () => {
      while (text[i] === ' ') {
        i++;
      }
    };
    for (;;) {
      skipSpaces();
      const letter = (text[i] ?? '').toLowerCase();
      if (letter.length === 1 && letter >= 'a' && letter <= 'z') {
        i++;
        const start = i;
        while (isDigit(text[i] ?? '')) {
          i++;
        }
        if (i === start) {
          throw new SyntaxError('a reference needs a row number');
        }
        terms.push({ sign, cell: [Number(text.slice(start, i)) - 1, letter.charCodeAt(0) - 97] });
      } else if (isDigit(text[i] ?? '')) {
        const start = i;
        while (isDigit(text[i] ?? '')) {
          i++;
        }
        if (text[i] === '.') {
          i++;
          const fraction = i;
          while (isDigit(text[i] ?? '')) {
            i++;
          }
          if (i === fraction) {
            throw new SyntaxError('a decimal point needs digits after it');
          }
        }
        terms.push({ sign, value: Number(text.slice(start, i)) });
      } else {
        throw new SyntaxError('expected a reference or a number');
      }
      skipSpaces();
      if (i === text.length) {
        return terms;
      }
      if (text[i] !== '+' && text[i] !== '-') {
        throw new SyntaxError('expected + or -');
      }
      sign = text[i] === '+' ? 1 : -1;
      i++;
    }
  };
  const height = sheet.length;
  const done = new Map();
  const path = new Set();
  const valueOf = (row, col) => {
    if (row < 0 || row >= height || col >= width) {
      throw new ReferenceError('reference outside the sheet');
    }
    const key = `${row},${col}`;
    if (done.has(key)) {
      return done.get(key);
    }
    if (path.has(key)) {
      throw new ReferenceError('cycle of references');
    }
    path.add(key);
    const cell = sheet[row][col];
    let total = cell;
    if (typeof cell === 'string') {
      total = null;
      for (const term of scan(cell)) {
        const part = term.cell ? valueOf(term.cell[0], term.cell[1]) : term.value;
        total = total === null ? part : term.sign === 1 ? total + part : total - part;
      }
    }
    path.delete(key);
    done.set(key, total);
    return total;
  };
  return sheet.map((row, r) => row.map((_, c) => valueOf(r, c)));
}

export default evaluateSheet;
