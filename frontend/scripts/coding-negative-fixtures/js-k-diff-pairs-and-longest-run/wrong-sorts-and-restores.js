// Wrong: sorts the caller's array itself unless it is frozen, then writes the original order back, so the array changes during the call.
// Fails: leaves the array unchanged, frozen arrays included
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
  if (Object.isFrozen(values)) {
    return [...values].sort((a, b) => a - b);
  }
  const original = [...values];
  values.sort((a, b) => a - b);
  const sorted = [...values];
  for (let i = 0; i < original.length; i++) {
    values[i] = original[i];
  }
  return sorted;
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
