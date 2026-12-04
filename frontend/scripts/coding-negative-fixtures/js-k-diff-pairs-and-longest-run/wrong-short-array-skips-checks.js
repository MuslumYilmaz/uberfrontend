// Wrong: answers arrays shorter than two elements before checking their elements, so [1.5] gets an answer instead of a TypeError.
// Fails: kDiffPairs and longestConsecutive throw a TypeError for an element that is not a safe integer, at any position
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
  if (Array.isArray(values) && values.length < 2) {
    assertDifference(k);
    return 0;
  }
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
  if (Array.isArray(values) && values.length < 2) {
    return values.length;
  }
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
