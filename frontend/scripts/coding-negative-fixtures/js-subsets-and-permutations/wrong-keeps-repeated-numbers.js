// Wrong: arranges the digit positions rather than the digit values and never removes repeats, so 112 lists each number twice.
// Fails: numberPermutations lists each distinct number once, in ascending order
// Fails: numberPermutations never starts a number with 0
// Fails: numberPermutations agrees with an exhaustive search on generated numbers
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

function subsets(items) {
  assertItems(items);
  const result = [[]];
  for (const item of items) {
    const count = result.length;
    for (let i = 0; i < count; i++) {
      result.push([...result[i], item]);
    }
  }
  return result;
}

function numberPermutations(n) {
  assertNumber(n);
  const digits = String(n).split('').map(Number);
  const used = digits.map(() => false);
  const result = [];
  const build = (value, placed) => {
    if (placed === digits.length) {
      result.push(value);
      return;
    }
    for (let i = 0; i < digits.length; i++) {
      if (used[i] || (digits[i] === 0 && placed === 0 && digits.length > 1)) {
        continue;
      }
      used[i] = true;
      build(value * 10 + digits[i], placed + 1);
      used[i] = false;
    }
  };
  build(0, 0);
  return result.sort((a, b) => a - b);
}

const combinatorics = { subsets, numberPermutations };
export default combinatorics;
