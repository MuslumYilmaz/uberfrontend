// Right: makes a tree of the whole formula, and works it out afterwards, with the right side first.
class FormulaError extends Error {
  constructor(message = 'This text is not a formula.') {
    super(message);
    this.name = 'FormulaError';
  }
}

function evaluateFormula(text, [...levels]) {
  const chars = [...text, 'end'];
  let i = 0;
  const peek = () => {
    while (chars[i] === ' ') i++;
    return chars[i];
  };
  const isDigit = (char) => char.length === 1 && '0123456789'.includes(char);
  const stop = () => {
    throw new FormulaError();
  };

  const parseNumber = () => {
    let number = 0;
    if (!isDigit(peek())) stop();
    while (isDigit(chars[i])) number = number * 10 + Number(chars[i++]);
    if (chars[i] === '.' && isDigit(chars[i + 1])) {
      i++;
      for (let part = 10; isDigit(chars[i]); part *= 10) number += Number(chars[i++]) / part;
    }
    return { number };
  };
  const parseValue = (signAllowed) => {
    if (signAllowed && peek() === '-') {
      i++;
      return { minus: parseValue(false) };
    }
    if (peek() !== '(') return parseNumber();
    i++;
    const inside = parseLevel(levels);
    if (peek() !== ')') stop();
    i++;
    return inside;
  };
  const parseLevel = ([weakest, ...stronger]) => {
    if (!weakest) return parseValue(true);
    let node = parseLevel(stronger);
    while (weakest.includes(peek())) node = { operator: chars[i++], left: node, right: parseLevel(stronger) };
    return node;
  };
  const tree = parseLevel(levels);
  if (peek() !== 'end') stop();

  // A list instead of calls inside calls, because the left side can be 10,000 steps deep.
  const order = [tree];
  for (const node of order) order.push(...[node.left, node.right, node.minus].filter(Boolean));
  for (const node of order.reverse()) {
    if (node.minus) node.number = -node.minus.number;
    if (!node.operator) continue;
    const [a, b] = [node.left.number, node.right.number];
    if (node.operator === '/' && b === 0) return null;
    node.number = { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '~': Math.max(a, b) - Math.min(a, b) }[node.operator];
  }
  return tree.number;
}

export default evaluateFormula;
