// Wrong: the in-place version spreads the array into a copy and sorts the copy, which takes memory in proportion to the array.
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
  const copy = [...nums];
  copy.sort((a, b) => a - b);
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

const missingPositive = { firstMissingPositive, firstMissingPositiveInPlace };
export default missingPositive;
