// Wrong: rounds the answer to 14 digits.
// Fails: does not round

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
  const number = /\d+(?:\.\d+)?/y;
  let at = 0;
  let dividedByZero = false;

  const skip = () => {
    while (text[at] === ' ') at += 1;
  };

  const readValue = () => {
    skip();
    const isNegative = text[at] === '-';
    if (isNegative) {
      at += 1;
      skip();
    }
    let value;
    if (text[at] === '(') {
      at += 1;
      value = readLevel(0);
      if (text[at] !== ')') throw new FormulaError();
      at += 1;
    } else {
      number.lastIndex = at;
      const match = number.exec(text);
      if (match === null) throw new FormulaError();
      at = number.lastIndex;
      value = Number(match[0]);
    }
    skip();
    return isNegative ? -value : value;
  };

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
  return dividedByZero ? null : Number(answer.toPrecision(14));
}

export default evaluateFormula;
