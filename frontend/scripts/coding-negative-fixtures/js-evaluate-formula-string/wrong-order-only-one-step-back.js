// Wrong: works out only one waiting operator before the next one
// Fails: works out a stronger level before a weaker one
// Fails: gives other answers for the same text on other machines
// Fails: uses the same levels inside brackets
// Fails: agrees with 400 formulas made at random
// Fails: works out a long formula with two levels in time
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
  const levelOf = new Map();
  levels.forEach((operators, level) => operators.forEach((operator) => levelOf.set(operator, level)));

  const values = []; // the numbers that still need an operator
  const waiting = []; // the operators and the open brackets that are not finished
  let openBrackets = 0;
  let dividedByZero = false;

  // Works out the last operators, back to the first one that is weaker than this level.
  const workOutFrom = (level) => {
    while (waiting.length > 0 && waiting[waiting.length - 1].level >= level) {
      const { mark } = waiting.pop();
      const right = values.pop();
      const left = values.pop();
      if (mark === '/' && right === 0) dividedByZero = true;
      values.push(WORK_OUT[mark](left, right));
    }
  };

  let needsValue = true; // true when a number or a bracket has to come next
  let isNegative = false; // true when a minus sign is waiting for its number or bracket
  for (const [part] of text.matchAll(/\d+(?:\.\d+)?|[^ ]/g)) {
    const level = levelOf.get(part);
    if (needsValue && /\d/.test(part)) {
      values.push(isNegative ? -Number(part) : Number(part));
      needsValue = false;
      isNegative = false;
    } else if (needsValue && part === '(') {
      waiting.push({ mark: part, level: -1, isNegative });
      openBrackets += 1;
      isNegative = false;
    } else if (needsValue && part === '-' && !isNegative) {
      isNegative = true;
    } else if (!needsValue && level !== undefined) {
      if (waiting.length > 0 && waiting[waiting.length - 1].level >= level) {
        const { mark } = waiting.pop();
        const right = values.pop();
        const left = values.pop();
        if (mark === '/' && right === 0) dividedByZero = true;
        values.push(WORK_OUT[mark](left, right));
      }
      waiting.push({ mark: part, level, isNegative: false });
      needsValue = true;
    } else if (!needsValue && part === ')' && openBrackets > 0) {
      workOutFrom(0);
      if (waiting.pop().isNegative) values.push(-values.pop());
      openBrackets -= 1;
    } else {
      throw new FormulaError();
    }
  }
  if (needsValue || openBrackets > 0) throw new FormulaError();

  workOutFrom(0);
  return dividedByZero ? null : values[0];
}

export default evaluateFormula;
