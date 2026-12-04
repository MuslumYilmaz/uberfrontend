// Wrong: sorts a copy with the default sort, which compares the values as strings.
// Fails: handles negative values, values beyond 32 bits and the ends of the safe integer range
// Fails: kDiffPairs handles 100,000 values
// Fails: longestConsecutive handles 100,000 values
// Fails: kDiffPairs agrees with a small exhaustive count on generated inputs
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
  return [...values].sort();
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
    if (i > 0 && sorted[i] === sorted[i - 1]) {
      continue;
    }
    run = i > 0 && sorted[i] === sorted[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  return longest;
}

const pairsAndRuns = { kDiffPairs, longestConsecutive };
export default pairsAndRuns;
