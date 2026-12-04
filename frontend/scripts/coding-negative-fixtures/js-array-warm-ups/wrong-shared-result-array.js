// Wrong: sortThreeValues refills and returns one module-level array, so every call returns the same object.
// Fails: sortThreeValues returns a new array on every call
function assertNumbers(nums, name) {
  if (!Array.isArray(nums)) {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (const value of nums) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(`${name} expects every element to be a finite number`);
    }
  }
}

function assertThreeValues(nums) {
  if (!Array.isArray(nums)) {
    throw new TypeError('sortThreeValues expects an array');
  }
  for (const value of nums) {
    if (value !== 0 && value !== 1 && value !== 2) {
      throw new TypeError('sortThreeValues expects only the values 0, 1 and 2');
    }
  }
}

function secondLargest(nums) {
  assertNumbers(nums, 'secondLargest');
  let largest = -Infinity;
  let second = -Infinity;
  for (const value of nums) {
    if (value > largest) {
      second = largest;
      largest = value;
    } else if (value < largest && value > second) {
      second = value;
    }
  }
  return second === -Infinity ? null : second;
}

function equalSumSplitIndex(nums) {
  assertNumbers(nums, 'equalSumSplitIndex');
  let total = 0;
  for (const value of nums) {
    total += value;
  }
  let left = 0;
  for (let i = 1; i < nums.length; i++) {
    left += nums[i - 1];
    if (left === total - left) {
      return i;
    }
  }
  return -1;
}

const shared = [];

function sortThreeValues(nums) {
  assertThreeValues(nums);
  const counts = [0, 0, 0];
  for (const value of nums) {
    counts[value]++;
  }
  shared.length = 0;
  for (let value = 0; value <= 2; value++) {
    for (let k = 0; k < counts[value]; k++) {
      shared.push(value);
    }
  }
  return shared;
}

const warmUps = { secondLargest, equalSumSplitIndex, sortThreeValues };
export default warmUps;
