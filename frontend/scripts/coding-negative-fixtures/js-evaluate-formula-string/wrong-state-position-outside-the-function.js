// Wrong: keeps the position outside the function, and sets it back only at the end, so a mistake breaks the next call
// Fails: gives the same answer again after other calls
// Fails: does not round
// Fails: throws for a character that no formula has
// Fails: throws for a second minus sign
// Fails: throws for two values without an operator between them
// Fails: returns null when the formula divides by 0
// Fails: returns null when a step in the middle divides by 0
// Fails: works with 0 at every other place
// Fails: throws when a formula with a division by 0 also has a mistake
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

let at = 0;

function evaluateFormula(text, levels) {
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
  at = 0;
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
