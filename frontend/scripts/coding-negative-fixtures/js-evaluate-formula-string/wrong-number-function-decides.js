// Wrong: lets Number() decide what a number is, so 0x10 counts as one.
// Fails: throws for a character that no formula has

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

const isNumber = (part) =>
  !part.startsWith('.') && !part.endsWith('.') && !part.includes('e') && !Number.isNaN(Number(part));

function evaluateFormula(text, levels) {
  const levelOf = new Map();
  levels.forEach((list, level) => list.forEach((op) => levelOf.set(op, level)));
  const values = [];
  const waiting = [];
  let open = 0;
  let zero = false;

  const workOutFrom = (level) => {
    while (waiting.length > 0 && waiting[waiting.length - 1].level >= level) {
      const { mark } = waiting.pop();
      const b = values.pop();
      const a = values.pop();
      if (mark === '/' && b === 0) zero = true;
      values.push(WORK_OUT[mark](a, b));
    }
  };

  let wantsValue = true;
  let negative = false;
  for (const part of text.match(/[-+*/~()]|[^-+*/~() ]+/g) || []) {
    const level = levelOf.get(part);
    if (wantsValue && isNumber(part)) {
      values.push(negative ? -Number(part) : Number(part));
      wantsValue = false;
      negative = false;
    } else if (wantsValue && part === '(') {
      waiting.push({ mark: part, level: -1, negative });
      open += 1;
      negative = false;
    } else if (wantsValue && part === '-' && !negative) {
      negative = true;
    } else if (!wantsValue && level !== undefined) {
      workOutFrom(level);
      waiting.push({ mark: part, level });
      wantsValue = true;
    } else if (!wantsValue && part === ')' && open > 0) {
      workOutFrom(0);
      if (waiting.pop().negative) values.push(-values.pop());
      open -= 1;
    } else {
      throw new FormulaError();
    }
  }
  if (wantsValue || open > 0) throw new FormulaError();
  workOutFrom(0);
  return zero ? null : values[0];
}

export default evaluateFormula;
