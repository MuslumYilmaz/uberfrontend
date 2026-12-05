// Wrong: the in-place version checks each number only when its placement loop reaches it, so valid numbers before a decimal have already been moved when the TypeError is thrown.
// Fails: throws a TypeError for input that is not an array of integers, before writing to it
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
  if (!Array.isArray(nums)) {
    throw new TypeError('firstMissingPositiveInPlace expects an array of integers');
  }
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    if (typeof nums[i] !== 'number' || !Number.isInteger(nums[i])) {
      throw new TypeError('firstMissingPositiveInPlace expects an array of integers');
    }
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const target = nums[i] - 1;
      [nums[i], nums[target]] = [nums[target], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) {
      return i + 1;
    }
  }
  return n + 1;
}

const missingPositive = { firstMissingPositive, firstMissingPositiveInPlace };
export default missingPositive;
