// Wrong: the swap loop checks only the range, not whether the slot already holds the value, so it stops on a duplicate by a bounded counter and reports the wrong slot.
// Fails: gives the same answer in place and keeps the same numbers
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
    let hops = 0;
    while (nums[i] >= 1 && nums[i] <= n && nums[i] !== i + 1 && hops < n) {
      const target = nums[i] - 1;
      [nums[i], nums[target]] = [nums[target], nums[i]];
      hops++;
    }
    if (hops === n) {
      return i + 1;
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
