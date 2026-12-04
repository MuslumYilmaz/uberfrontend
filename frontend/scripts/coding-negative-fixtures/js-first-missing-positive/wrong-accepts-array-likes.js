// Wrong: accepts any object with a numeric length, so a typed array or an array-like object is processed instead of throwing a TypeError.
// Fails: throws a TypeError for input that is not an array of integers, before writing to it
function assertIntegers(nums, name) {
  if (nums === null || typeof nums !== 'object' || typeof nums.length !== 'number') {
    throw new TypeError(`${name} expects an array of integers`);
  }
  for (let i = 0; i < nums.length; i++) {
    const value = nums[i];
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
