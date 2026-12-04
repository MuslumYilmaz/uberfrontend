// Wrong: marks each value in a table indexed by value minus the smallest value, which cannot be allocated when the values spread across the safe integer range.
// Fails: handles negative values, values beyond 32 bits and the ends of the safe integer range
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
  if (k === 0) {
    const seen = new Set();
    const repeated = new Set();
    for (const value of values) {
      if (seen.has(value)) {
        repeated.add(value);
      }
      seen.add(value);
    }
    return repeated.size;
  }
  const distinct = new Set(values);
  let count = 0;
  for (const value of distinct) {
    if (distinct.has(value + k)) {
      count++;
    }
  }
  return count;
}

function longestConsecutive(values) {
  assertValues(values, 'longestConsecutive');
  if (values.length === 0) {
    return 0;
  }
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  const present = new Uint8Array(high - low + 1);
  for (const value of values) {
    present[value - low] = 1;
  }
  let longest = 0;
  let run = 0;
  for (let i = 0; i < present.length; i++) {
    run = present[i] ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
}

const pairsAndRuns = { kDiffPairs, longestConsecutive };
export default pairsAndRuns;
