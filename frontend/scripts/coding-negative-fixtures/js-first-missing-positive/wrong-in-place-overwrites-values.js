// Wrong: the in-place version replaces non-positives with n + 1 and flips signs to mark presence, so the array no longer holds the same numbers.
// Fails: gives the same answer in place and keeps the same numbers
// Fails: does its work inside the array in the in-place version and keeps the same numbers
// Fails: works with huge values, including integers above Number.MAX_SAFE_INTEGER
// Fails: agrees with generated arrays whose answer is known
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
  for (let i = 0; i < n; i++) {
    if (nums[i] < 1 || nums[i] > n) {
      nums[i] = n + 1;
    }
  }
  for (let i = 0; i < n; i++) {
    const value = Math.abs(nums[i]);
    if (value <= n) {
      nums[value - 1] = -Math.abs(nums[value - 1]);
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] > 0) {
      return i + 1;
    }
  }
  return n + 1;
}

const missingPositive = { firstMissingPositive, firstMissingPositiveInPlace };
export default missingPositive;
