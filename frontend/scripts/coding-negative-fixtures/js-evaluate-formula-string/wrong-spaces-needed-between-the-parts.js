// Wrong: cuts the text at its spaces, so it needs a space between all parts
// Fails: works with many spaces and without spaces
// Fails: reads a minus in front of a number as a sign
// Fails: reads a minus in front of a bracket as a sign
// Fails: works out the sign before every operator
// Fails: knows the minus sign when the machine has no operator -
// Fails: works out what stands in brackets first
// Fails: works with brackets inside brackets
// Fails: uses the same levels inside brackets
// Fails: does not call eval or new Function
// Fails: throws for a character that no formula has
// Fails: throws for an operator that the machine does not have
// Fails: throws for an operator without a value in front of it
// Fails: throws for a second minus sign
// Fails: throws for two values without an operator between them
// Fails: throws for a wrong bracket
// Fails: throws for a wrong point
// Fails: throws for a text that ends too early
// Fails: returns null when the formula divides by 0
// Fails: returns null when a step in the middle divides by 0
// Fails: works with 0 at every other place
// Fails: throws when a formula with a division by 0 also has a mistake
// Fails: agrees with 400 formulas made at random
// Fails: works out a long formula without brackets in time
// Fails: works out many small brackets in time
// Fails: works out up to 100 brackets inside each other in time
// Fails: throws for a mistake at the end of a long text in time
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

function evaluateFormula(text, levels) {
  const parts = text.split(' ').filter((part) => part !== '');
  const read = (level) => {
    if (level === levels.length) {
      const part = parts.shift();
      if (part === '(') {
        const value = read(0);
        parts.shift();
        return value;
      }
      return Number(part);
    }
    let left = read(level + 1);
    while (levels[level].includes(parts[0])) left = WORK_OUT[parts.shift()](left, read(level + 1));
    return left;
  };
  return read(0);
}

export default evaluateFormula;
