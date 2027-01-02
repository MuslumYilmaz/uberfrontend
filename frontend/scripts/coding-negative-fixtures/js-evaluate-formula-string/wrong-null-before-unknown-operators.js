// Wrong: returns null at a division by 0 before it has seen an operator that the machine does not have.
// Fails: throws when a formula with a division by 0 also has a mistake

class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

const DIVIDED_BY_ZERO = Symbol('divided by zero');

// Checks the syntax with all five operators.
function checkSyntax(text) {
  let needsValue = true;
  let signed = false;
  let open = 0;
  for (const [part] of text.matchAll(/\d+(?:\.\d+)?|[^ ]/g)) {
    if (needsValue && /\d/.test(part)) {
      needsValue = false;
      signed = false;
    } else if (needsValue && part === '(') {
      open += 1;
      signed = false;
    } else if (needsValue && part === '-' && !signed) {
      signed = true;
    } else if (!needsValue && '+-*/~'.includes(part)) {
      needsValue = true;
    } else if (!needsValue && part === ')' && open > 0) {
      open -= 1;
    } else {
      throw new FormulaError();
    }
  }
  if (needsValue || open > 0) throw new FormulaError();
}

function evaluateFormula(text, levels) {
  checkSyntax(text);
  const number = /\d+(?:\.\d+)?/y;
  let at = 0;

  const skip = () => {
    while (text[at] === ' ') at += 1;
  };

  const readValue = () => {
    skip();
    let sign = 1;
    if (text[at] === '-') {
      sign = -1;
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
      number.lastIndex = at;
      value = Number(number.exec(text)[0]);
      at = number.lastIndex;
    }
    skip();
    return sign * value;
  };

  const readLevel = (level) => {
    if (level === levels.length) return readValue();
    let left = readLevel(level + 1);
    while (levels[level].includes(text[at])) {
      const operator = text[at];
      at += 1;
      const right = readLevel(level + 1);
      if (operator === '+') left += right;
      else if (operator === '-') left -= right;
      else if (operator === '*') left *= right;
      else if (operator === '~') left = Math.abs(left - right);
      else if (right === 0) throw DIVIDED_BY_ZERO;
      else left /= right;
    }
    return left;
  };

  try {
    const answer = readLevel(0);
    if (at < text.length) throw new FormulaError();
    return answer;
  } catch (error) {
    if (error === DIVIDED_BY_ZERO) return null;
    throw error;
  }
}

export default evaluateFormula;
