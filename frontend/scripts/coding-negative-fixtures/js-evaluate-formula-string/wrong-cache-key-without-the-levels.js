// Wrong: keeps its answers under a key that does not say where a level ends.
// Fails: gives the same answer again after other calls

class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

const WORK_OUT = {
  '+': (l, r) => l + r,
  '-': (l, r) => l - r,
  '*': (l, r) => l * r,
  '/': (l, r) => l / r,
  '~': (l, r) => Math.abs(l - r),
};

const cache = new Map();

function evaluateFormula(text, levels) {
  const key = `${levels.length}:${levels}:${text}`;
  if (cache.has(key)) return cache.get(key);

  const NUMBER = /\d+(?:\.\d+)?/y;
  let at = 0;
  let byZero = false;
  const skip = () => {
    while (text[at] === ' ') at += 1;
  };
  const readValue = () => {
    skip();
    const negative = text[at] === '-';
    if (negative) {
      at += 1;
      skip();
    }
    let value;
    if (text[at] === '(') {
      at += 1;
      value = readLevel(0);
      if (text[at] !== ')') throw new FormulaError();
      at += 1;
    } else {
      NUMBER.lastIndex = at;
      const match = NUMBER.exec(text);
      if (!match) throw new FormulaError();
      at += match[0].length;
      value = Number(match[0]);
    }
    skip();
    return negative ? -value : value;
  };
  const readLevel = (level) => {
    if (level === levels.length) return readValue();
    let left = readLevel(level + 1);
    while (levels[level].includes(text[at])) {
      const operator = text[at++];
      const right = readLevel(level + 1);
      if (operator === '/' && right === 0) byZero = true;
      left = WORK_OUT[operator](left, right);
    }
    return left;
  };

  const answer = readLevel(0);
  if (at < text.length) throw new FormulaError();
  const result = byZero ? null : answer;
  cache.set(key, result);
  return result;
}

export default evaluateFormula;
