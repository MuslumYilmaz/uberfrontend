// Wrong: starts the longest run at 1, so an empty array reports a run of length 1.
// Fails: finds the length of the longest run of consecutive integers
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
  const present = new Set(values);
  let longest = 1;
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
