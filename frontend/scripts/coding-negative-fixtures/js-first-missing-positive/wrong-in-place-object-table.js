// Wrong: the in-place version records the numbers as keys of a plain object, which is extra memory in proportion to the array and never touches the array.
// Fails: does its work inside the array in the in-place version and keeps the same numbers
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
  const seen = {};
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
