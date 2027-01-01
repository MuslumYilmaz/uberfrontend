// Right: checks the text first, and then has one function that goes on while the next operator is strong enough.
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

// Goes through the text once and collects its parts. Throws at the first mistake.
function readTokens(text, levels) {
  const operators = levels.flat();
  const tokens = [];
  let open = 0;
  let wantsValue = true;
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (char >= '0' && char <= '9' && wantsValue) {
      let end = i + 1;
      while (text[end] >= '0' && text[end] <= '9') end += 1;
      if (text[end] === '.' && text[end + 1] >= '0' && text[end + 1] <= '9') {
        end += 1;
        while (text[end] >= '0' && text[end] <= '9') end += 1;
      }
      tokens.push({ kind: 'number', value: parseFloat(text.slice(i, end)) });
      wantsValue = false;
      i = end;
      continue;
    }
    if (wantsValue && char === '(') {
      tokens.push({ kind: 'open' });
      open += 1;
    } else if (wantsValue && char === '-' && tokens[tokens.length - 1]?.kind !== 'sign') {
      tokens.push({ kind: 'sign' });
    } else if (!wantsValue && char === ')' && open > 0) {
      tokens.push({ kind: 'close' });
      open -= 1;
    } else if (!wantsValue && operators.includes(char)) {
      tokens.push({ kind: 'operator', operator: char });
      wantsValue = true;
    } else if (char !== ' ') {
      throw new FormulaError();
    }
    i += 1;
  }
  if (wantsValue || open > 0) throw new FormulaError();
  return tokens;
}

function evaluateFormula(text, levels) {
  const tokens = readTokens(text, levels);
  const strengthOf = (operator) => levels.findIndex((level) => level.includes(operator));
  let next = 0;
  let impossible = false;

  function value() {
    const token = tokens[next++];
    if (token.kind === 'number') return token.value;
    if (token.kind === 'sign') return 0 - value();
    const inside = climb(0);
    next += 1;
    return inside;
  }

  function climb(weakest) {
    let left = value();
    while (next < tokens.length && tokens[next].kind === 'operator') {
      const { operator } = tokens[next];
      const strength = strengthOf(operator);
      if (strength < weakest) break;
      next += 1;
      const right = climb(strength + 1);
      impossible ||= operator === '/' && right === 0;
      left = WORK_OUT[operator](left, right);
    }
    return left;
  }

  const answer = climb(0);
  return impossible ? null : answer;
}

export default evaluateFormula;
