// Wrong: knows the sign at the start and behind an open bracket, but not behind an operator
// Fails: works out the distance between two numbers
// Fails: reads a minus in front of a number as a sign
// Fails: reads a minus in front of a bracket as a sign
// Fails: works out the sign before every operator
// Fails: knows the minus sign when the machine has no operator -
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
    } else if (needsValue && part === '-' && !isNegative && (values.length === 0 || waiting[waiting.length - 1]?.mark === '(')) {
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
