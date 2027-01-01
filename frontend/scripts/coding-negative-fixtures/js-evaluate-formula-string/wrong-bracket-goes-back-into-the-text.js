// Wrong: writes the answer of a bracket back into the text, and a very small or very large one has the letter e in it.
// Fails: does not round

class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

function evaluateFormula(text, levels) {
  if (text.includes('#')) throw new FormulaError();
  let zero = false;

  const apply = (a, op, b) => {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '*') return a * b;
    if (op === '~') return Math.abs(a - b);
    if (b === 0) {
      zero = true;
      return 0;
    }
    return a / b;
  };

  const flat = (part) => {
    const NUMBER = /(?:#-?)?\d+(?:\.\d+)?/y;
    let at = 0;
    const space = () => {
      while (part[at] === ' ') at += 1;
    };
    const value = () => {
      space();
      let sign = 1;
      if (part[at] === '-') {
        sign = -1;
        at += 1;
        space();
      }
      NUMBER.lastIndex = at;
      const match = NUMBER.exec(part);
      if (match === null) throw new FormulaError();
      at += match[0].length;
      space();
      return sign * Number(match[0].replace('#', ''));
    };
    const level = (i) => {
      if (i === levels.length) return value();
      let left = level(i + 1);
      while (levels[i].includes(part[at])) {
        const op = part[at];
        at += 1;
        left = apply(left, op, level(i + 1));
      }
      return left;
    };
    const result = level(0);
    if (at < part.length) throw new FormulaError();
    return result;
  };

  let rest = text;
  const inner = /\(([^()]*)\)/;
  while (inner.test(rest)) rest = rest.replace(inner, (_, body) => ` #${flat(body)} `);
  const answer = flat(rest);
  return zero ? null : answer;
}

export default evaluateFormula;
