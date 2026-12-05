// Right: a Map of counts for the pairs, and run lengths stored at both ends of each run as values arrive.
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
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  let pairs = 0;
  for (const [value, copies] of counts) {
    if (k === 0 ? copies > 1 : counts.has(value - k)) {
      pairs++;
    }
  }
  return pairs;
}

function longestConsecutive(values) {
  assertValues(values, 'longestConsecutive');
  const runLength = new Map();
  let longest = 0;
  for (const value of values) {
    if (runLength.has(value)) {
      continue;
    }
    const below = runLength.get(value - 1) ?? 0;
    const above = runLength.get(value + 1) ?? 0;
    const total = below + above + 1;
    runLength.set(value, total);
    runLength.set(value - below, total);
    runLength.set(value + above, total);
    longest = Math.max(longest, total);
  }
  return longest;
}

export default { kDiffPairs, longestConsecutive };
