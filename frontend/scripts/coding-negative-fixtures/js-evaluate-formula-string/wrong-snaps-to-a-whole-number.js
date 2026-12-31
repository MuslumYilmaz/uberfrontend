// Wrong: makes a whole number out of an answer that is close to one.
// Fails: does not round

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

function evaluateFormula(text, levels) {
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
  if (byZero) return null;
  // Hide floating point noise.
  const whole = Math.round(answer);
  return Math.abs(answer - whole) < 1e-9 ? whole : answer;
}

export default evaluateFormula;
