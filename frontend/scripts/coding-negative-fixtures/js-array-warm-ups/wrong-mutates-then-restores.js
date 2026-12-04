// Wrong: sortThreeValues writes the sorted values into the caller's array, copies them out, then puts the original values back.
// Fails: never writes to an input, not even temporarily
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

function sortThreeValues(nums) {
  assertThreeValues(nums);
  const counts = [0, 0, 0];
  for (const value of nums) {
    counts[value]++;
  }
  const original = nums.slice();
  let k = 0;
  for (let value = 0; value <= 2; value++) {
    for (let c = 0; c < counts[value]; c++) {
      nums[k++] = value;
    }
  }
  const out = nums.slice();
  for (let i = 0; i < original.length; i++) {
    nums[i] = original[i];
  }
  return out;
}

const warmUps = { secondLargest, equalSumSplitIndex, sortThreeValues };
export default warmUps;
