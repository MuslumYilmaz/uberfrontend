// Wrong: allows an empty left or right part, so [0] splits at 0 and [5, -5] at 2.
// Fails: finds the smallest split with equal sums
// Fails: returns -1 when no split with two non-empty parts exists
// Fails: equalSumSplitIndex agrees with a brute-force model on generated inputs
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
  for (let i = 0; i <= nums.length; i++) {
    if (left === total - left) {
      return i;
    }
    left += nums[i];
  }
  return -1;
}

function sortThreeValues(nums) {
  assertThreeValues(nums);
  const counts = [0, 0, 0];
  for (const value of nums) {
    counts[value]++;
  }
  const out = [];
  for (let value = 0; value <= 2; value++) {
    for (let k = 0; k < counts[value]; k++) {
      out.push(value);
    }
  }
  return out;
}

const warmUps = { secondLargest, equalSumSplitIndex, sortThreeValues };
export default warmUps;
