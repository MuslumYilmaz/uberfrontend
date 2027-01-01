// Wrong: takes + as an operator of every machine.
// Fails: throws for an operator that the machine does not have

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
  const levelOf = new Map([['+', 0]]);
  levels.forEach((operators, level) => operators.forEach((operator) => levelOf.set(operator, level)));

  const values = [];
  const waiting = [];
  let openBrackets = 0;
  let dividedByZero = false;

  const workOutFrom = (level) => {
    while (waiting.length > 0 && waiting[waiting.length - 1].level >= level) {
      const { mark } = waiting.pop();
      const right = values.pop();
      const left = values.pop();
      if (mark === '/' && right === 0) dividedByZero = true;
      values.push(WORK_OUT[mark](left, right));
    }
  };

  let needsValue = true;
  let isNegative = false;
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
      workOutFrom(level);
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
