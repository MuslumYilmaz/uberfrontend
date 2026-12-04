// Right: bit masks for the subsets and the next-arrangement step for the numbers.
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
  const total = 2 ** items.length;
  const result = [];
  for (let mask = 0; mask < total; mask++) {
    const subset = [];
    for (let i = 0; i < items.length; i++) {
      if ((mask >> i) & 1) {
        subset.push(items[i]);
      }
    }
    result.push(subset);
  }
  return result;
}

function nextArrangement(digits) {
  let pivot = digits.length - 2;
  while (pivot >= 0 && digits[pivot] >= digits[pivot + 1]) {
    pivot--;
  }
  if (pivot < 0) {
    return false;
  }
  let swap = digits.length - 1;
  while (digits[swap] <= digits[pivot]) {
    swap--;
  }
  [digits[pivot], digits[swap]] = [digits[swap], digits[pivot]];
  for (let left = pivot + 1, right = digits.length - 1; left < right; left++, right--) {
    [digits[left], digits[right]] = [digits[right], digits[left]];
  }
  return true;
}

function numberPermutations(n) {
  assertNumber(n);
  const digits = Array.from(String(n), Number).sort((a, b) => a - b);
  const firstNonZero = digits.findIndex((digit) => digit !== 0);
  if (firstNonZero > 0) {
    [digits[0], digits[firstNonZero]] = [digits[firstNonZero], digits[0]];
  }
  const result = [];
  do {
    let value = 0;
    for (const digit of digits) {
      value = value * 10 + digit;
    }
    result.push(value);
  } while (nextArrangement(digits));
  return result;
}

const combinatorics = { subsets, numberPermutations };
export default combinatorics;
