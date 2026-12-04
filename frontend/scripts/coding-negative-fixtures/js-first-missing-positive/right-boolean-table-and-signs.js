// Right: a boolean table sized by the length, and sign marking with a restore for the constant-space version.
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
  const seen = new Array(nums.length + 2).fill(false);
  for (const value of nums) {
    if (value >= 1 && value <= nums.length) {
      seen[value] = true;
    }
  }
  let candidate = 1;
  while (seen[candidate]) {
    candidate++;
  }
  return candidate;
}

function firstMissingPositiveInPlace(nums) {
  assertIntegers(nums, 'firstMissingPositiveInPlace');
  // Swap the positive numbers to the front; only they can mark anything.
  let k = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] > 0) {
      [nums[i], nums[k]] = [nums[k], nums[i]];
      k++;
    }
  }
  // Mark value v as present by making the number at index v - 1 negative.
  for (let i = 0; i < k; i++) {
    const value = Math.abs(nums[i]);
    if (value <= k && nums[value - 1] > 0) {
      nums[value - 1] = -nums[value - 1];
    }
  }
  let answer = k + 1;
  for (let i = 0; i < k; i++) {
    if (nums[i] > 0) {
      answer = i + 1;
      break;
    }
  }
  // Every marked number was positive before, so the absolute value restores it.
  for (let i = 0; i < k; i++) {
    nums[i] = Math.abs(nums[i]);
  }
  return answer;
}

const missingPositive = { firstMissingPositive, firstMissingPositiveInPlace };
export default missingPositive;
