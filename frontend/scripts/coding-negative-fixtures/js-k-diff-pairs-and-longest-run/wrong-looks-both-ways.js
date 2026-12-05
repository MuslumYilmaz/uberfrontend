// Wrong: counts a value when value + k or value - k is present, so each pair is found from both ends.
// Fails: counts the pairs of distinct values that differ by k, and 0 when there are none
// Fails: counts each pair of values once, however often the values repeat
// Fails: handles negative values, values beyond 32 bits and the ends of the safe integer range
// Fails: leaves the array unchanged, frozen arrays included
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
    if (distinct.has(value + k) || distinct.has(value - k)) {
      count++;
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
