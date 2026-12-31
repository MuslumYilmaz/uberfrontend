// Right: takes the innermost bracket again and again, and puts its value into the list of parts.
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
  const list = readTokens(text, levels).map((token) => (token.kind === 'number' ? token.value : token.operator ?? token.kind));
  let zero = false;

  const flat = (parts) => {
    const rest = [];
    for (let i = 0; i < parts.length; i += 1) {
      if (parts[i] === 'sign') rest.push(-parts[(i += 1)]);
      else rest.push(parts[i]);
    }
    for (const operators of levels.slice().reverse()) {
      let i = 1;
      while (i < rest.length) {
        if (operators.includes(rest[i])) {
          if (rest[i] === '/' && rest[i + 1] === 0) zero = true;
          rest.splice(i - 1, 3, WORK_OUT[rest[i]](rest[i - 1], rest[i + 1]));
        } else {
          i += 2;
        }
      }
    }
    return rest[0];
  };

  for (let end = list.indexOf('close'); end >= 0; end = list.indexOf('close')) {
    const start = list.lastIndexOf('open', end);
    list.splice(start, end - start + 1, flat(list.slice(start + 1, end)));
  }
  const answer = flat(list);
  return zero ? null : answer;
}

export default evaluateFormula;
