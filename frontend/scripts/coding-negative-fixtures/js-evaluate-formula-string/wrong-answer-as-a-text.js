// Wrong: returns the answer as a text
// Fails: reads one number
// Fails: works out one operator between two numbers
// Fails: works out the distance between two numbers
// Fails: works with many spaces and without spaces
// Fails: reads a minus in front of a number as a sign
// Fails: reads a minus in front of a bracket as a sign
// Fails: works out the sign before every operator
// Fails: knows the minus sign when the machine has no operator -
// Fails: goes from left to right on the same level
// Fails: works out a stronger level before a weaker one
// Fails: gives other answers for the same text on other machines
// Fails: works with one level for each operator
// Fails: works with levels that hold only some of the operators
// Fails: works out what stands in brackets first
// Fails: works with brackets inside brackets
// Fails: uses the same levels inside brackets
// Fails: does not call eval or new Function
// Fails: gives the same answer again after other calls
// Fails: does not round
// Fails: works with 0 at every other place
// Fails: agrees with 400 formulas made at random
// Fails: works out a long formula without brackets in time
// Fails: works out a long formula with two levels in time
// Fails: works out many small brackets in time
// Fails: works out up to 100 brackets inside each other in time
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
  return dividedByZero ? null : String(answer);
}

export default evaluateFormula;
