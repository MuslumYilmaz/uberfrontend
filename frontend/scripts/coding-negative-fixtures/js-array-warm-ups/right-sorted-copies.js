// Right: sorted copies for the first two questions and a filter-based rebuild for the third; slower but correct.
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
  const sorted = [...nums].sort((a, b) => b - a);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] !== sorted[0]) {
      return sorted[i];
    }
  }
  return null;
}

function equalSumSplitIndex(nums) {
  assertNumbers(nums, 'equalSumSplitIndex');
  const total = nums.reduce((sum, value) => sum + value, 0);
  let left = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    left += nums[i];
    if (left * 2 === total) {
      return i + 1;
    }
  }
  return -1;
}

function sortThreeValues(nums) {
  assertThreeValues(nums);
  return [...nums.filter((value) => value === 0), ...nums.filter((value) => value === 1), ...nums.filter((value) => value === 2)];
}

export default { secondLargest, equalSumSplitIndex, sortThreeValues };
