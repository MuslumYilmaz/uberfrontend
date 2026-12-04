// Wrong: counts pairs of positions, multiplying the copies of both values, instead of pairs of values.
// Fails: counts each pair of values once, however often the values repeat
// Fails: with k of 0, counts each value that appears more than once
// Fails: kDiffPairs handles 100,000 values
// Fails: kDiffPairs agrees with a small exhaustive count on generated inputs
function assertValues(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of safe integers`);
  }
  for (const value of values) {
    if (!Number.isSafeInteger(value)) {
      throw new TypeError(`${name} expects every value to be a safe integer`);
    }
  }
}

function assertDifference(k) {
  if (!Number.isSafeInteger(k) || k < 0) {
    throw new TypeError('kDiffPairs expects k to be a non-negative safe integer');
  }
}

function kDiffPairs(values, k) {
  assertValues(values, 'kDiffPairs');
  assertDifference(k);
  const copies = new Map();
  for (const value of values) {
    copies.set(value, (copies.get(value) ?? 0) + 1);
  }
  let count = 0;
  for (const [value, times] of copies) {
    if (k === 0) {
      count += (times * (times - 1)) / 2;
    } else if (copies.has(value + k)) {
      count += times * copies.get(value + k);
    }
  }
  return count;
}

function longestConsecutive(values) {
  assertValues(values, 'longestConsecutive');
  const present = new Set(values);
  let longest = 0;
  for (const value of present) {
    if (present.has(value - 1)) {
      continue;
    }
    let end = value;
    while (present.has(end + 1)) {
      end++;
    }
    longest = Math.max(longest, end - value + 1);
  }
  return longest;
}

const pairsAndRuns = { kDiffPairs, longestConsecutive };
export default pairsAndRuns;
