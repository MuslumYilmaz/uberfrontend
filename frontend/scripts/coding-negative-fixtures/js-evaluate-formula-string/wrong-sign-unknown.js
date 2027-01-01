// Wrong: does not know a minus sign in front of a value
// Fails: works out the distance between two numbers
// Fails: reads a minus in front of a number as a sign
// Fails: reads a minus in front of a bracket as a sign
// Fails: works out the sign before every operator
// Fails: knows the minus sign when the machine has no operator -
// Fails: works with brackets inside brackets
// Fails: does not call eval or new Function
// Fails: returns null when the formula divides by 0
// Fails: agrees with 400 formulas made at random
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

const NUMBER = /\d+(?:\.\d+)?/y; // y: the number has to begin exactly at lastIndex

function evaluateFormula(text, levels) {
  let at = 0; // the position of the next character
  let dividedByZero = false;

  const skipSpaces = () => {
    while (text[at] === ' ') at += 1;
  };

  const readNumber = () => {
    NUMBER.lastIndex = at;
    const match = NUMBER.exec(text);
    if (match === null) throw new FormulaError();
    at += match[0].length;
    return Number(match[0]);
  };

  // Reads a number or a whole bracket, and the minus sign in front of it.
  const readValue = () => {
    skipSpaces();
    const isNegative = false;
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
