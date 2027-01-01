// Wrong: takes a missing number as 0 and skips what it does not know
// Fails: throws for a character that no formula has
// Fails: throws for an operator that the machine does not have
// Fails: throws for an operator without a value in front of it
// Fails: throws for a second minus sign
// Fails: throws for two values without an operator between them
// Fails: throws for a wrong bracket
// Fails: throws for a wrong point
// Fails: throws for a text that ends too early
// Fails: throws when a formula with a division by 0 also has a mistake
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

function evaluateFormula(text, levels) {
  const parts = text.match(/\d+(?:\.\d+)?|[-+*/~()]/g) ?? [];
  let next = 0;
  let dividedByZero = false;
  const readValue = () => {
    if (parts[next] === '-') {
      next += 1;
      return -readValue();
    }
    if (parts[next] === '(') {
      next += 1;
      const value = readLevel(0);
      next += 1;
      return value;
    }
    return Number(parts[next++] ?? 0);
  };
  const readLevel = (level) => {
    if (level === levels.length) return readValue();
    let left = readLevel(level + 1);
    while (levels[level].includes(parts[next])) {
      const operator = parts[next++];
      const right = readLevel(level + 1);
      if (operator === '/' && right === 0) dividedByZero = true;
      left = WORK_OUT[operator](left, right);
    }
    return left;
  };
  const answer = readLevel(0);
  return dividedByZero ? null : answer;
}

export default evaluateFormula;
