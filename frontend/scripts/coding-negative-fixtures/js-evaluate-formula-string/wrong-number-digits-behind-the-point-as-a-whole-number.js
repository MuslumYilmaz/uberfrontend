// Wrong: reads the digits behind the point as a number of its own and divides it by 10 until it is less than 1, so 40.075 becomes 40.75
// Fails: reads one number
// Fails: works with 0 at every other place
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
    const [whole, behind = '0'] = match[0].split('.');
    let part = Number(behind);
    while (part >= 1) part /= 10;
    return Number(whole) + part;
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
