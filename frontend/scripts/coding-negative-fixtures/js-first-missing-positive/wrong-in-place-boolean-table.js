// Wrong: the in-place version marks presence in a boolean table of n + 2 entries, which is extra memory in proportion to the array.
// Fails: does its work inside the array in the in-place version and keeps the same numbers
// Fails: uses no Set, Map, typed array or copying built-in in the in-place version
function assertIntegers(nums, name) {
  if (!Array.isArray(nums)) {
    throw new TypeError(`${name} expects an array of integers`);
  }
  for (const value of nums) {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      throw new TypeError(`${name} expects an array of integers`);
    }
  }
}

function firstMissingPositive(nums) {
  assertIntegers(nums, 'firstMissingPositive');
  const present = new Set(nums);
  let candidate = 1;
  while (present.has(candidate)) {
    candidate++;
  }
  return candidate;
}

function firstMissingPositiveInPlace(nums) {
  assertIntegers(nums, 'firstMissingPositiveInPlace');
  const n = nums.length;
  const seen = new Array(n + 2).fill(false);
  for (const value of nums) {
    if (value >= 1 && value <= n) {
      seen[value] = true;
    }
  }
  let candidate = 1;
  while (seen[candidate]) {
    candidate++;
  }
  return candidate;
}

const missingPositive = { firstMissingPositive, firstMissingPositiveInPlace };
export default missingPositive;
