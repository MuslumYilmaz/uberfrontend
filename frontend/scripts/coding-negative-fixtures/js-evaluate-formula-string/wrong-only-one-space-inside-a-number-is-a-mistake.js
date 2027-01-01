// Wrong: finds one space inside a number, but not two.
// Fails: throws for two values without an operator between them
// Fails: throws for a wrong point

class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

const WORK_OUT = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '~': (a, b) => Math.abs(a - b),
};

function evaluateFormula(text, levels) {
  if (/[\d.] [\d.]/.test(text)) throw new FormulaError();
  const compact = text.replace(/ /g, '');
  let at = 0;
  let dividedByZero = false;
  const number = /\d+(?:\.\d+)?/y;

  const readValue = () => {
    const isNegative = compact[at] === '-';
    if (isNegative) at += 1;
    let value;
    if (compact[at] === '(') {
      at += 1;
      value = readLevel(0);
      if (compact[at] !== ')') throw new FormulaError();
      at += 1;
    } else {
      number.lastIndex = at;
      const match = number.exec(compact);
      if (!match) throw new FormulaError();
      at += match[0].length;
      value = Number(match[0]);
    }
    return isNegative ? -value : value;
  };

  const readLevel = (level) => {
    if (level === levels.length) return readValue();
    let left = readLevel(level + 1);
    while (levels[level].includes(compact[at])) {
      const op = compact[at];
      at += 1;
      const right = readLevel(level + 1);
      if (op === '/' && right === 0) dividedByZero = true;
      left = WORK_OUT[op](left, right);
    }
    return left;
  };

  const answer = readLevel(0);
  if (at < compact.length) throw new FormulaError();
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
