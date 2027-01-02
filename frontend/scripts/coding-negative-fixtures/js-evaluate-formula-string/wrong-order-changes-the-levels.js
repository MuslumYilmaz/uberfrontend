// Wrong: turns the levels of the caller round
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
// Fails: throws for a character that no formula has
// Fails: throws for an operator that the machine does not have
// Fails: throws for an operator without a value in front of it
// Fails: throws for a second minus sign
// Fails: throws for two values without an operator between them
// Fails: throws for a wrong bracket
// Fails: throws for a wrong point
// Fails: throws for a text that ends too early
// Fails: returns null when the formula divides by 0
// Fails: returns null when a step in the middle divides by 0
// Fails: works with 0 at every other place
// Fails: throws when a formula with a division by 0 also has a mistake
// Fails: agrees with 400 formulas made at random
// Fails: works out a long formula with two levels in time
// Fails: works out up to 100 brackets inside each other in time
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

const NUMBER = /\d+(?:\.\d+)?/y; // y: the number has to begin exactly at lastIndex

function evaluateFormula(text, levels) {
  levels.reverse();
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
      value = readLevel(levels.length - 1);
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
    if (level < 0) return readValue();
    let left = readLevel(level - 1);
    while (levels[level].includes(text[at])) {
      const operator = text[at];
      at += 1;
      const right = readLevel(level - 1);
      if (operator === '/' && right === 0) dividedByZero = true;
      left = WORK_OUT[operator](left, right);
    }
    return left;
  };

  const answer = readLevel(levels.length - 1);
  if (at < text.length) throw new FormulaError();
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
