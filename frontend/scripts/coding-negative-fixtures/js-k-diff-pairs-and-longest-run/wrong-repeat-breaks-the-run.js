// Wrong: does not skip repeated values in the sorted copy, so a repeat restarts the run.
// Fails: counts a repeated value once inside a run
// Fails: longestConsecutive agrees with runs built by a generator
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

function sortedCopy(values) {
  return [...values].sort((a, b) => a - b);
}

function kDiffPairs(values, k) {
  assertValues(values, 'kDiffPairs');
  assertDifference(k);
  const sorted = sortedCopy(values);
  let count = 0;
  let ahead = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] === sorted[i - 1]) {
      continue;
    }
    ahead = Math.max(ahead, i + 1);
    while (ahead < sorted.length && sorted[ahead] - sorted[i] < k) {
      ahead++;
    }
    if (ahead < sorted.length && sorted[ahead] - sorted[i] === k) {
      count++;
    }
  }
  return count;
}

function longestConsecutive(values) {
  assertValues(values, 'longestConsecutive');
  const sorted = sortedCopy(values);
  let longest = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    run = i > 0 && sorted[i] === sorted[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  return longest;
}

const pairsAndRuns = { kDiffPairs, longestConsecutive };
export default pairsAndRuns;
