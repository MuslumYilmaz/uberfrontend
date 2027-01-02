// Right: first writes every operator behind its two values, and then works out this list with one stack.
class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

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
  const strength = Object.fromEntries(levels.flatMap((level, i) => level.map((operator) => [operator, i + 1])));
  const output = [];
  const stack = [];
  const strongest = levels.length + 1;
  for (const token of readTokens(text, levels)) {
    if (token.kind === 'number') output.push(token.value);
    else if (token.kind === 'sign') stack.push(['sign', strongest]);
    else if (token.kind === 'open') stack.push(['(', 0]);
    else if (token.kind === 'close') {
      while (stack[stack.length - 1][0] !== '(') output.push(stack.pop()[0]);
      stack.pop();
    } else {
      const mine = strength[token.operator];
      while (stack.length && stack[stack.length - 1][1] >= mine) output.push(stack.pop()[0]);
      stack.push([token.operator, mine]);
    }
  }
  while (stack.length) output.push(stack.pop()[0]);

  const numbers = [];
  for (const item of output) {
    if (typeof item === 'number') {
      numbers.push(item);
      continue;
    }
    const right = numbers.pop();
    if (item === 'sign') {
      numbers.push(-right);
      continue;
    }
    const left = numbers.pop();
    if (item === '/' && right === 0) return null;
    switch (item) {
      case '+': numbers.push(left + right); break;
      case '-': numbers.push(left - right); break;
      case '*': numbers.push(left * right); break;
      case '/': numbers.push(left / right); break;
      default: numbers.push(left > right ? left - right : right - left);
    }
  }
  return numbers[0];
}

export default evaluateFormula;
