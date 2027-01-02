// Wrong: keeps a pattern with the flag g outside the function, so the next call begins where a mistake ended this one
// Fails: gives the same answer again after other calls
// Fails: throws for an operator without a value in front of it
// Fails: throws for a second minus sign
// Fails: throws for two values without an operator between them
// Fails: throws for a wrong point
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

const PART = /\d+(?:\.\d+)?|[^ ]/g;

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
  let match;
  while ((match = PART.exec(text)) !== null) {
    const [part] = match;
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
