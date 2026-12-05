// Wrong: swaps digits into place and removes repeats with a Set, but returns the numbers in the order the swaps produce them instead of ascending.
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
  const seen = new Set();
  const swap = (i, j) => {
    const held = digits[i];
    digits[i] = digits[j];
    digits[j] = held;
  };
  const permute = (start) => {
    if (start === digits.length) {
      if (digits[0] !== 0 || digits.length === 1) {
        let value = 0;
        for (const digit of digits) {
          value = value * 10 + digit;
        }
        seen.add(value);
      }
      return;
    }
    for (let i = start; i < digits.length; i++) {
      swap(start, i);
      permute(start + 1);
      swap(start, i);
    }
  };
  permute(0);
  return [...seen];
}

const combinatorics = { subsets, numberPermutations };
export default combinatorics;
