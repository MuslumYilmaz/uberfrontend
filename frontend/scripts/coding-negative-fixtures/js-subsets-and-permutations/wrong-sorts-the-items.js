// Wrong: lists the subsets of a sorted copy of the items, so the values inside a subset follow the sorted order instead of the input order.
// Fails: subsets keeps the values of each subset in their order in the input
// Fails: subsets agrees with the subset rules on generated arrays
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
  for (const item of [...items].sort()) {
    const count = result.length;
    for (let i = 0; i < count; i++) {
      result.push([...result[i], item]);
    }
  }
  return result;
}

function numberPermutations(n) {
  assertNumber(n);
  const counts = new Array(10).fill(0);
  const text = String(n);
  for (const char of text) {
    counts[Number(char)]++;
  }
  const result = [];
  const build = (value, placed) => {
    if (placed === text.length) {
      result.push(value);
      return;
    }
    for (let digit = 0; digit <= 9; digit++) {
      if (counts[digit] === 0 || (digit === 0 && placed === 0 && text.length > 1)) {
        continue;
      }
      counts[digit]--;
      build(value * 10 + digit, placed + 1);
      counts[digit]++;
    }
  };
  build(0, 0);
  return result;
}

const combinatorics = { subsets, numberPermutations };
export default combinatorics;
