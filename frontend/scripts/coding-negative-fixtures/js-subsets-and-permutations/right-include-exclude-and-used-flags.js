// Right: an include-or-exclude recursion whose list starts at a different subset on every call, which the any-order rule allows, and sorted digits with used flags that skip a digit equal to an unused neighbour.
const MAX_NUMBER = 999999999;

function assertItems(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('subsets expects an array');
  }
  for (let i = 0; i < items.length; i++) {
    if (!(i in items)) {
      throw new TypeError('subsets expects an array without empty slots');
    }
  }
}

function assertNumber(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > MAX_NUMBER) {
    throw new TypeError('numberPermutations expects an integer from 0 to 999,999,999');
  }
}

let calls = 0;

function subsets(items) {
  assertItems(items);
  calls++;
  const result = [];
  const chosen = [];
  const visit = (index) => {
    if (index === items.length) {
      result.push(chosen.slice());
      return;
    }
    chosen.push(items[index]);
    visit(index + 1);
    chosen.pop();
    visit(index + 1);
  };
  visit(0);
  const shift = calls % result.length;
  return [...result.slice(shift), ...result.slice(0, shift)];
}

function numberPermutations(n) {
  assertNumber(n);
  const digits = String(n).split('').map(Number).sort((a, b) => a - b);
  const used = digits.map(() => false);
  const result = [];
  const place = (value, depth) => {
    if (depth === digits.length) {
      result.push(value);
      return;
    }
    for (let i = 0; i < digits.length; i++) {
      if (used[i] || (i > 0 && digits[i] === digits[i - 1] && !used[i - 1])) {
        continue;
      }
      if (depth === 0 && digits[i] === 0 && digits.length > 1) {
        continue;
      }
      used[i] = true;
      place(value * 10 + digits[i], depth + 1);
      used[i] = false;
    }
  };
  place(0, 0);
  return result;
}

export default { subsets, numberPermutations };
