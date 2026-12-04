// Right: sort a copy for the non-mutating version; swap into slots for the in-place one.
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
  const copy = [...nums].sort((a, b) => a - b);
  let candidate = 1;
  for (const value of copy) {
    if (value === candidate) {
      candidate++;
    } else if (value > candidate) {
      break;
    }
  }
  return candidate;
}

function firstMissingPositiveInPlace(nums) {
  assertIntegers(nums, 'firstMissingPositiveInPlace');
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const target = nums[i] - 1;
      const held = nums[target];
      nums[target] = nums[i];
      nums[i] = held;
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) {
      return i + 1;
    }
  }
  return n + 1;
}

export default { firstMissingPositive, firstMissingPositiveInPlace };
