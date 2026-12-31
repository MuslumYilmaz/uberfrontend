// Wrong: makes a whole number out of an answer that is very close to one.
// Fails: does not round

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
  levels.forEach((ops, level) => ops.forEach((op) => levelOf.set(op, level)));
  const values = [];
  const waiting = [];
  let open = 0;
  let zero = false;

  const workOutFrom = (level) => {
    while (waiting.length > 0 && waiting[waiting.length - 1].level >= level) {
      const { mark } = waiting.pop();
      const right = values.pop();
      const left = values.pop();
      if (mark === '/' && right === 0) zero = true;
      values.push(WORK_OUT[mark](left, right));
    }
  };

  let needsValue = true;
  let negative = false;
  for (const [part] of text.matchAll(/\d+(?:\.\d+)?|[^ ]/g)) {
    const level = levelOf.get(part);
    if (needsValue && /\d/.test(part)) {
      values.push(negative ? -Number(part) : Number(part));
      needsValue = false;
      negative = false;
    } else if (needsValue && part === '(') {
      waiting.push({ mark: part, level: -1, negative });
      open += 1;
      negative = false;
    } else if (needsValue && part === '-' && !negative) {
      negative = true;
    } else if (!needsValue && level !== undefined) {
      workOutFrom(level);
      waiting.push({ mark: part, level });
      needsValue = true;
    } else if (!needsValue && part === ')' && open > 0) {
      workOutFrom(0);
      if (waiting.pop().negative) values.push(-values.pop());
      open -= 1;
    } else {
      throw new FormulaError();
    }
  }
  if (needsValue || open > 0) throw new FormulaError();

  workOutFrom(0);
  if (zero) return null;
  const whole = Math.round(values[0]);
  return Math.abs(values[0] - whole) < 1e-12 ? whole : values[0];
}

export default evaluateFormula;
