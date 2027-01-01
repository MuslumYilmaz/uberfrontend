// Wrong: reads a part again after a mistake, so the time doubles with every bracket that stays open.
// Fails: throws for a mistake at the end of a long text in time

class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

const WORK_OUT = {
  '+': (left, right) => left + right,
  '-': (left, right) => left - right,
  '*': (left, right) => left * right,
  '/': (left, right) => left / right,
  '~': (left, right) => Math.abs(left - right),
};

const NUMBER = /\d+(?:\.\d+)?/y;

function evaluateFormula(text, levels) {
  let at = 0;
  let dividedByZero = false;

  const skipSpaces = () => {
    while (text[at] === ' ') at += 1;
  };

  const readValue = () => {
    skipSpaces();
    const isNegative = text[at] === '-';
    if (isNegative) {
      at += 1;
      skipSpaces();
    }
    let value;
    if (text[at] === '(') {
      at += 1;
      value = readLevel(0);
      if (text[at] !== ')') throw new FormulaError();
      at += 1;
    } else {
      NUMBER.lastIndex = at;
      const match = NUMBER.exec(text);
      if (match === null) throw new FormulaError();
      at += match[0].length;
      value = Number(match[0]);
    }
    skipSpaces();
    return isNegative ? -value : value;
  };

  const readChain = (level) => {
    let left = readLevel(level + 1);
    while (levels[level].includes(text[at])) {
      const operator = text[at];
      at += 1;
      const right = readLevel(level + 1);
      if (operator === '/' && right === 0) dividedByZero = true;
      left = WORK_OUT[operator](left, right);
    }
    return left;
  };

  // First tries a chain of operators. When that fails, reads again as a single stronger part.
  const readLevel = (level) => {
    if (level === levels.length) return readValue();
    const start = at;
    try {
      return readChain(level);
    } catch {
      at = start;
      return readLevel(level + 1);
    }
  };

  const answer = readLevel(0);
  if (at < text.length) throw new FormulaError();
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
