// Right: cuts the list of parts at all operators of the weakest level at once, and works out the pieces with the other levels.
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
  const workOut = (tokens, level) => {
    if (level === levels.length) {
      if (tokens[0].kind === 'sign') {
        const value = workOut(tokens.slice(1), level);
        return value === null ? null : -value;
      }
      return tokens[0].kind === 'number' ? tokens[0].value : workOut(tokens.slice(1, -1), 0);
    }
    let depth = 0;
    const pieces = [[]];
    const operators = [];
    for (const token of tokens) {
      if (token.kind === 'open') depth += 1;
      if (token.kind === 'close') depth -= 1;
      if (depth === 0 && token.kind === 'operator' && levels[level].includes(token.operator)) {
        operators.push(token.operator);
        pieces.push([]);
      } else {
        pieces[pieces.length - 1].push(token);
      }
    }
    const values = pieces.map((piece) => workOut(piece, level + 1));
    if (values.includes(null)) return null;
    return values.slice(1).reduce((left, right, i) => {
      if (left === null || (operators[i] === '/' && right === 0)) return null;
      return WORK_OUT[operators[i]](left, right);
    }, values[0]);
  };
  return workOut(readTokens(text, levels), 0);
}

export default evaluateFormula;
