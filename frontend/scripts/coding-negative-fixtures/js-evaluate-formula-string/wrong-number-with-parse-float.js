// Wrong: reads numbers with parseFloat, which also takes 4e2, .5 and 5.
// Fails: throws for a character that no formula has
// Fails: throws for an operator without a value in front of it
// Fails: throws for a second minus sign
// Fails: throws for a wrong point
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

function evaluateFormula(text, levels) {
  let at = 0; // the position of the next character
  let dividedByZero = false;

  const skipSpaces = () => {
    while (text[at] === ' ') at += 1;
  };

  const readNumber = () => {
    const start = at;
    const value = parseFloat(text.slice(at));
    if (Number.isNaN(value)) throw new FormulaError();
    while (at < text.length && /[\d.e]/.test(text[at])) at += 1;
    return start === at ? NaN : value;
  };

  // Reads a number or a whole bracket, and the minus sign in front of it.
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
      value = readNumber();
    }
    skipSpaces();
    return isNegative ? -value : value;
  };

  // Reads values that are joined by operators of this level or of a stronger one.
  const readLevel = (level) => {
    if (level === levels.length) return readValue();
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

  const answer = readLevel(0);
  if (at < text.length) throw new FormulaError();
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
